"use client";

import { EmptyProducts } from "@/components/empty-products";
import { ProductCard } from "@/components/product-card";
import type { ProductQueryResult } from "@/lib/storefront-types";

export function ProductSection({ result }: { result: ProductQueryResult }) {
  if (!result.products.length) return <EmptyProducts />;
  return <div className="grid">{result.products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>;
}
