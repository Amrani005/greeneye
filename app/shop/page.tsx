import { PageHeading } from "@/components/service-sections";
import { ShopCatalog } from "@/components/shop-catalog";
import { getStorefrontProducts } from "@/lib/storefront-products";
import { getStorefrontCategories } from "@/lib/storefront-categories";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    getStorefrontProducts({ limit: 8 }),
    getStorefrontCategories(),
  ]);
  return <main className="view active"><PageHeading kicker="GREEN EYE">La <b>boutique</b></PageHeading><ShopCatalog initialResult={products} categories={categories} /></main>;
}
