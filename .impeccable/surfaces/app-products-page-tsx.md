---
version: 1
slug: "app-products-page-tsx"
primary_target: "app/products/page.tsx"
related_targets: []
---

# Products `/products`

Mode: Operate (product surface). Assumptions come from the owner's written brief; no interview round ran.

## Brief
- **Job and audience:** a shop owner who knows roughly what they need (a scanner, paper rolls) and wants to compare price and stock quickly on a phone.
- **Outcome:** find the item, see price and stock without opening it, add to cart from the grid or open the detail page.
- **Layout:** page title and result count; on desktop a left filter column (search, category, price range, in-stock toggle) beside a 4-column grid with a sort select above it; on mobile a search field and a `Шүүлтүүр` button opening a full-height filter sheet, sort select inline, 2-column grid. Pagination below the grid.
- **URL is the state:** `q`, `category`, `min`, `max`, `stock=1`, `sort` (new | price-asc | price-desc), `page`. Shareable and Back-friendly.
- **Card:** product image on white paper, name (2 lines max), price in tabular numerals, struck old price when discounted, stock state (Бэлэн байгаа / Цөөн үлдсэн / Дууссан), add-to-cart button that is disabled and reads `Дууссан` when out of stock.
- **States:** skeleton grid while loading, a no-results state that names the active filters and offers to clear them, an error state with retry.
- **Constraints:** standard controls only (inputs, selects, checkboxes, buttons); the world lends palette, type and the white-card-on-black move, never the layout.

## Direction contract
- **THESIS:** A working catalog where every product sits on its own white sheet against the dark notebook, so price and stock read first. It refuses marketplace clutter: no banners, badges stacked three deep or star ratings.
- **OWN-WORLD:** Same world as home: #050807 ground, #0F1512 filter panel with hairline border, white paper product cards, leaf-green accent only on primary actions, selected filters and focus. Onest for all UI text; Unbounded only for the page title.
- **STORY:** The visitor narrows the catalog, sees price and stock on every card, adds an item or opens it.
- **FIRST VIEWPORT:** Header, page title with count, filter column (desktop) or search + filter button (mobile), first row of cards visible without scrolling at 360px.
- **FORM:** pinned by the owner's brief; seed: none (pinned) — "Grid: 4 columns on desktop, 2 on mobile. Category filter, price range, in-stock toggle, search, sorting".
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
