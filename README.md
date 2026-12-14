# GREEN EYE

The original single-file storefront has been migrated to Next.js App Router with TypeScript. The French storefront layout, existing styling, and local product photography are retained.

## Run locally

```bash
npm install
npm run dev
```

## Routes

- `/` — Home and its hero, featured-product, and category sections
- `/shop`, `/shop/sun`, `/shop/opt` — Product catalog and category filters
- `/product/[id]` — Product details
- `/services`, `/lookbook`, `/contact` — Standalone content pages
- `GET /api/products?category=&offset=0` — Returns up to eight products per request
- `POST /api/orders` — Revalidates product prices, saves the order to Neon, and returns an order reference

Product records are read from Neon with Prisma and cached for five minutes. Product cards request only one page at a time and use lazy-loaded Cloudinary images. Cloudinary URLs are stored on the Neon `Product.imageUrl` field.

Copy `.env.example` to `.env` and fill in the Neon and Cloudinary values. Then run `npx prisma generate` and `npx prisma db push` to prepare the database schema. The Prisma config and standalone Node.js scripts load `.env` automatically.
