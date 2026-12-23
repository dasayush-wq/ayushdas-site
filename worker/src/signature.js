// Verifies Mercado Pago's webhook signature (x-signature header).
// Manifest format (from MP docs): id:<data.id>;request-id:<x-request-id>;ts:<ts>;
const enc = new TextEncoder();

function toHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function verifySignature({ xSignature, xRequestId, dataId, secret }) {
  if (!xSignature || !secret) return false;
  const parts = {};
  for (const p of xSignature.split(',')) {
    const i = p.indexOf('=');
    if (i > 0) parts[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  }
  const { ts, v1 } = parts;
  if (!ts || !v1) return false;

  let manifest = '';
  if (dataId) {
    const id = String(dataId);
    manifest += `id:${/^[a-z0-9]+$/i.test(id) ? id.toLowerCase() : id};`;
  }
  if (xRequestId) manifest += `request-id:${xRequestId};`;
  manifest += `ts:${ts};`;

  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = toHex(await crypto.subtle.sign('HMAC', key, enc.encode(manifest)));
  return safeEqual(sig, v1.toLowerCase());
}
