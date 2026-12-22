# PDF shop backend (Cloudflare Worker)

What it does, in plain words:
1. A visitor taps **Comprar** on `/guias-pdf/` → the page asks this worker for a Mercado Pago checkout (price is decided here, not in the browser) → the visitor pays on Mercado Pago's own page.
2. Mercado Pago tells the worker "a payment changed" (webhook). The worker checks the signature, asks Mercado Pago for the real payment, and **only if it is approved and the amount matches** emails the PDF (attached) to the buyer.
3. Pending / failed payments send nothing; the buyer lands on the matching result page.

## Secrets — set these yourself, never commit them
```
cd worker
npx wrangler secret put MP_ACCESS_TOKEN     # Mercado Pago "Access Token" (production, or test while testing)
npx wrangler secret put MP_WEBHOOK_SECRET   # the "secret key" shown when you configure the webhook
npx wrangler secret put RESEND_API_KEY      # Resend API key
```

## One-time setup
1. `npm install` then `npx wrangler login`
2. Private bucket for the PDFs: `npx wrangler r2 bucket create ef-pdfs`, then upload each file under the name in `src/products.js` (`email.pdf`, `meetings.pdf`, `interview.pdf`): `npx wrangler r2 object put ef-pdfs/email.pdf --file ./Email-Toolkit.pdf`
3. Memory of delivered payments: `npx wrangler kv namespace create ORDERS` and paste the `id` into `wrangler.toml`
4. Edit the public settings in `wrangler.toml` (`FROM_EMAIL`, `REPLY_TO`, `NOTIFY_EMAIL`)
5. In Resend: add and verify the domain you send from (a few DNS records)
6. `npx wrangler deploy` — it prints the worker address
7. In Mercado Pago (Tus integraciones → your application → Webhooks): URL = `<worker address>/webhook`, event = **Pagos**; copy the secret into `MP_WEBHOOK_SECRET`

## Go live
- Real titles and prices: `src/products.js` **and** `assets/pdfs.js` (the server price wins)
- `live: true` in both files, set `API` in `assets/pdfs.js` to the worker address, redeploy
- Test with Mercado Pago test credentials and test cards first, then switch the token to production

## Tests
`npm test` — 10 tests with fake payments (signature, price tampering, pending/rejected, duplicates, missing file, amount mismatch).
