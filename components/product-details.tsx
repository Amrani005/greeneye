"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { formatPrice } from "@/lib/storefront-format";
import { getOptimizedImageUrl } from "@/lib/storefront-images";
import { getProductColorSwatch } from "@/lib/product-options";
import type { StorefrontProduct } from "@/lib/storefront-types";
import { useStore } from "@/components/store-provider";

export function ProductDetails({ product }: { product: StorefrontProduct }) {
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const { addToCart, openCart } = useStore();
  const gallery = Array.from(new Set([product.imageUrl, ...product.images].filter(Boolean)));
  const canAdd = product.sizes.includes(size) && (!product.colors.length || product.colors.includes(color));

  function add(andOpen = false) {
    if (!canAdd) return;
    addToCart({ id: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl || "/assets/seed-images/logo.png", color, size, quantity });
    if (andOpen) openCart();
  }

  return (
    <section className="section product-section">
      <div className="container">
        <div className="crumbs"><Link href="/shop">Boutique</Link> &nbsp;/&nbsp; {product.name}</div>
        <div className="pv">
          <div>
            <div className="pv-media">
              <Image
                src={getOptimizedImageUrl(gallery[activeImage] || "/assets/seed-images/logo.png", 1200)}
                alt={`${product.name} — image ${activeImage + 1}`}
                fill
                priority
                sizes="(max-width: 1020px) 100vw, 55vw"
                decoding="async"
              />
            </div>
            {gallery.length > 1 && <div className="product-gallery" role="group" aria-label="Galerie du produit">
              {gallery.map((image, index) => (
                <button type="button" key={`${image}-${index}`} onClick={() => setActiveImage(index)} aria-label={`Afficher l’image ${index + 1}`} aria-pressed={activeImage === index} className={activeImage === index ? "active" : ""}>
                  <Image src={getOptimizedImageUrl(image, 180)} alt="" width={84} height={84} sizes="76px" loading="lazy" decoding="async" />
                </button>
              ))}
            </div>}
          </div>
          <div>
            <div className="card-brand">{product.category}</div>
            <h1>{product.name}</h1>
            <div className="price">{formatPrice(product.price)}</div>
            <p className="pv-desc">{product.description}</p>
            {product.colors.length > 0 && <>
              <div className="opt-lbl">Couleur{color ? ` : ${color}` : " — Choisir une couleur"}</div>
              <div className="opt-row">{product.colors.map((value) => (
                <button type="button" className={`sw-btn dot-round ${color === value ? "active" : ""}`} key={value} onClick={() => setColor(value)} style={{ background: getProductColorSwatch(value) }} aria-label={`Couleur ${value}`} aria-pressed={color === value} title={value} />
              ))}</div>
            </>}
            <div className="opt-lbl">Taille{size ? ` : ${size}` : " — Choisir une taille"}</div>
            {product.sizes.length > 0
              ? <div className="opt-row">{product.sizes.map((value) => <button type="button" className={`size-btn ${size === value ? "active" : ""}`} key={value} onClick={() => setSize(value)} aria-pressed={size === value}>{value}</button>)}</div>
              : <p className="product-error">Les tailles ne sont pas encore configurées. Contactez-nous pour commander.</p>}
            <div className="buy-row">
              <div className="qty"><button onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Diminuer">−</button><span>{quantity}</span><button onClick={() => setQuantity((value) => Math.min(9, value + 1))} aria-label="Augmenter">+</button></div>
              <div className="buy-actions"><button className="btn" disabled={!canAdd} onClick={() => add()}><span>Ajouter au panier</span><ArrowIcon /></button><button className="btn btn-line" disabled={!canAdd} onClick={() => add(true)}><span>Acheter maintenant</span><ArrowIcon /></button></div>
            </div>
            <p className="cod-note"><b>COD</b><span>Paiement à la livraison (COD)</span></p>
            {product.details.length > 0 && <div className="perks">{product.details.map((detail, index) => <div className="perk" key={`${detail}-${index}`}><i />{detail}</div>)}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>;
}
