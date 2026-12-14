import { notFound } from "next/navigation";
import { PageHeading } from "@/components/service-sections";
import { ShopCatalog } from "@/components/shop-catalog";
import { getStorefrontProducts } from "@/lib/storefront-products";
import { getStorefrontCategories } from "@/lib/storefront-categories";

export const dynamic = "force-dynamic";

export default async function ShopCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const [categories, products] = await Promise.all([
    getStorefrontCategories(),
    getStorefrontProducts({ category, limit: 8 }),
  ]);
  if (!["sun", "opt"].includes(category) && !categories.includes(category)) notFound();
  return <main className="view active"><PageHeading kicker="GREEN EYE">La <b>boutique</b></PageHeading><ShopCatalog initialCategory={category} initialResult={products} categories={categories} /></main>;
}
