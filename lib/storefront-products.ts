import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { STOREFRONT_PRODUCTS_CACHE_TAG } from "@/lib/cache-tags";
import { parseProductDetails } from "@/lib/product-options";
import type { ProductQueryResult, StorefrontProduct, StorefrontProductCard } from "@/lib/storefront-types";

const PRODUCT_PAGE_SIZE = 8;
export const MAX_PRODUCT_OFFSET = 10_000;

type StorefrontProductRow = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string | null;
  imageUrl: string;
  images: string;
  properties: unknown;
  size: string;
  colors: string;
  isFeatured: boolean;
};

function parseStringList(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch (error) {
    console.error("Could not parse a product's saved image or size list.", error);
    return [];
  }
}

function toStorefrontProduct(product: StorefrontProductRow): StorefrontProduct {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    description: product.description ?? "",
    imageUrl: product.imageUrl,
    images: Array.from(new Set([product.imageUrl, ...parseStringList(product.images)])),
    details: parseProductDetails(product.properties),
    sizes: parseStringList(product.size),
    colors: parseStringList(product.colors),
    isFeatured: product.isFeatured,
  };
}

function categoryWhere(category: string) {
  if (category === "sun") {
    return {
      OR: [
        { category: { contains: "sun", mode: "insensitive" as const } },
        { category: { contains: "solair", mode: "insensitive" as const } },
      ],
    };
  }
  if (category === "opt") {
    return {
      OR: [
        { category: { contains: "opt", mode: "insensitive" as const } },
        { category: { contains: "vue", mode: "insensitive" as const } },
        { category: { contains: "eyeglass", mode: "insensitive" as const } },
        { category: { contains: "prescription", mode: "insensitive" as const } },
      ],
    };
  }
  return category ? { category: { equals: category, mode: "insensitive" as const } } : {};
}

const cachedProductPage = unstable_cache(
  async (category: string, offset: number, limit: number, featuredOnly: boolean) => {
    const where = {
      isArchived: false,
      ...categoryWhere(category),
      ...(featuredOnly ? { isFeatured: true } : {}),
    };
    const rows = await db.product.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: offset,
      take: limit + 1,
      select: {
        id: true,
        name: true,
        category: true,
        price: true,
        description: true,
        imageUrl: true,
        images: true,
        properties: true,
        size: true,
        colors: true,
        isFeatured: true,
      },
    });

    return rows.map(toStorefrontProduct);
  },
  ["green-eye-storefront-products-v3"],
  { revalidate: 300, tags: [STOREFRONT_PRODUCTS_CACHE_TAG] },
);

export async function getStorefrontProducts({
  category = "",
  offset = 0,
  limit = PRODUCT_PAGE_SIZE,
  featuredOnly = false,
}: {
  category?: string;
  offset?: number;
  limit?: number;
  featuredOnly?: boolean;
} = {}): Promise<ProductQueryResult> {
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > MAX_PRODUCT_OFFSET || !Number.isSafeInteger(limit) || limit < 1 || limit > 24) {
    return { products: [], hasMore: false, unavailable: false };
  }

  try {
    let rows = await cachedProductPage(category, offset, limit, featuredOnly);
    if (featuredOnly && offset === 0 && rows.length === 0) {
      rows = await cachedProductPage(category, 0, limit, false);
    }

    return {
      products: rows.slice(0, limit),
      hasMore: rows.length > limit,
      unavailable: false,
    };
  } catch (error) {
    console.error("Could not load storefront products from Neon.", error);
    return { products: [], hasMore: false, unavailable: true };
  }
}

const cachedStorefrontProductById = unstable_cache(
  async (id: string) => {
    const product = await db.product.findFirst({
      where: { id, isArchived: false },
      select: {
        id: true,
        name: true,
        category: true,
        price: true,
        description: true,
        imageUrl: true,
        images: true,
        properties: true,
        size: true,
        colors: true,
        isFeatured: true,
      },
    });
    return product ? toStorefrontProduct(product) : null;
  },
  ["green-eye-storefront-product-v2"],
  { revalidate: 300, tags: [STOREFRONT_PRODUCTS_CACHE_TAG] },
);

const cachedRelatedProducts = unstable_cache(
  async (id: string, category: string): Promise<StorefrontProductCard[]> => {
    const products = await db.product.findMany({
      where: {
        id: { not: id },
        category: { equals: category, mode: "insensitive" },
        isArchived: false,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 4,
      select: {
        id: true,
        name: true,
        category: true,
        price: true,
        imageUrl: true,
        isFeatured: true,
        colors: true,
      },
    });
    return products.map((product) => ({
      ...product,
      colors: parseStringList(product.colors),
    }));
  },
  ["green-eye-storefront-related-products-v1"],
  { revalidate: 300, tags: [STOREFRONT_PRODUCTS_CACHE_TAG] },
);

export async function getStorefrontProductById(id: string) {
  try {
    return await cachedStorefrontProductById(id);
  } catch (error) {
    console.error("Could not load the requested storefront product from Neon.", error);
    return null;
  }
}

export async function getStorefrontRelatedProducts(id: string, category: string) {
  try {
    return await cachedRelatedProducts(id, category);
  } catch (error) {
    console.error("Could not load related storefront products from Neon.", error);
    return [];
  }
}
