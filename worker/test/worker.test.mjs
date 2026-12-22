import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { verifySignature } from '../src/signature.js';
import { PRODUCTS } from '../src/products.js';

const SECRET = 'test-secret';
const hex = async (m, s) => {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(m)))].map((b) => b.toString(16).padStart(2, '0')).join('');
};
async function signed(dataId, { secret = SECRET, reqId = 'req-1', ts = '1700000000000' } = {}) {
  const v1 = await hex(`id:${dataId};request-id:${reqId};ts:${ts};`, secret);
  return { 'x-signature': `ts=${ts},v1=${v1}`, 'x-request-id': reqId };
}

function makeEnv() {
  const kv = new Map();
  const files = { 'email.pdf': new TextEncoder().encode('%PDF-fake').buffer };
  return {
    SITE_URL: 'https://ayushdas.com',
    ALLOWED_ORIGINS: 'https://ayushdas.com,https://www.ayushdas.com',
    FROM_EMAIL: 'Test <das.ayush@gmail.com>',
    NOTIFY_EMAIL: 'owner@example.com',
    MP_ACCESS_TOKEN: 'APP_USR-fake', MP_WEBHOOK_SECRET: SECRET, GMAIL_CLIENT_ID: 'cid', GMAIL_CLIENT_SECRET: 'csec', GMAIL_REFRESH_TOKEN: 'rtok',
    ORDERS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } },
    PDFS: { get: async (k) => (files[k] ? { arrayBuffer: async () => files[k] } : null) },
    _kv: kv,
  };
}

// Mock the network: Mercado Pago + Resend.
function mockFetch({ payment, prefStatus = 200 } = {}) {
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    const u = String(url);
    if (u.endsWith('/checkout/preferences')) {
      return prefStatus === 200 ? new Response(JSON.stringify({ init_point: 'https://www.mercadopago.cl/checkout/v1/redirect?pref_id=1' }), { status: 200 }) : new Response('{}', { status: prefStatus });
    }
    if (u.includes('/v1/payments/')) return payment ? new Response(JSON.stringify(payment), { status: 200 }) : new Response('{}', { status: 404 });
    if (u === 'https://oauth2.googleapis.com/token') return new Response(JSON.stringify({ access_token: 'ya29.fake', expires_in: 3600 }), { status: 200 });
    if (u === 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send') {
      const m = parseRaw(JSON.parse(init.body).raw);
      calls[calls.length - 1].mail = m;
      return new Response(JSON.stringify({ id: 'g_1' }), { status: 200 });
    }
    throw new Error('unexpected fetch ' + u);
  };
  return calls;
}
function parseRaw(raw) {
  const mime = Buffer.from(raw.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('latin1');
  const [head, ...rest] = mime.split('\r\n\r\n');
  const hdr = (n) => (head.match(new RegExp('^' + n + ': (.*)$', 'mi')) || [])[1];
  const dec = (v) => (v || '').replace(/=\?UTF-8\?B\?(.*?)\?=/g, (_, b) => Buffer.from(b, 'base64').toString('utf8'));
  const body = rest.join('\r\n\r\n');
  const att = body.match(/filename="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--mix_/);
  return {
    from: hdr('From'), to: [hdr('To')], replyTo: hdr('Reply-To'), subject: dec(hdr('Subject')),
    attachments: att ? [{ filename: dec(att[1]), content: att[2].replace(/\r\n/g, '') }] : [],
  };
}
const emailsTo = (calls, to) => calls.filter((c) => c.mail && c.mail.to[0] === to).map((c) => ({ ...c, init: { ...c.init, body: JSON.stringify(c.mail) } }));

const approved = (over = {}) => ({ id: 9001, status: 'approved', currency_id: 'CLP', transaction_amount: 4999, external_reference: 'email.es.abc', payer: { email: 'buyer@example.com' }, ...over });

async function webhook(env, dataId, headers) {
  return worker.fetch(new Request(`https://pay.test/webhook?data.id=${dataId}&type=payment`, { method: 'POST', headers, body: JSON.stringify({ type: 'payment', data: { id: dataId } }) }), env);
}

test('signature: valid, tampered, wrong secret, missing', async () => {
  const h = await signed('9001');
  assert.equal(await verifySignature({ xSignature: h['x-signature'], xRequestId: 'req-1', dataId: '9001', secret: SECRET }), true);
  assert.equal(await verifySignature({ xSignature: h['x-signature'], xRequestId: 'req-1', dataId: '9002', secret: SECRET }), false);
  assert.equal(await verifySignature({ xSignature: h['x-signature'], xRequestId: 'req-1', dataId: '9001', secret: 'other' }), false);
  assert.equal(await verifySignature({ xSignature: null, xRequestId: 'req-1', dataId: '9001', secret: SECRET }), false);
});

test('checkout: product not live is refused (nothing sold until live:true)', async () => {
  mockFetch();
  const r = await worker.fetch(new Request('https://pay.test/checkout', { method: 'POST', headers: { Origin: 'https://ayushdas.com' }, body: JSON.stringify({ productId: 'email' }) }), makeEnv());
  assert.equal(r.status, 404);
});

test('checkout: live product uses SERVER price, returns MP url, correct back_urls', async () => {
  PRODUCTS.email.live = true;
  const calls = mockFetch();
  const r = await worker.fetch(new Request('https://pay.test/checkout', { method: 'POST', headers: { Origin: 'https://ayushdas.com' }, body: JSON.stringify({ productId: 'email', lang: 'es', price: 1, unit_price: 1 }) }), makeEnv());
  assert.equal(r.status, 200);
  assert.match((await r.json()).url, /mercadopago/);
  const sent = JSON.parse(calls[0].init.body);
  assert.equal(sent.items[0].unit_price, 4999); // browser-sent price ignored
  assert.equal(sent.items[0].currency_id, 'CLP');
  assert.equal(sent.back_urls.success, 'https://ayushdas.com/guias-pdf/gracias/');
  assert.equal(sent.back_urls.pending, 'https://ayushdas.com/guias-pdf/pendiente/');
  assert.equal(sent.back_urls.failure, 'https://ayushdas.com/guias-pdf/error/');
  assert.match(sent.external_reference, /^email\.es\./);
  assert.equal(calls[0].init.headers.Authorization, 'Bearer APP_USR-fake');
  PRODUCTS.email.live = false;
});

test('checkout: English back_urls, unknown product, bad origin', async () => {
  PRODUCTS.email.live = true;
  const calls = mockFetch();
  await worker.fetch(new Request('https://pay.test/checkout', { method: 'POST', headers: { Origin: 'https://ayushdas.com' }, body: JSON.stringify({ productId: 'email', lang: 'en' }) }), makeEnv());
  assert.equal(JSON.parse(calls[0].init.body).back_urls.success, 'https://ayushdas.com/en/pdf-guides/thanks/');
  const unknown = await worker.fetch(new Request('https://pay.test/checkout', { method: 'POST', headers: { Origin: 'https://ayushdas.com' }, body: JSON.stringify({ productId: 'constructor' }) }), makeEnv());
  assert.equal(unknown.status, 404);
  const evil = await worker.fetch(new Request('https://pay.test/checkout', { method: 'POST', headers: { Origin: 'https://evil.example' }, body: JSON.stringify({ productId: 'email' }) }), makeEnv());
  assert.equal(evil.status, 403);
  PRODUCTS.email.live = false;
});

test('webhook: bad signature -> 401, nothing sent', async () => {
  const calls = mockFetch({ payment: approved() });
  const r = await webhook(makeEnv(), '9001', await signed('9001', { secret: 'wrong' }));
  assert.equal(r.status, 401);
  assert.equal(calls.length, 0);
});

test('webhook: approved payment -> PDF emailed once, duplicate ignored', async () => {
  const calls = mockFetch({ payment: approved() });
  const env = makeEnv();
  const h = await signed('9001');
  const r1 = await webhook(env, '9001', h);
  assert.equal(r1.status, 200);
  assert.equal((await r1.json()).delivered, true);
  const buyerMails = emailsTo(calls, 'buyer@example.com');
  assert.equal(buyerMails.length, 1);
  const mail = JSON.parse(buyerMails[0].init.body);
  assert.equal(mail.attachments[0].filename, 'English-Frameworks-Email-Toolkit.pdf');
  assert.equal(Buffer.from(mail.attachments[0].content, 'base64').toString(), '%PDF-fake');
  assert.match(buyerMails[0].mail.from, /das\.ayush@gmail\.com/);
  assert.match(mail.subject, /Tu PDF/);
  assert.equal(emailsTo(calls, 'owner@example.com').length, 1);
  const r2 = await webhook(env, '9001', h); // MP sends the same notification again
  assert.equal((await r2.json()).duplicate, true);
  assert.equal(emailsTo(calls, 'buyer@example.com').length, 1);
});

test('webhook: pending / rejected payments send nothing', async () => {
  for (const status of ['pending', 'in_process', 'rejected']) {
    const calls = mockFetch({ payment: approved({ status }) });
    const r = await webhook(makeEnv(), '9001', await signed('9001'));
    assert.equal(r.status, 200);
    assert.equal(emailsTo(calls, 'buyer@example.com').length, 0);
  }
});

test('webhook: amount mismatch or wrong currency -> no PDF, owner alerted', async () => {
  for (const over of [{ transaction_amount: 1 }, { currency_id: 'ARS' }]) {
    const calls = mockFetch({ payment: approved(over) });
    await webhook(makeEnv(), '9001', await signed('9001'));
    assert.equal(emailsTo(calls, 'buyer@example.com').length, 0);
    assert.equal(emailsTo(calls, 'owner@example.com').length, 1);
  }
});

test('webhook: English purchase gets English email; missing PDF file -> 500 so MP retries', async () => {
  let calls = mockFetch({ payment: approved({ external_reference: 'email.en.xyz' }) });
  await webhook(makeEnv(), '9001', await signed('9001'));
  assert.match(JSON.parse(emailsTo(calls, 'buyer@example.com')[0].init.body).subject, /Your PDF/);
  calls = mockFetch({ payment: approved({ external_reference: 'meetings.es.q' }) });
  const r = await webhook(makeEnv(), '9001', await signed('9001'));
  assert.equal(r.status, 500);
  assert.equal(emailsTo(calls, 'buyer@example.com').length, 0);
});

test('webhook: unknown payment id (panel test event) and non-payment topics are acknowledged, not retried', async () => {
  mockFetch({ payment: null });
  const r = await webhook(makeEnv(), '123456', await signed('123456'));
  assert.equal(r.status, 200);
  const other = await worker.fetch(new Request('https://pay.test/webhook?data.id=5&type=merchant_order', { method: 'POST', headers: await signed('5'), body: '{}' }), makeEnv());
  assert.equal(other.status, 200);
});
