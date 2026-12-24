// Sends email through the Gmail API, from the owner's own Gmail account.
// Secrets (never in the repo): GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN.
// Public vars: FROM_EMAIL (e.g. "English Frameworks by Ayush <das.ayush@gmail.com>"), REPLY_TO (optional).
let tokenCache = { value: null, exp: 0 };

async function accessToken(env) {
  if (tokenCache.value && Date.now() < tokenCache.exp) return tokenCache.value;
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.GMAIL_CLIENT_ID,
      client_secret: env.GMAIL_CLIENT_SECRET,
      refresh_token: env.GMAIL_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  if (!r.ok) {
    let why = '';
    try { const j = await r.clone().json(); why = String(j.error || '').slice(0, 40); } catch { /* ignore */ }
    throw new Error(`gmail_token_${r.status}_${why}`);
  }
  const j = await r.json();
  tokenCache = { value: j.access_token, exp: Date.now() + Math.max(60, (j.expires_in || 3600) - 120) * 1000 };
  return tokenCache.value;
}

const utf8b64 = (s) => toBase64(new TextEncoder().encode(s));
const wrap = (b64) => b64.replace(/.{1,76}/g, '$&\r\n');
const b64url = (b64) => b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const encWord = (s) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${utf8b64(s)}?=`);
const clean = (s) => String(s).replace(/[\r\n]+/g, ' '); // no header injection

function buildMime(env, { to, subject, html, text, attachments }) {
  const bMix = 'mix_' + crypto.randomUUID().replace(/-/g, '');
  const bAlt = 'alt_' + crypto.randomUUID().replace(/-/g, '');
  const h = [
    `From: ${clean(env.FROM_EMAIL)}`,
    `To: ${clean(to)}`,
    `Subject: ${encWord(clean(subject))}`,
    'MIME-Version: 1.0',
  ];
  if (env.REPLY_TO) h.push(`Reply-To: ${clean(env.REPLY_TO)}`);
  h.push(`Content-Type: multipart/mixed; boundary="${bMix}"`);
  const parts = [
    `--${bMix}`,
    `Content-Type: multipart/alternative; boundary="${bAlt}"`,
    '',
    `--${bAlt}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrap(utf8b64(text || '')),
    `--${bAlt}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrap(utf8b64(html || '')),
    `--${bAlt}--`,
  ];
  for (const a of attachments || []) {
    const fn = clean(a.filename).replace(/"/g, '');
    parts.push(
      `--${bMix}`,
      `Content-Type: application/pdf; name="${encWord(fn)}"`,
      'Content-Transfer-Encoding: base64',
      `Content-Disposition: attachment; filename="${encWord(fn)}"`,
      '',
      wrap(a.content),
    );
  }
  parts.push(`--${bMix}--`, '');
  return h.join('\r\n') + '\r\n\r\n' + parts.join('\r\n');
}

export async function sendEmail(env, msg) {
  const token = await accessToken(env);
  const raw = b64url(utf8b64Raw(buildMime(env, msg)));
  const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw }),
  });
  if (r.status === 401) tokenCache = { value: null, exp: 0 };
  if (!r.ok) {
    let why = '';
    try { const j = await r.clone().json(); why = String(j.error?.status || j.error?.message || '').slice(0, 80); } catch { /* ignore */ }
    throw new Error(`gmail_${r.status}_${why}`);
  }
  return r.json();
}
// MIME is pure ASCII (all non-ASCII is base64/encoded-word), so btoa is safe.
const utf8b64Raw = (s) => btoa(s);

export function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  return btoa(s);
}

const WA = 'https://wa.me/56947438112';

export function buyerEmail(lang, title) {
  if (lang === 'en') {
    return {
      subject: `Your PDF: ${title}`,
      text: `Thank you for your purchase!\n\nYour payment was confirmed. Your guide "${title}" is attached as a PDF.\n\nProblems with the file? Reply to this email or message me on WhatsApp: ${WA}\n\nEnglish Frameworks by Ayush`,
      html: `<div style="font:16px/1.55 Arial,sans-serif;color:#1B2740;max-width:540px"><h2 style="font-family:Georgia,serif;font-weight:500">Thank you for your purchase!</h2><p>Your payment was confirmed. Your guide <b>${esc(title)}</b> is attached as a PDF.</p><p style="color:#6B7280;font-size:14px">Problems with the file? Reply to this email or <a href="${WA}">message me on WhatsApp</a>.</p><p style="color:#6B7280;font-size:14px">English Frameworks by Ayush</p></div>`,
    };
  }
  return {
    subject: `Tu PDF: ${title}`,
    text: `¡Gracias por tu compra!\n\nTu pago fue confirmado. Adjuntamos tu guía "${title}" en PDF.\n\n¿Problemas con el archivo? Responde este correo o escríbeme por WhatsApp: ${WA}\n\nEnglish Frameworks by Ayush`,
    html: `<div style="font:16px/1.55 Arial,sans-serif;color:#1B2740;max-width:540px"><h2 style="font-family:Georgia,serif;font-weight:500">¡Gracias por tu compra!</h2><p>Tu pago fue confirmado. Adjuntamos tu guía <b>${esc(title)}</b> en PDF.</p><p style="color:#6B7280;font-size:14px">¿Problemas con el archivo? Responde este correo o <a href="${WA}">escríbeme por WhatsApp</a>.</p><p style="color:#6B7280;font-size:14px">English Frameworks by Ayush</p></div>`,
  };
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
