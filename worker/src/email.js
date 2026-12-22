// Sends email through Resend (https://resend.com). Key comes from the RESEND_API_KEY secret.
export async function sendEmail(env, { to, subject, html, text, attachments, idempotencyKey }) {
  const headers = {
    Authorization: `Bearer ${env.RESEND_API_KEY}`,
    'Content-Type': 'application/json',
  };
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
  const body = { from: env.FROM_EMAIL, to: [to], subject, html, text };
  if (env.REPLY_TO) body.reply_to = env.REPLY_TO;
  if (attachments) body.attachments = attachments;
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`resend_${r.status}`);
  return r.json();
}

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
