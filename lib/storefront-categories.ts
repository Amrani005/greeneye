import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { STOREFRONT_PRODUCTS_CACHE_TAG } from "@/lib/cache-tags";

const cachedStorefrontCategories = unstable_cache(
  async () => {
    const [savedCategories, productCategories] = await Promise.all([
      db.category.findMany({ select: { name: true }, orderBy: { name: "asc" } }),
      db.product.findMany({
        where: { isArchived: false },
        distinct: ["category"],
        select: { category: true },
        orderBy: { category: "asc" },
      }),
    ]);

    return Array.from(
      new Set([
        ...savedCategories.map(({ name }) => name),
        ...productCategories.map(({ category }) => category),
      ])
    ).sort((a, b) => a.localeCompare(b, "fr"));
  },
  ["green-eye-storefront-categories-v1"],
  { revalidate: 300, tags: [STOREFRONT_PRODUCTS_CACHE_TAG] },
);

export async function getStorefrontCategories() {
  return cachedStorefrontCategories();
}

export async function isKnownStorefrontCategory(name: string) {
  const categories = await getStorefrontCategories();
  return categories.some((category) => category.toLocaleLowerCase("fr") === name.toLocaleLowerCase("fr"));
}
