import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye } from "lucide-react";
import { localImagePath, serviceCallout, serviceItems, statistics } from "@/lib/storefront-content";

export function PageHeading({ kicker, children }: { kicker: string; children: ReactNode }) {
  return <div className="page-head"><div className="container"><div className="eyebrow">{kicker}</div><h1 className="sec-title page-title">{children}</h1></div></div>;
}

export function ServicesSection() {
  return (
    <section className="section services-section" id="services">
      <div className="container">
        <div className="srv-wrap">
          <div className="srv-content">
            <div className="reveal"><div className="eyebrow">Savoir-faire</div><h2 className="sec-title">Une vue <b>précise</b>,<br />un service sur mesure</h2></div>
            <div className="srv-list">{serviceItems.map(([title, description], index) => (
              <div className="srv-item reveal" style={{ "--d": `${index * 0.1}s` } as CSSProperties & { "--d": string }} key={title}>
                <div className="srv-num">0{index + 1}</div><div><h4>{title}</h4><p>{description}</p></div>
              </div>
            ))}</div>
            <div className="srv-callout reveal">
              <div className="srv-callout-mark"><Eye aria-hidden="true" /></div>
              <div className="srv-callout-copy">
                <div className="eyebrow">{serviceCallout.kicker}</div>
                <h3>{serviceCallout.title}</h3>
                <p>{serviceCallout.description}</p>
                <Link href="/contact" className="btn btn-line">
                  {serviceCallout.action}<ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
          <div className="srv-media">
            <div className="main">
              <Image
                src={localImagePath(5621863)}
                alt="Monture de lunettes présentée en boutique"
                width={900}
                height={1125}
                sizes="(max-width: 1020px) 100vw, 48vw"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="sub">
              <Image
                src={localImagePath(38185097)}
                alt="Lunettes de soleil de la collection"
                width={600}
                height={600}
                sizes="(max-width: 560px) 36vw, 240px"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
        <div className="stats">{statistics.map(([label, count, suffix]) => (
          <div className="stat reveal" key={label as string}><b className="count" data-to={count} data-suffix={suffix}>{count} </b><span>{label}</span></div>
        ))}</div>
      </div>
    </section>
  );
}
