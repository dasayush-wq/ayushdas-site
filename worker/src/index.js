// Minimal backend for the PDF shop. Runs on Cloudflare Workers.
//   POST /checkout  -> creates a Mercado Pago order (Orders API) for one product, returns { url }
//   POST /webhook   -> Mercado Pago tells us about orders; when one is paid (processed), email the PDF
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

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

async function handleCheckout(req, env, cors) {
  if (!cors['access-control-allow-origin']) return json({ error: 'origin_not_allowed' }, 403, cors);
  let body;
  try { body = await req.json(); } catch { return json({ error: 'bad_json' }, 400, cors); }

  const productId = String(body.productId || '');
  const lang = body.lang === 'en' ? 'en' : 'es';
  const product = Object.hasOwn(PRODUCTS, productId) ? PRODUCTS[productId] : null;
  if (!product || !product.live) return json({ error: 'product_unavailable' }, 404, cors);

  // Orders API needs the buyer's email up front. It is also where the PDF will be sent.
  const email = String(body.email || '').trim();
  if (email.length > 128 || !EMAIL_RE.test(email)) return json({ error: 'bad_email' }, 400, cors);

  const site = env.SITE_URL.replace(/\/$/, '');
  const p = PATHS[lang];
  // external_reference allows only letters, numbers, - and _ (max 64): product_lang_random
  const ref = `${productId}_${lang}_${crypto.randomUUID()}`;
  const price = String(product.price); // always the server's price, never the browser's
  const order = {
    type: 'online',
    processing_mode: 'manual',
    total_amount: price,
    external_reference: ref,
    payer: { email },
    items: [{ title: product.title[lang].slice(0, 256), quantity: 1, unit_price: price }],
    config: { statement_descriptor: 'AYUSHENGLISH', online: { success_url: site + p.success, pending_url: site + p.pending, failure_url: site + p.failure, auto_return: 'approved' } },
  };

  const r = await fetch(`${MP}/v1/orders`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.MP_ACCESS_TOKEN}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': crypto.randomUUID() },
    body: JSON.stringify(order),
  });
  if (!r.ok) {
    console.error('mp_order_failed', r.status);
    return json({ error: 'checkout_failed' }, 502, cors);
  }
  const data = await r.json();
  if (!data.checkout_url) return json({ error: 'checkout_failed' }, 502, cors);
  // Remember where to send the PDF (the buyer typed it on our site). Expires on its own.
  await env.ORDERS.put(`ref:${ref}`, email, { expirationTtl: 60 * 60 * 24 * 3 });
  return json({ url: data.checkout_url }, 200, cors);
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
  console.log('webhook', JSON.stringify({ type, hasId: !!dataId, hasSig: !!req.headers.get('x-signature'), hasReqId: !!req.headers.get('x-request-id'), valid }));
  if (!valid) return json({ error: 'bad_signature' }, 401);
  if (type !== 'order' || !dataId) return json({ ok: true, ignored: 'not_an_order' });

  // Never trust the notification itself: ask Mercado Pago for the real order.
  const r = await fetch(`${MP}/v1/orders/${encodeURIComponent(dataId)}`, {
    headers: { Authorization: `Bearer ${env.MP_ACCESS_TOKEN}` },
  });
  if (r.status === 404) return json({ ok: true, ignored: 'order_not_found' }); // e.g. panel "test" events
  if (!r.ok) return json({ error: 'order_lookup_failed' }, 502); // MP will retry
  const order = await r.json();
  console.log('order', JSON.stringify({ status: order.status, detail: order.status_detail, cur: order.currency, total: order.total_amount }));

  // "processed" + "accredited" = the money is in. Anything else: nothing to send yet.
  if (order.status !== 'processed') return json({ ok: true, status: order.status });

  const [productId, langRaw] = String(order.external_reference || '').split('_');
  const product = Object.hasOwn(PRODUCTS, productId) ? PRODUCTS[productId] : null;
  if (!product) return json({ ok: true, ignored: 'unknown_product' });
  const lang = langRaw === 'en' ? 'en' : 'es';

  const currency = order.currency || order.currency_id;
  const paid = Number(order.total_paid_amount ?? order.total_amount);
  if (currency !== 'CLP' || Number(order.total_amount) !== product.price || paid !== product.price) {
    console.error('amount_mismatch', order.id);
    await notifyOwner(env, `Orden ${order.id}: el monto no coincide con el precio de "${productId}". No se envió el PDF. Revisa en Mercado Pago.`);
    return json({ ok: true, ignored: 'amount_mismatch' });
  }

  const key = `order:${order.id}`;
  if (await env.ORDERS.get(key)) return json({ ok: true, duplicate: true });

  const to = (await env.ORDERS.get(`ref:${order.external_reference}`)) || order.payer?.email;
  if (!to) {
    await notifyOwner(env, `Orden ${order.id} pagada (${productId}) pero sin correo del comprador. Envía el PDF manualmente.`);
    return json({ ok: true, ignored: 'no_buyer_email' });
  }

  const file = await loadPdf(env, product.r2Key); // PDFs live in a private KV namespace
  if (!file) {
    console.error('pdf_missing', product.r2Key);
    await notifyOwner(env, `Orden ${order.id} pagada pero falta el archivo "${product.r2Key}" en el almacén (KV). Súbelo y reenvía el PDF a mano.`);
    return json({ error: 'pdf_missing' }, 500); // MP retries; fixes itself once the file is uploaded
  }

  console.log('sending_pdf', productId, lang);
  const title = product.title[lang];
  const mail = buyerEmail(lang, title);
  await sendEmail(env, {
    to,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    attachments: [{ filename: product.filename, content: toBase64(file) }],
    idempotencyKey: `order-${order.id}`,
  }); // throws on failure -> 500 -> MP retries later

  await env.ORDERS.put(key, JSON.stringify({ productId, at: Date.now() }), { expirationTtl: 60 * 60 * 24 * 400 });
  await notifyOwner(env, `Venta: ${title} (CLP ${product.price}). Orden ${order.id}. PDF enviado al comprador.`);
  return json({ ok: true, delivered: true });
}

// The Cloudflare dashboard can only store text values, so a PDF may be saved as base64 text.
// Raw PDF bytes (uploaded with wrangler) work too.
async function loadPdf(env, key) {
  const raw = await env.PDFS.get(key, 'arrayBuffer');
  if (!raw) return null;
  const bytes = new Uint8Array(raw);
  if (String.fromCharCode(...bytes.slice(0, 4)) === '%PDF') return raw;
  try {
    const bin = atob(new TextDecoder().decode(bytes).replace(/\s+/g, ''));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return String.fromCharCode(...out.slice(0, 4)) === '%PDF' ? out.buffer : null;
  } catch { return null; }
}

async function notifyOwner(env, text) {
  if (!env.NOTIFY_EMAIL) return;
  try {
    await sendEmail(env, { to: env.NOTIFY_EMAIL, subject: 'Tienda PDF', text, html: `<p>${text.replace(/</g, '&lt;')}</p>` });
  } catch (e) {
    console.error('notify_failed');
  }
}
