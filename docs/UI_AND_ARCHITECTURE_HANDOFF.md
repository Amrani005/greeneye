# GREEN EYE — UI and Architecture Handoff

**Purpose:** Give a future AI assistant a reliable map of the current storefront and admin UI, how the application is assembled, and how to approach requested changes without breaking shared behavior.

**Repository:** `Amrani005/greeneye`  
**Framework:** Next.js 16 App Router, React 19, TypeScript  
**Data layer:** Prisma 7 with `@prisma/adapter-pg`, PostgreSQL on Neon  
**Product image hosting:** Cloudinary  
**Primary language and direction:** French, left-to-right (`fr`, `ltr`)

This document describes the code currently in the repository. Treat source code as authoritative if this document and the implementation ever diverge.

## 1. Product and visual identity

GREEN EYE is an Algerian optical/glasses storefront with an owner-only admin panel.

### Storefront visual language

- **Core palette:** deep emerald (`#0D3B31`), darker green (`#061A16`), white, soft page gray (`#F6F6F6`), near-black text (`#111111`), muted gray text, and pale gray borders.
- Gold exists as a storefront decorative token, but the owner has specifically requested **no yellow/gold admin buttons**. Admin primary actions should use the brand emerald, with white surfaces and restrained neutral borders.
- The main storefront look is editorial and image-led: large typography, full-width imagery, understated dividers, uppercase micro-labels, hover motion, and generous spacing.
- The global CSS reset in `app/globals.css` sets square corners by default. Some components opt into rounded corners with utility classes. Do not assume rounded corners are the global design language.
- The storefront uses a custom global CSS system (`.section`, `.container`, `.hero-*`, `.card`, `.srv-*`, etc.) alongside Tailwind utilities. Before adding classes, inspect the existing rule and its media queries; avoid duplicate rules or conflicting one-off styling.

### Admin visual language

- Admin routes use a neutral white/soft-gray foundation with dark text, subtle borders, and emerald action controls.
- Admin uses Tailwind utility classes more heavily than storefront sections.
- Follow the actual neighboring admin page when changing an admin component. Avoid black/yellow buttons or large gray filled regions unless the user explicitly requests them.
- Summary metrics are individual reusable cards, not one shared filled panel. `components/AdminSummaryCard.tsx` owns their presentation.
- Shared navigation is an animated side drawer with icon links and a backdrop, not a horizontal navigation bar.

### Responsive expectations

- Root viewport is configured in `app/layout.tsx` for device width, initial scale 1, and safe-area viewport fit.
- Prefer `min-h-dvh`/`h-dvh` over brittle full-height `vh` sizing for viewport-sized UI.
- Root overflow is clipped horizontally. Keep flex/grid content children `min-w-0`; wrap labels and actions on narrow screens.
- Drawers, cart, checkout and dialogs should fit narrow phones, use internal scrolling where necessary, and respect safe-area insets.
- Product and admin data tables may scroll horizontally rather than force the page to overflow.
- Do not claim all device sizes are verified unless a browser viewport run was actually performed.

## 2. Routes and page composition

### Public storefront

| Route | Composition / behavior | Main source files |
|---|---|---|
| `/` | Hero carousel → benefits marquee → featured products → category tiles → services and statistics. The home server page loads featured products before rendering. | `app/page.tsx`, `components/hero-section.tsx`, `components/home-sections.tsx`, `components/service-sections.tsx` |
| `/shop` | Shared page heading plus client catalog. Starts with a limited product batch and category list; supports category filtering, price sorting, and “load more.” | `app/shop/page.tsx`, `components/service-sections.tsx`, `components/shop-catalog.tsx` |
| `/shop/[category]` | Same catalog, preselected category; recognized custom category names and conventional `sun`/`opt` aliases are supported. Unknown categories return 404. | `app/shop/[category]/page.tsx`, `components/shop-catalog.tsx` |
| `/product/[id]` | Product image/gallery, category, price, description, configured colors/sizes, quantity, add-to-cart/checkout actions, optional product details; related products stream behind a Suspense boundary. | `app/product/[id]/page.tsx`, `components/product-details.tsx`, `components/related-products.tsx` |
| `/services` | Heading plus the same services section used on home: service list, image composition, contact callout, and statistics. | `app/services/page.tsx`, `components/service-sections.tsx` |
| `/contact` | Store information/map search link and a cross-link to services. | `app/contact/page.tsx` |
| `/lookbook` | Editorial dark/emerald image gallery with reveal/parallax effects. | `app/lookbook/page.tsx`, `components/lookbook-section.tsx` |
| `/login` | Owner login form; the storefront header/footer and owner floating shortcuts are hidden on login. | `app/login/page.tsx`, `components/Login.tsx`, `actions/auth.ts` |

### Homepage section behavior

1. **Hero:** rotating slides from `lib/storefront-content.ts`; full viewport, dark green overlays, animated copy, calls to action and manual dots/arrows. Hero images are local seed assets.
2. **Marquee:** repeated benefit phrases, animated horizontally.
3. **Featured products:** server-loaded featured products (with a fallback query if none are marked featured); rendered with shared cards.
4. **Categories:** three image-led tiles for solar, optical, and eye-exam/service navigation.
5. **Services:** shared component. Desktop uses text/list and image columns; smaller screens stack them. It includes a contact callout and four statistics.

The services component is intentionally reusable on both `/` and `/services`; edits there affect both.

### Admin panel

All `/admin-panel/**` routes share `app/admin-panel/layout.tsx`, which calls `requireOwner()` and renders `components/SideBarNav.tsx`.

| Route | Main content |
|---|---|
| `/admin-panel` | Dashboard metrics (products, completed/non-draft orders, drafts), recent orders, add-product shortcut. `DashboardOverview` uses `AdminSummaryCard`. |
| `/admin-panel/products` | Product table with pagination, product actions, and category management. |
| `/admin-panel/products/add` | Product creation form with available categories. |
| `/admin-panel/products/[id]/edit` | Loads product and categories in parallel, then reuses the same product form. |
| `/admin-panel/orders` | Paginated non-draft order ledger with status controls. |
| `/admin-panel/draft` | Paginated draft-order ledger. |

`components/SideBarNav.tsx` is shared by all admin pages. It owns the menu trigger, logo/administration link, icon drawer, active route state, logout action, Escape handling, and body-scroll lock.

## 3. Shared application shell and client state

### Root composition

`app/layout.tsx` provides metadata and viewport settings and wraps the app with:

1. `StoreProvider`
2. `SiteShell` (storefront header/footer composition)
3. `ScrollEffects` (reveal and parallax behavior)

`components/site-shell.tsx` uses the current pathname to omit the storefront header/footer on `/admin-panel/**` and `/login`. It also renders `AdminFloatingBar` only on public storefront routes.

### Storefront header and owner shortcut

- `components/site-header.tsx`: storefront logo, cart count/open action, and animated navigation drawer.
- `components/site-footer.tsx`: footer logo, public navigation and Instagram external link.
- `components/AdminFloatingBar.tsx`: after hydration, checks the owner session and exposes shortcuts to add a product or open administration only when the signed session is valid.
- `actions/auth.ts` provides login/logout and `checkIsOwner()`. The latter verifies the token; checking only for cookie presence is not sufficient.
- `lib/owner-session-token.ts` creates and verifies the signed owner token. `lib/owner-auth.ts` protects admin server rendering.

### Cart and checkout

`components/store-provider.tsx` is the client context provider for:

- Cart state and cart drawer
- Checkout modal/form
- Toast-like feedback and receipt
- Checkout draft ID persisted in local storage
- Debounced draft saving and order submission

Cart utilities and external-store snapshots live in `lib/cart-store.ts`; line identity, totals and formatting live in `lib/storefront-format.ts`. Wishlist state is separate in `lib/wishlist-store.ts`.

Checkout drafts are saved through `actions/shop.ts`. Completed checkout posts to `app/api/orders/route.ts`, which validates customer and product options, recalculates totals from current database prices, and atomically converts the draft into a real order. Avoid changing only the UI or trusting client-provided prices.

## 4. Data and server architecture

### Database and Prisma

- `prisma/schema.prisma` is the source schema.
- `prisma.config.ts` points Prisma CLI commands at the schema and reads `DATABASE_URL` when present. Generation is allowed without a database URL.
- `lib/db.ts` creates Prisma through `PrismaPg` and a `pg.Pool`; pool, adapter, and client are cached on `globalThis` to prevent development HMR from multiplying connections.
- Runtime Neon URLs are expected to use the pooled hostname; the DB helper sets `sslmode=verify-full`.
- `package.json` runs `prisma generate` on `postinstall` and before `next build`. Preserve this for CI/Vercel.

### Main database entities

- `Product`: title/name, category, price, description, properties/details, primary image, gallery, featured/archive flags, sizes, colors, timestamps.
- `Category`: owner-managed unique category names.
- `Order`: customer fields, address, price, status, paid flag, serialized order-items, timestamps.
- `User`, `Cart`, `CartItem`: schema support for persisted user carts.

Compatibility detail: product `size`, `colors`, and `images` are currently string fields containing serialized lists; `properties` is JSON. Order `orderItems` is a string containing serialized JSON. Parse and validate these formats at boundaries; do not casually change their storage format without updating admin form, storefront readers, checkout, and order ledger together.

### Storefront product reads and categories

- `lib/storefront-products.ts`: Prisma reads with explicit selects, pagination, category filtering, conversion/validation to storefront types, and `unstable_cache` entries with a shared product cache tag.
- `lib/storefront-categories.ts`: cached union of explicitly saved categories and categories present on active products.
- `lib/storefront-types.ts`: client-safe product, card, cart and query-result shapes.
- `lib/cache-tags.ts`: cache tag shared by storefront reads and product/category mutations.
- `lib/product-options.ts`: parsing/formatting option and product-detail data.
- `lib/storefront-images.ts`: Cloudinary delivery transformation helper (`f_auto`, `q_auto`, bounded width).
- Product mutations should invalidate the shared storefront cache tag and revalidate affected routes using the established action pattern.

### HTTP/API and mutations

- `GET /api/products` (`app/api/products/route.ts`): validates category/offset inputs and returns a paginated product result for catalog filtering/load-more.
- `POST /api/orders` (`app/api/orders/route.ts`): validates checkout payload, verifies product availability/options, computes totals server-side and converts the matching draft transactionally.
- Server Actions in `actions/` handle owner login/logout, product create/update/delete, order status and deletion, category create, and draft saves.
- Owner mutations should perform authorization inside the action itself; do not rely only on the admin layout guard.

## 5. Loading, image and motion conventions

- Route-level loading UI exists for `/shop`, `/product/[id]`, and `/admin-panel` through `loading.tsx`.
- Reusable skeletons live in `components/route-skeletons.tsx` for product, related-products, shop, and admin states.
- Related products on a product detail page use Suspense so the primary product can render independently of related-product loading.
- Product cards use `next/image`, lazy loading and Cloudinary transformations; primary product image is prioritized while gallery thumbnails are lazy.
- Cloudinary remote images are allowed in `next.config.ts` under `res.cloudinary.com`.
- Use `next/image` with dimensions or `fill` plus a stable aspect-ratio wrapper, meaningful `sizes`, and lazy loading for below-fold images.
- Reveal/scroll behavior is implemented in `components/scroll-effects.tsx` and global `.reveal`/`.img-reveal` rules. Keep reduced-motion behavior in mind when adding animation.

## 6. Where to make common changes

| Request | Start here | Also check |
|---|---|---|
| Global colors, responsive shell, storefront layout | `app/globals.css` | `app/layout.tsx`, shared header/footer |
| Home section or hero | `app/page.tsx`, relevant `components/home-sections.tsx` / `hero-section.tsx` | `lib/storefront-content.ts`, CSS section rules |
| Services appearance/content | `components/service-sections.tsx` | CSS `.srv-*`, `lib/storefront-content.ts`, both `/` and `/services` |
| Product card/catalog/filter | `components/shop-catalog.tsx`, `components/product-card.tsx` | `/api/products`, `lib/storefront-products.ts`, category helper |
| Product detail/gallery/options | `components/product-details.tsx` | product parser/types, admin form, order option validation |
| Cart/checkout/draft lifecycle | `components/store-provider.tsx`, `actions/shop.ts` | `/api/orders`, cart store, order schema/admin ledgers |
| Dashboard metrics/tiles | `components/DashboardOverview.tsx`, `components/AdminSummaryCard.tsx` | admin order statuses and data selects |
| Admin navigation/branding | `components/SideBarNav.tsx`, `app/globals.css` | `app/admin-panel/layout.tsx`, logo assets |
| Admin product form/category | `components/AdminProductForm.tsx`, `components/AdminCategoryForm.tsx` | create/update actions, category cache |
| Orders table/state | `components/AdminOrderLedger.tsx`, `components/OrderStatusControl.tsx` | order actions, `/api/orders`, `constants` |
| Owner access/session | `actions/auth.ts`, `lib/owner-session-token.ts`, `lib/owner-auth.ts` | admin layout and `AdminFloatingBar` |

## 7. Instructions for the next AI assistant

The owner wants each requested edit to be clearly explained before implementation. Follow this collaboration sequence:

1. **Restate the requested outcome plainly.** Identify the page, component or interaction and what the user expects to change.
2. **Inspect relevant source and shared dependencies.** Follow the route into its components, styles, actions and data readers. Check whether a shared component means the change affects other pages.
3. **Explain the proposed edit before changing files.** Briefly name the files likely to change, describe the visual/behavioral result, and mention any cross-page impact or important assumption. If the requirement leaves a consequential choice ambiguous, ask one focused question before coding.
4. **Implement only the agreed scope.** Reuse current tokens, components, patterns and localization. Keep storefront and admin design language consistent with their own neighboring pages. Do not replace shared UI or alter data contracts for a visual request.
5. **Verify the specific outcome.** Run the smallest useful type-check/lint/test/build. For layout work, verify the target route and relevant mobile widths when browser tools are available. Clearly label checks that were not run.
6. **Report back concisely.** State what changed, list file links, and give actual validation results. Never claim a browser or production check passed unless it was run.

Before extracting a component, search for existing reusable components and compare actual benefit: extraction is useful for shared behavior, consistent presentation, or meaningful simplification; it does not improve runtime performance merely by moving a small component to another file.

Do not expose `.env` contents, session tokens, customer records or credentials in reports, logs, screenshots or assistant responses.

## 8. Suggested first prompt for a future model

> Read `docs/UI_AND_ARCHITECTURE_HANDOFF.md` and the files relevant to my requested change. Before editing, tell me in a few lines what you understood, which files you expect to change, and what the result will look like or do. If that matches my request, proceed with a focused implementation and verify it; do not claim checks you did not run.
