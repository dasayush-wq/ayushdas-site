// Minimal backend for the PDF shop. Runs on Cloudflare Workers.
//   POST /checkout  -> creates a Mercado Pago checkout for one product, returns { url }
//   POST /webhook   -> Mercado Pago tells us about payments; when one is approved, email the PDF
//   GET  /health
// Secrets (set with `wrangler secret put`, never in the repo):
//   MP_ACCESS_TOKEN, MP_WEBHOOK_SECRET, GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN
import { PRODUCTS } from './products.js';
import { verifySignature } from './signature.js';
import { sendEmail, toBase64, buyerEmail } from './email.js';

const MP = 'https://api.mercadopago.com';

const PATHS = {
  es: { success: '/guias-pdf/gracias/', pending: '/guias-pdf/pendiente/', failure: '/guias-pdf/error/' },
  en: { success: '/en/pdf-guides/thanks/', pending: '/en/pdf-guides/pending/', failure: '/en/pdf-guides/failed/' },
};

const json = (o, status = 200, headers = {}) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...headers } });

function corsHeaders(req, env) {
  const origin = req.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return { vary: 'Origin' };
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    vary: 'Origin',
  };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = corsHeaders(req, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (url.pathname === '/health') return json({ ok: true }, 200, cors);
    if (url.pathname === '/checkout' && req.method === 'POST') return handleCheckout(req, env, cors);
    if (url.pathname === '/webhook' && req.method === 'POST') return handleWebhook(req, env);
    return json({ error: 'not_found' }, 404, cors);
  },
};

async function handleCheckout(req, env, cors) {
  if (!cors['access-control-allow-origin']) return json({ error: 'origin_not_allowed' }, 403, cors);
  let body;
  try { body = await req.json(); } catch { return json({ error: 'bad_json' }, 400, cors); }

  const productId = String(body.productId || '');
  const lang = body.lang === 'en' ? 'en' : 'es';
  const product = Object.hasOwn(PRODUCTS, productId) ? PRODUCTS[productId] : null;
  if (!product || !product.live) return json({ error: 'product_unavailable' }, 404, cors);

  const site = env.SITE_URL.replace(/\/$/, '');
  const p = PATHS[lang];
  const preference = {
    items: [{ id: productId, title: product.title[lang], quantity: 1, unit_price: product.price, currency_id: 'CLP' }],
    back_urls: { success: site + p.success, pending: site + p.pending, failure: site + p.failure },
    auto_return: 'approved',
    // product.lang.random — lets the webhook know what to deliver, in which language
    external_reference: `${productId}.${lang}.${crypto.randomUUID()}`,
  };

  const r = await fetch(`${MP}/checkout/preferences`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.MP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(preference),
  });
  if (!r.ok) {
    console.error('mp_preference_failed', r.status);
    return json({ error: 'checkout_failed' }, 502, cors);
  }
  const data = await r.json();
  if (!data.init_point) return json({ error: 'checkout_failed' }, 502, cors);
  return json({ url: data.init_point }, 200, cors);
}

async function handleWebhook(req, env) {
  const url = new URL(req.url);
  let body = {};
  try { body = await req.json(); } catch { /* MP may send an empty body */ }
  const dataId = url.searchParams.get('data.id') || body?.data?.id || '';
  const type = url.searchParams.get('type') || body?.type || '';

  const valid = await verifySignature({
    xSignature: req.headers.get('x-signature'),
    xRequestId: req.headers.get('x-request-id'),
    dataId: url.searchParams.get('data.id') || body?.data?.id,
    secret: env.MP_WEBHOOK_SECRET,
  });
  if (!valid) return json({ error: 'bad_signature' }, 401);
  if (type !== 'payment' || !dataId) return json({ ok: true, ignored: 'not_a_payment' });

  // Never trust the notification itself: ask Mercado Pago for the real payment.
  const r = await fetch(`${MP}/v1/payments/${encodeURIComponent(dataId)}`, {
    headers: { Authorization: `Bearer ${env.MP_ACCESS_TOKEN}` },
  });
  if (r.status === 404) return json({ ok: true, ignored: 'payment_not_found' }); // e.g. panel "test" events
  if (!r.ok) return json({ error: 'payment_lookup_failed' }, 502); // MP will retry
  const pay = await r.json();

  if (pay.status !== 'approved') return json({ ok: true, status: pay.status }); // pending/rejected: nothing to send yet

  const [productId, langRaw] = String(pay.external_reference || '').split('.');
  const product = Object.hasOwn(PRODUCTS, productId) ? PRODUCTS[productId] : null;
  if (!product) return json({ ok: true, ignored: 'unknown_product' });
  const lang = langRaw === 'en' ? 'en' : 'es';

  if (pay.currency_id !== 'CLP' || Number(pay.transaction_amount) !== product.price) {
    console.error('amount_mismatch', pay.id);
    await notifyOwner(env, `Pago ${pay.id}: el monto no coincide con el precio de "${productId}". No se envió el PDF. Revisa en Mercado Pago.`);
    return json({ ok: true, ignored: 'amount_mismatch' });
  }

  const key = `payment:${pay.id}`;
  if (await env.ORDERS.get(key)) return json({ ok: true, duplicate: true });

  const to = pay.payer?.email;
  if (!to) {
    await notifyOwner(env, `Pago ${pay.id} aprobado (${productId}) pero sin correo del comprador. Envía el PDF manualmente.`);
    return json({ ok: true, ignored: 'no_buyer_email' });
  }

  const file = await env.PDFS.get(product.r2Key, 'arrayBuffer'); // PDFs live in a private KV namespace
  if (!file) {
    console.error('pdf_missing', product.r2Key);
    await notifyOwner(env, `Pago ${pay.id} aprobado pero falta el archivo "${product.r2Key}" en el almacén (KV). Súbelo y reenvía el PDF a mano.`);
    return json({ error: 'pdf_missing' }, 500); // MP retries; fixes itself once the file is uploaded
  }

  const title = product.title[lang];
  const mail = buyerEmail(lang, title);
  await sendEmail(env, {
    to,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    attachments: [{ filename: product.filename, content: toBase64(file) }],
    idempotencyKey: `payment-${pay.id}`,
  }); // throws on failure -> 500 -> MP retries later

  await env.ORDERS.put(key, JSON.stringify({ productId, at: Date.now() }), { expirationTtl: 60 * 60 * 24 * 400 });
  await notifyOwner(env, `Venta: ${title} (CLP ${product.price}). Pago ${pay.id}. PDF enviado al comprador.`);
  return json({ ok: true, delivered: true });
}

async function notifyOwner(env, text) {
  if (!env.NOTIFY_EMAIL) return;
  try {
    await sendEmail(env, { to: env.NOTIFY_EMAIL, subject: 'Tienda PDF', text, html: `<p>${text.replace(/</g, '&lt;')}</p>` });
  } catch (e) {
    console.error('notify_failed');
  }
}
