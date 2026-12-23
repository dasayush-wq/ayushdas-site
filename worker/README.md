# PDF shop backend (Cloudflare Worker)

What it does, in plain words:
1. A visitor taps **Comprar** on `/guias-pdf/` → the page asks this worker for a Mercado Pago checkout (price is decided here, not in the browser) → the visitor pays on Mercado Pago's own page.
2. The shop uses the Mercado Pago **Orders API** (Checkout Pro). The buyer types their email on the page; the worker creates an order and sends them to Mercado Pago. Mercado Pago then tells the worker "an order changed" (webhook). The worker checks the signature, asks Mercado Pago for the real order, and **only if it is paid (`processed`) and the amount matches** emails the PDF (attached) to the buyer.
3. Pending / failed payments send nothing; the buyer lands on the matching result page.

## Secrets — set these yourself, never commit them
```
cd worker
npx wrangler secret put MP_ACCESS_TOKEN     # Mercado Pago "Access Token" (production, or test while testing)
npx wrangler secret put MP_WEBHOOK_SECRET   # the "secret key" shown when you configure the webhook
npx wrangler secret put GMAIL_CLIENT_ID      # from Google Cloud (see "Gmail sending")
npx wrangler secret put GMAIL_CLIENT_SECRET
npx wrangler secret put GMAIL_REFRESH_TOKEN
```

## One-time setup
1. `npm install` then `npx wrangler login`
2. Private storage for the PDFs (free, no card): `npx wrangler kv namespace create PDFS`, paste its `id` into `wrangler.toml`, then upload each file under the name in `src/products.js`: `npx wrangler kv key put --binding=PDFS --remote email.pdf --path ./Email-Toolkit.pdf`
3. Memory of delivered payments: `npx wrangler kv namespace create ORDERS` and paste the `id` into `wrangler.toml`
4. Edit the public settings in `wrangler.toml` (`FROM_EMAIL` is `English Frameworks by Ayush <das.ayush@gmail.com>`; `REPLY_TO` and `NOTIFY_EMAIL` are your Gmail)
5. Gmail sending: follow the section below
6. `npx wrangler deploy` — it prints the worker address
7. In Mercado Pago (Tus integraciones → your application → Webhooks): URL = `<worker address>/webhook`, event = **Order (Mercado Pago)**; copy the secret into `MP_WEBHOOK_SECRET`

## Gmail sending (one time, ~15 min, no coding)
Emails go out **from das.ayush@gmail.com** through Google's own Gmail API.
1. console.cloud.google.com → new project "ef-pdf-shop" → enable **Gmail API**
2. Google Auth platform → set up (External) → add yourself as a test user, then **Publish app → In production** (if you leave it in "Testing", Google cancels the key after 7 days and the PDFs stop going out)
3. Clients → Create **OAuth client ID**, type "Web application", redirect URI `https://developers.google.com/oauthplayground` → copy the Client ID and Client secret
4. developers.google.com/oauthplayground → gear icon → tick "Use your own OAuth credentials" → paste both → on the left choose scope `https://www.googleapis.com/auth/gmail.send` → Authorize (pick das.ayush@gmail.com, click "Advanced → continue" on the unverified-app warning) → Exchange authorization code → copy the **Refresh token**
5. Put the three values in with `wrangler secret put` (above). Never paste them in chat or in the repo.
Limit: Gmail allows about 500 emails a day, plenty for a PDF shop. Sent PDFs appear in your Gmail "Sent" folder.

## Go live
- Real titles and prices: `src/products.js` **and** `assets/pdfs.js` (the server price wins)
- `live: true` in both files, set `API` in `assets/pdfs.js` to the worker address, redeploy
- Test with Mercado Pago test credentials and test cards first, then switch the token to production

## Tests
`npm test` — 12 tests with fake orders (signature, price tampering, bad emails, unpaid orders, duplicates, missing file, amount mismatch).
