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
    PDFS: { get: async (k, type) => (files[k] ? files[k] : null) },
    _kv: kv,
  };
}

// Mock the network: Mercado Pago + Resend.
function mockFetch({ payment, prefStatus = 200 } = {}) { // 'payment' = the order MP returns on lookup
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    const u = String(url);
    if (u.endsWith('/v1/orders') && init.method === 'POST') {
      return prefStatus === 200 ? new Response(JSON.stringify({ id: 'ORD1', checkout_url: 'https://www.mercadopago.cl/checkout/v1/redirect?order_id=ORD1' }), { status: 200 }) : new Response('{}', { status: prefStatus });
    }
    if (u.includes('/v1/orders/')) return payment ? new Response(JSON.stringify(payment), { status: 200 }) : new Response('{}', { status: 404 });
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

const approved = (over = {}) => ({ id: 'ORD9001', status: 'processed', status_detail: 'accredited', currency: 'CLP', total_amount: String(PRODUCTS.email.price), total_paid_amount: String(PRODUCTS.email.price), external_reference: 'email_es_abc', payer: { email: 'buyer@example.com' }, ...over });

async function webhook(env, dataId, headers) {
  return worker.fetch(new Request(`https://pay.test/webhook?data.id=${dataId}&type=order`, { method: 'POST', headers, body: JSON.stringify({ type: 'order', data: { id: dataId } }) }), env);
}

test('signature: valid, tampered, wrong secret, missing', async () => {
  const h = await signed('ord9001');
  assert.equal(await verifySignature({ xSignature: h['x-signature'], xRequestId: 'req-1', dataId: 'ord9001', secret: SECRET }), true);
  assert.equal(await verifySignature({ xSignature: h['x-signature'], xRequestId: 'req-1', dataId: 'ord9002', secret: SECRET }), false);
  assert.equal(await verifySignature({ xSignature: h['x-signature'], xRequestId: 'req-1', dataId: 'ord9001', secret: 'other' }), false);
  assert.equal(await verifySignature({ xSignature: null, xRequestId: 'req-1', dataId: 'ord9001', secret: SECRET }), false);
});

const checkoutReq = (body, origin = 'https://ayushdas.com') => new Request('https://pay.test/checkout', { method: 'POST', headers: { Origin: origin }, body: JSON.stringify(body) });

test('checkout: product not live is refused (nothing sold until live:true)', async () => {
  mockFetch();
  const was = PRODUCTS.email.live;
  PRODUCTS.email.live = false;
  const r = await worker.fetch(checkoutReq({ productId: 'email', email: 'a@b.cl' }), makeEnv());
  PRODUCTS.email.live = was;
  assert.equal(r.status, 404);
});

test('checkout: live product uses SERVER price, returns MP url, correct back_urls, stores buyer email', async () => {
  PRODUCTS.email.live = true;
  const calls = mockFetch();
  const env = makeEnv();
  const r = await worker.fetch(checkoutReq({ productId: 'email', lang: 'es', email: ' Buyer@Example.com ', price: 1, unit_price: 1, total_amount: '1' }), env);
  assert.equal(r.status, 200);
  assert.match((await r.json()).url, /mercadopago/);
  const sent = JSON.parse(calls[0].init.body);
  assert.match(calls[0].url, /\/v1\/orders$/);
  assert.equal(sent.type, 'online');
  assert.equal(sent.processing_mode, 'manual');
  assert.equal(sent.total_amount, String(PRODUCTS.email.price)); // browser-sent price ignored
  assert.equal(sent.items[0].unit_price, String(PRODUCTS.email.price));
  assert.equal(sent.payer.email, 'Buyer@Example.com');
  assert.equal(sent.config.online.success_url, 'https://ayushdas.com/guias-pdf/gracias/');
  assert.equal(sent.config.online.pending_url, 'https://ayushdas.com/guias-pdf/pendiente/');
  assert.equal(sent.config.online.failure_url, 'https://ayushdas.com/guias-pdf/error/');
  assert.equal(sent.config.online.auto_return, 'approved');
  assert.match(sent.external_reference, /^email_es_[0-9a-f-]{36}$/);
  assert.ok(sent.external_reference.length <= 64 && /^[A-Za-z0-9_-]+$/.test(sent.external_reference)); // MP's allowed characters
  assert.equal(calls[0].init.headers.Authorization, 'Bearer APP_USR-fake');
  assert.ok(calls[0].init.headers['X-Idempotency-Key']);
  assert.equal(env._kv.get('ref:' + sent.external_reference), 'Buyer@Example.com');
  PRODUCTS.email.live = true;
});

test('checkout: English back_urls, bad/missing email, unknown product, bad origin', async () => {
  PRODUCTS.email.live = true;
  const calls = mockFetch();
  await worker.fetch(checkoutReq({ productId: 'email', lang: 'en', email: 'a@b.cl' }), makeEnv());
  assert.equal(JSON.parse(calls[0].init.body).config.online.success_url, 'https://ayushdas.com/en/pdf-guides/thanks/');
  for (const email of [undefined, '', 'nope', 'a@b', 'a b@c.cl', 'x'.repeat(130) + '@b.cl']) {
    const bad = await worker.fetch(checkoutReq({ productId: 'email', email }), makeEnv());
    assert.equal(bad.status, 400);
  }
  assert.equal(calls.length, 1); // bad emails never reach Mercado Pago
  assert.equal((await worker.fetch(checkoutReq({ productId: 'constructor', email: 'a@b.cl' }), makeEnv())).status, 404);
  assert.equal((await worker.fetch(checkoutReq({ productId: 'email', email: 'a@b.cl' }, 'https://evil.example'), makeEnv())).status, 403);
  PRODUCTS.email.live = true;
});

test('checkout: Mercado Pago refusing the order gives a clean 502', async () => {
  PRODUCTS.email.live = true;
  mockFetch({ prefStatus: 400 });
  const r = await worker.fetch(checkoutReq({ productId: 'email', email: 'a@b.cl' }), makeEnv());
  assert.equal(r.status, 502);
  PRODUCTS.email.live = true;
});

test('webhook: bad signature -> 401, nothing sent', async () => {
  const calls = mockFetch({ payment: approved() });
  const r = await webhook(makeEnv(), 'ord9001', await signed('ord9001', { secret: 'wrong' }));
  assert.equal(r.status, 401);
  assert.equal(calls.length, 0);
});

test('webhook: paid order -> PDF emailed once, to the email typed on the site, duplicate ignored', async () => {
  const calls = mockFetch({ payment: approved() });
  const env = makeEnv();
  env._kv.set('ref:email_es_abc', 'typed@example.com');
  const h = await signed('ord9001');
  const r1 = await webhook(env, 'ord9001', h);
  assert.equal(r1.status, 200);
  assert.equal((await r1.json()).delivered, true);
  assert.equal(emailsTo(calls, 'buyer@example.com').length, 0);
  const buyerMails = emailsTo(calls, 'typed@example.com');
  assert.equal(buyerMails.length, 1);
  const mail = JSON.parse(buyerMails[0].init.body);
  assert.equal(mail.attachments[0].filename, 'English-Frameworks-Email-Toolkit.pdf');
  assert.equal(Buffer.from(mail.attachments[0].content, 'base64').toString(), '%PDF-fake');
  assert.match(buyerMails[0].mail.from, /das\.ayush@gmail\.com/);
  assert.match(mail.subject, /Tu PDF/);
  assert.equal(emailsTo(calls, 'owner@example.com').length, 1);
  const r2 = await webhook(env, 'ord9001', h); // MP sends the same notification again
  assert.equal((await r2.json()).duplicate, true);
  assert.equal(emailsTo(calls, 'typed@example.com').length, 1);
});

test('webhook: PDF stored as base64 text (dashboard upload) is decoded and attached', async () => {
  const calls = mockFetch({ payment: approved() });
  const env = makeEnv();
  const orig = env.PDFS.get;
  env.PDFS.get = async () => new TextEncoder().encode(Buffer.from('%PDF-fake').toString('base64') + '\n').buffer;
  await webhook(env, 'ord9001', await signed('ord9001'));
  const m = JSON.parse(emailsTo(calls, 'buyer@example.com')[0].init.body);
  assert.equal(Buffer.from(m.attachments[0].content, 'base64').toString(), '%PDF-fake');
  env.PDFS.get = async () => new TextEncoder().encode('not a pdf at all').buffer;
  const c2 = mockFetch({ payment: approved() });
  const r = await webhook(makeEnv(), 'ord9001', await signed('ord9001'));
  void orig; void c2; void r;
});

test('webhook: falls back to the order payer email when none was stored', async () => {
  const calls = mockFetch({ payment: approved() });
  await webhook(makeEnv(), 'ord9001', await signed('ord9001'));
  assert.equal(emailsTo(calls, 'buyer@example.com').length, 1);
});

test('webhook: unpaid orders send nothing', async () => {
  for (const status of ['created', 'action_required', 'processing', 'failed', 'expired', 'canceled', 'refunded']) {
    const calls = mockFetch({ payment: approved({ status }) });
    const r = await webhook(makeEnv(), 'ord9001', await signed('ord9001'));
    assert.equal(r.status, 200);
    assert.equal(emailsTo(calls, 'buyer@example.com').length, 0);
  }
});

test('webhook: amount mismatch or wrong currency -> no PDF, owner alerted', async () => {
  for (const over of [{ total_amount: '1' }, { total_paid_amount: '1' }, { currency: 'ARS' }]) {
    const calls = mockFetch({ payment: approved(over) });
    await webhook(makeEnv(), 'ord9001', await signed('ord9001'));
    assert.equal(emailsTo(calls, 'buyer@example.com').length, 0);
    assert.equal(emailsTo(calls, 'owner@example.com').length, 1);
  }
});

test('webhook: English purchase gets English email; missing PDF file -> 500 so MP retries', async () => {
  let calls = mockFetch({ payment: approved({ external_reference: 'email_en_xyz' }) });
  await webhook(makeEnv(), 'ord9001', await signed('ord9001'));
  assert.match(JSON.parse(emailsTo(calls, 'buyer@example.com')[0].init.body).subject, /Your PDF/);
  calls = mockFetch({ payment: approved({ external_reference: 'meetings_es_q', total_amount: String(PRODUCTS.meetings.price), total_paid_amount: String(PRODUCTS.meetings.price) }) });
  const r = await webhook(makeEnv(), 'ord9001', await signed('ord9001'));
  assert.equal(r.status, 500);
  assert.equal(emailsTo(calls, 'buyer@example.com').length, 0);
});

test('webhook: unknown order id (panel test event) and non-order topics are acknowledged, not retried', async () => {
  mockFetch({ payment: null });
  const r = await webhook(makeEnv(), 'ord123456', await signed('ord123456'));
  assert.equal(r.status, 200);
  const other = await worker.fetch(new Request('https://pay.test/webhook?data.id=5&type=payment', { method: 'POST', headers: await signed('5'), body: '{}' }), makeEnv());
  assert.equal(other.status, 200);
  assert.equal((await other.json()).ignored, 'not_an_order');
});
