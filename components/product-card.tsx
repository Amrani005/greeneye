"use client";

import Link from "next/link";
import Image from "next/image";
import { useSyncExternalStore, type CSSProperties } from "react";
import { formatPrice } from "@/lib/storefront-format";
import { getOptimizedImageUrl } from "@/lib/storefront-images";
import { getProductColorSwatch } from "@/lib/product-options";
import type { StorefrontProductCard } from "@/lib/storefront-types";
import { useStore } from "@/components/store-provider";
import { isWishlisted, subscribeToWishlist, toggleWishlist as updateWishlist } from "@/lib/wishlist-store";

export function ProductCard({ product, index = 0 }: { product: StorefrontProductCard; index?: number }) {
  const { notify } = useStore();
  const wished = useSyncExternalStore(
    subscribeToWishlist,
    () => isWishlisted(product.id),
    () => false,
  );
  const category = product.category.toLowerCase().includes("sun") || product.category.toLowerCase().includes("solair")
    ? "Solaires"
    : product.category.toLowerCase().includes("opt") || product.category.toLowerCase().includes("vue")
      ? "Optique"
      : product.category;

  function toggleWishlist() {
    const next = updateWishlist(product.id);
    notify(next ? "Ajouté aux favoris" : "Retiré des favoris");
  }

  return (
    <article className="card reveal" style={{ "--d": `${(index % 4) * 0.09}s` } as CSSProperties & { "--d": string }} data-id={product.id}>
      <Link className="card-media" href={`/product/${product.id}`} prefetch>
        <Image
          src={getOptimizedImageUrl(product.imageUrl || "/assets/seed-images/logo.png", 600)}
          alt={product.name}
          width={720}
          height={720}
          sizes="(max-width: 1020px) 50vw, 25vw"
          loading="lazy"
          decoding="async"
        />
        {product.isFeatured && <span className="badge">Sélection</span>}
      </Link>
      <button className={`wish ${wished ? "on" : ""}`} onClick={toggleWishlist} aria-label={wished ? "Retirer des favoris" : "Ajouter aux favoris"}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.1C1.1 8.7 3 5.5 6.2 5.5c1.9 0 3.2 1 3.8 2 .6-1 1.9-2 3.8-2 3.2 0 5.1 3.2 3.7 6.4C19.5 16.4 12 21 12 21Z" /></svg>
      </button>
      <Link className="quick-add" href={`/product/${product.id}`} prefetch><span>Choisir les options</span><span>+</span></Link>
      <div className="card-body">
        <div className="card-brand">{category}</div>
        <h3 className="card-name">{product.name}</h3>
        <div className="card-foot">
          <div className="swatches">{product.colors.map((color) => <span className="sw dot-round" style={{ background: getProductColorSwatch(color) }} title={color} key={color} />)}</div>
          <div className="price">{formatPrice(product.price)}</div>
        </div>
      </div>
    </article>
  );
}
