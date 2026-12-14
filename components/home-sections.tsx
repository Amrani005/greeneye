import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { ProductQueryResult } from "@/lib/storefront-types";
import { localImagePath } from "@/lib/storefront-content";
import { ProductSection } from "@/components/product-section";

export function Marquee() {
  const items = ["Examen de la vue", "Verres progressifs", "Marques sélectionnées", "Livraison 58 wilayas", "Garantie 2 ans", "Ajustage offert"];
  return <div className="marquee"><div className="marquee-track">{[...items, ...items, ...items, ...items].map((item, index) => <span className="marquee-item" key={`${item}-${index}`}>{item}</span>)}</div></div>;
}

export function FeaturedProducts({ result }: { result: ProductQueryResult }) {
  return (
    <section className="section" id="best">
      <div className="container">
        <div className="sec-head">
          <div className="reveal"><div className="eyebrow">Sélection</div><h2 className="sec-title">Les <b>incontournables</b></h2></div>
          <Link className="btn btn-line reveal" href="/shop"><span>Voir toute la boutique</span><ArrowIcon /></Link>
        </div>
        <ProductSection result={result} />
      </div>
    </section>
  );
}

export function Categories() {
  const categories = [
    { image: 38185097, subtitle: "Protection UV400", title: "Solaires", href: "/shop/sun" },
    { image: 29811437, subtitle: "Verres sur mesure", title: "Optique", href: "/shop/opt" },
    { image: 5621850, subtitle: "En boutique", title: "Examen de la vue", href: "/services" },
  ];
  return (
    <section className="section section-no-top">
      <div className="container">
        <div className="sec-head"><div className="reveal"><div className="eyebrow">Univers</div><h2 className="sec-title">Choisissez votre <b>regard</b></h2></div></div>
        <div className="tiles">
          {categories.map((category, index) => (
            <Link className="tile reveal" style={{ "--d": `${index * 0.12}s` } as CSSProperties & { "--d": string }} href={category.href} key={category.image}>
              <Image fill sizes="(max-width: 560px) 100vw, (max-width: 1020px) 50vw, 35vw" src={localImagePath(category.image)} alt="" loading="lazy" decoding="async" />
              <div className="tile-info"><div><small>{category.subtitle}</small><h3>{category.title}</h3></div><span className="tile-arrow"><ArrowIcon /></span></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>;
}
