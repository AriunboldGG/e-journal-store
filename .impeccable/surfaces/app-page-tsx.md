---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Home `/`

Mode: Persuade (brand surface). Assumptions are taken from the owner's written brief; no interview round ran.

## Brief
- **Job and audience:** a Mongolian shop owner on a phone, arriving from Facebook or search, deciding whether this store can equip their counter and whether to trust it.
- **Outcome and proof:** primary action is `Бүтээгдэхүүн үзэх` (into the shop); secondary is `Бидний тухай`. Proof is the real catalog itself: a live product card with real price and stock, a real cart preview, real categories. No invented numbers, customers or reviews.
- **Sequence:** hero → categories (links into filtered shop) → featured products → how ordering works (3 numbered steps, order matters) → the Цахим дэвтэр app (features, interface preview, store links) → FAQ (ordering, payment, delivery, returns; unknown policy marked TODO) → closing call to action.
- **States and ranges:** featured list 4–8 products; product names up to ~40 Mongolian characters; any product may be discounted, low-stock or sold out.
- **Constraints:** 360px first, headlines wrap naturally, never hide content until scroll, reduced-motion respected, Mongolian Cyrillic incl. Ө Ү and ₮ in every face.

## Direction contract
- **THESIS:** The page is a sheet of squared notebook paper turned to night: the shop's equipment and the order it produces are the brightest objects on it. It refuses the category default of a light marketplace banner with a sale carousel.
- **OWN-WORLD:** Near-black green ground (#050807) with a faint squared-paper grid that fades out under the hero; one bright leaf-green accent (#8BE04E) for actions and the second half of headlines; white paper cards (#FBFDFB) for products and interface previews; thin 10% white hairlines on deep panels; a small red double rule (#D9483B) under one key heading; pill buttons, 20px panels, 12px images. Display in Unbounded, body in Onest.
- **STORY:** The visitor sees at once that this store sells the counter equipment they need, at a visible tugrik price with stock shown, understands ordering takes three steps without a call, learns the same company makes the Цахим дэвтэр app, and taps into the shop.
- **FIRST VIEWPORT:** Floating rounded header inset from the edges. Left column: two-tone headline `Дэлгүүртээ хэрэгтэй бүхнийг` (white) / `нэг дороос` (accent) at display scale, one supporting sentence, primary pill `Бүтээгдэхүүн үзэх` with offset ring and glow, secondary dark pill `Бидний тухай`. Right column: two overlapping white cards at slight depth offset, a real featured product (image on white, name, price, stock, add button) and a small order-summary card with ruled lines and total. One soft green light behind the cards. On phones the cards stack below the buttons, still visible in the first screen's scroll.
- **FORM:** pinned by the owner's brief; seed: none (pinned) — "Two-column hero: message on the left, overlapping white UI cards on the right, slightly offset in depth." and "The background grid represents squared notebook paper."
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions
- Delivery fee, delivery area, return policy, payment terms: marked TODO in FAQ, never invented.
