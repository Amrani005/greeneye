import { ProductCard } from "@/components/product-card";
import { getStorefrontRelatedProducts } from "@/lib/storefront-products";

export async function RelatedProducts({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const products = await getStorefrontRelatedProducts(productId, category);

  return (
    <section className="section related-section">
      <div className="container">
        <div className="related-products">
          <div className="sec-head">
            <div>
              <div className="eyebrow">Sélection</div>
              <h2 className="sec-title">Vous aimerez aussi</h2>
            </div>
          </div>
          {products.length
            ? <div className="grid">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
            : <p className="product-loading">D’autres montures seront bientôt disponibles.</p>}
        </div>
      </div>
    </section>
  );
}
