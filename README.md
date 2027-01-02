# Цахим дэвтэр — online store

A clothing store for Mongolian shoppers: women's, men's and children's clothing, shoes and bags.

Built with Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, TypeScript, Zod, Radix and Lucide.

**This is a frontend-only demo for now.** There is no backend, no database and no real payment. Supabase and QPay are prepared in the code but not connected.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint
```

## What works today, with no backend

- **Your store's products:** `npm run sync` copies the store name and products from the app backend into [lib/data/](lib/data/). It needs `.env.store` (never committed) with `STORE_API_URL`, `STORE_CDN_URL`, `STORE_PHONE` and `STORE_PIN`. Prices and stock are as of the last sync; products without a price are left out. The demo data below is no longer shown.
- **Products** come from [supabase/demo-data.json](supabase/demo-data.json): 26 demo items in 5 categories.
  - Each item has a list of sizes.
  - To change the products, edit [scripts/build-demo-data.mjs](scripts/build-demo-data.mjs), then run `node scripts/build-demo-data.mjs` and `node scripts/generate-seed-sql.mjs`.
- **Photos** are Pexels photos stored in `public/products/`. They are not linked from Pexels. Sources are listed in [public/products/CREDITS.md](public/products/CREDITS.md). Replace them with your own product photos before launch.
- **Filters:** category, price range, in-stock only, search and sort. All filters are kept in the URL.
- **Sizes:** clothing and shoes need a size before they can go in the cart. The same item in M and L is two cart lines, and stock is shared across sizes.
- **Accounts:** Бүртгүүлэх (sign up) and Нэвтрэх (sign in) are in the header and the phone menu.
  - **Sign up:** the customer enters name, email, phone and their own password (at least 8 characters). **Sign in:** email and password.
  - **Forgot password** has no email to send in the demo, so the page says so. With Supabase connected, it sends a reset link.
  - Accounts are saved **in this browser only** (`localStorage`). The password is hashed with PBKDF2.
  - This is still not secure: the data never leaves the device, and anyone using the same browser can see it.
- **Checkout** requires sign-in and returns the customer to checkout afterwards, with the cart kept. Payment choices are QPay (the default), bank transfer and cash on delivery.
- **QPay (demo):** the payment screen shows:
  - the amount and a 15-minute countdown
  - a QR code that encodes a demo string
  - the list of bank apps
  - a "Төлбөр шалгах" (check payment) button that marks the order paid, clearly labelled as a test

  **No money moves.**
- **Light and dark themes:** the sun/moon button in the header and the phone menu switches them. Dark is the default. The choice is saved in the `td-theme` cookie, and a small script in `<head>` applies it before the page draws, so the wrong theme never flashes. All colours are CSS variables in [app/globals.css](app/globals.css). The QPay QR code is always black on white.
- **Store brand:** `/theme-preview` (not in any menu, noindex) sets the store name, logo, two colours and default mode. Code is in [lib/store-theme/](lib/store-theme/). It is saved in this browser only; to connect the app backend, implement `ThemeSource` and change the last line of [lib/store-theme/source.ts](lib/store-theme/source.ts). Tests: `npm test`.
- **My account:** edit name and phone; see totals; see current orders and order history (completed and cancelled) with order and payment status; open an order; pay an unpaid QPay order; or cancel it.

## Connecting the backend later

### Supabase (accounts, orders, products)

1. Create a Supabase project.
2. Run [supabase/migrations/20261225000000_init.sql](supabase/migrations/20261225000000_init.sql), then [supabase/seed.sql](supabase/seed.sql).
   - The migration adds season, sizes, per-line size, QPay as a payment method, and a payment status.
   - The migration has never been run against a real database. Try it on a test project first.
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_SITE_URL`. **Never** add the service role key.
4. In Supabase → Authentication → URL Configuration, add `https://YOUR-DOMAIN/auth/confirm` to the allowed redirect URLs.
5. Restart the app. It switches by itself from the browser demo to Supabase accounts and server-side orders.
   - Prices and stock are then checked on the server, and the order and stock change happen in one transaction.

### QPay (real payments)

The whole flow is described in [lib/qpay.ts](lib/qpay.ts). In short:

1. Get a QPay merchant account: username, password and invoice code. Keep these **server-side only**, never in `NEXT_PUBLIC_*` variables.
2. Server: get an auth token, then create an invoice for the order. QPay returns a QR image and the **live list of bank apps**, with their logos and links.
3. Show those instead of the demo QR code and demo bank list on `/checkout/pay/[orderNumber]`.
4. Mark an order paid **only** when QPay's callback arrives and the server has checked the payment with QPay. The browser must never mark payment.

## Where things live

| What | Where |
|---|---|
| Company facts, phone, hours | [lib/site.ts](lib/site.ts) |
| Colours, radii, button styles | [app/globals.css](app/globals.css) |
| Product queries (demo or Supabase) | [lib/data/catalog.ts](lib/data/catalog.ts) |
| Browser demo accounts and orders | [lib/local/store.ts](lib/local/store.ts) |
| Payment methods | [lib/payment.ts](lib/payment.ts) |
| QPay demo, and notes for the real integration | [lib/qpay.ts](lib/qpay.ts) |
| Delivery areas | [lib/data/mongolia.json](lib/data/mongolia.json) |

## Open questions for the owner

Each one is marked `TODO(owner)` in the code.

- **Real products and photos.** Everything now is demo data.
- **Size chart** for each category (in centimetres).
- **The logo.** A text wordmark is shown until `public/logo.svg` is added.
- **Support hours.** Mon–Fri 09:00–18:00 is shown.
- **The bank account** for transfers.
- **Delivery fee, area and time.**
- **Return and exchange policy.** This matters for clothing.
- **Cash-on-delivery terms.**
- **The delivery areas.** All 9 Ulaanbaatar districts and the soums of the 21 aimags are listed for now.
- **Theme colours.** PROMPT.md was not in the project, so the light theme colours were chosen to match the dark design. Send the real values to replace them.
- **The QPay merchant account**, needed for real payments.
