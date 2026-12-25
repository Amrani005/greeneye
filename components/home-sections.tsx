import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { ProductQueryResult } from "@/lib/storefront-types";
import { localImagePath, marqueeItems } from "@/lib/storefront-content";
import { ProductSection } from "@/components/product-section";

export function Marquee() {
  return <div className="marquee" aria-label="Nos engagements"><div className="marquee-track">{[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, index) => <span className="marquee-item" key={`${item}-${index}`}>{item}</span>)}</div></div>;
}

export function BrandStory() {
  const pillars = ["Expertise Optique", "Luxe & Sobriété", "Accueil Sur Mesure"];
  return (
    <section className="section brand-story">
      <div className="container brand-story-inner">
        <div className="brand-story-heading">
          <div className="eyebrow">Notre maison</div>
          <h2 className="sec-title">Une vision exigeante,<br /><b>une élégance mesurée</b></h2>
        </div>
        <div className="brand-story-copy">
          <p>GREEN EYE réunit expertise optique et élégance discrète au sein de sa boutique. Nos opticiens vous accompagnent de l’examen de la vue au choix de verres correcteurs de précision, jusqu’à l’ajustement expert de votre monture.</p>
          <div className="brand-story-pillars">{pillars.map((pillar) => <span key={pillar}>{pillar}</span>)}</div>
        </div>
      </div>
    </section>
  );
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
    { image: 38185097, subtitle: "Protection UV et élégance au quotidien", title: "Solaires", href: "/shop/sun" },
    { image: 29811437, subtitle: "Montures de vue et verres précis", title: "Optiques", href: "/shop/opt" },
    { image: 5621850, subtitle: "Bilan visuel et conseil en boutique", title: "Examens & Services", href: "/services" },
  ];
  return (
    <section className="section section-no-top">
      <div className="container">
        <div className="sec-head"><div className="reveal"><div className="eyebrow">Univers</div><h2 className="sec-title">Choisissez votre <b>regard</b></h2></div></div>
        <div className="tiles">
          {categories.map((category, index) => (
            <Link className="tile reveal" style={{ "--d": `${index * 0.12}s` } as CSSProperties & { "--d": string }} href={category.href} key={category.image}>
              <Image fill sizes="(max-width: 560px) 100vw, (max-width: 1020px) 50vw, 35vw" src={localImagePath(category.image)} alt="" loading="lazy" decoding="async" />
              <div className="tile-info"><div><h3>{category.title}</h3><small>{category.subtitle}</small></div><span className="tile-arrow"><ArrowIcon /></span></div>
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
