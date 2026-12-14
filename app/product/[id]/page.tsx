import { Suspense } from "react";
import { ProductDetails } from "@/components/product-details";
import { RelatedProducts } from "@/components/related-products";
import { RelatedProductsSkeleton } from "@/components/route-skeletons";
import { EmptyProducts } from "@/components/empty-products";
import { getStorefrontProductById } from "@/lib/storefront-products";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getStorefrontProductById(id);
  if (!product) {
    return <main className="view active"><section className="section product-section"><div className="container"><EmptyProducts /></div></section></main>;
  }
  return (
    <main className="view active">
      <ProductDetails product={product} />
      <Suspense fallback={<RelatedProductsSkeleton />}>
        <RelatedProducts productId={product.id} category={product.category} />
      </Suspense>
    </main>
  );
}
