# Product

<!-- impeccable:product-schema 1 -->

Source: the owner's written build brief (December 2026). No interview round ran; every fact below comes from that brief or from https://www.tsahimdevter.mn/ as quoted in it. Items marked *open* still need an answer from the owner.

## Platform

web

## Users

Mongolian shoppers buying clothes for themselves and their families, mostly on phones. Their job on this site: find clothing, shoes or a bag they need, pick a size, see the price and stock, create an account and place an order without calling anyone. A secondary audience is the same shop owners discovering the Цахим дэвтэр mobile app.

## Product Purpose

An online store run by Цахим дэвтэр софт ХХК that sells women's, men's and children's clothing, shoes and bags, and introduces the company's Цахим дэвтэр app. Success means a shop owner completes browse → product → cart → sign up → checkout alone, and knows the app exists and where to get it.

## Positioning

Цахим дэвтэр already gives shop owners a "digital notebook" for their daily trade (tagline: Таны бизнесийн хувийн санхүүч). The store is run by the same Mongolian team.

## Operating Context

- Mongolian-language market; all UI text in Mongolian Cyrillic, short plain sentences, polite "та" forms.
- Prices in whole tugrik, written `₮129,000`. Phone numbers are 8 digits, country code +976.
- Payment by QPay (default), bank transfer or cash on delivery. QPay is a clearly labelled frontend demo until the backend and QPay merchant account are connected; no money moves.
- Frontend-only for now: accounts and orders are stored in the visitor's browser and labelled as a demo.
- Delivery addresses are given by Ulaanbaatar district, or aimag and soum, plus street address.

## Capabilities and Constraints

- Catalog with categories, search, filters, product detail and specifications.
- Guest cart that survives a refresh and never exceeds stock.
- Accounts (email + password) with profile (name, phone) and order history.
- Server-side order creation: prices and stock recalculated on the server, stock reduced in one transaction.
- Contact form saved to the database.
- Stack: Next.js App Router, TypeScript, Tailwind CSS, Supabase (Postgres, Auth, Storage), Zod, Radix primitives, Lucide icons.
- Clothing in 5 categories (Эмэгтэй, Эрэгтэй, Хүүхдийн хувцас, Гутал, Цүнх ба дагалдах). Demo data uses Pexels photos until real product photos exist.
- *Open:* size chart per category, real product range and photos.
- *Open:* delivery fee, delivery area, payment terms, return policy, bank account for transfers.
- *Open:* support hours. The current site says both 24/7 and Mon–Fri 09:00–18:00; the store shows Mon–Fri 09:00–18:00 until confirmed.

## Brand Commitments

- Name: Цахим дэвтэр. Company: Цахим дэвтэр софт ХХК.
- Tagline: Таны бизнесийн хувийн санхүүч.
- Mission: Монголын жижиг, дунд бизнес эрхлэгчид өдөр тутмын худалдаагаа хялбар, ил тод, цахим хэлбэрээр удирдах боломжийг олгох.
- Vision: Цахим хэлбэрээр бизнесээ амар удирдах.
- Brand cues from the current site: deep green notebook cover, squared paper, a small red double rule.
- Binding visual reference set by the owner: https://www.atomato.co/ for mood, rhythm and component feel only (dark page, floating pill header, two-tone headlines, white cards on black). Nothing may be copied from it.
- The owner chose a dark theme with a glowing primary button deliberately.
- Logo: none supplied yet. Use a plain text wordmark; never draw a logo.

## Evidence on Hand

- Company facts: mission, vision, origin story, app feature list (борлуулалт, бараа материал, авлага ба өглөг, хүргэлт, өдрийн хаалт, олон салбар, тайлан).
- App store links: App Store and Google Play. Huawei AppGallery exists but its link is unknown, so it is named in text only.
- Contact: info@tsahimdevter.mn, +976 9103 1616, Улаанбаатар хот, Сүхбаатар дүүрэг, Facebook page, privacy policy page.
- Absent, never to be invented: customers, reviews, ratings, partner logos, statistics, registered business count (the current site gives conflicting numbers), team members, company history.
- Product catalog: demo only, labelled as such, to be replaced before launch.

## Product Principles

1. A shop owner can finish the whole purchase alone, on a phone.
2. Price and stock are never ambiguous: what you see is what the server will charge.
3. Say only what is true; mark unknown policy instead of guessing.
4. Plain Mongolian first: short sentences, familiar words, polite forms.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast, visible focus, full keyboard use, labelled controls, touch targets of about 44px. Works from 360px wide. Body text at least 16px. Respects reduced motion.

Owner decision (2026-12-28): the site has no About page.
