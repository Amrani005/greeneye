import type { CSSProperties } from "react";
import Image from "next/image";
import { localImagePath } from "@/lib/storefront-content";

const photos = [36619825, 26100578, 8448592, 31820716];

export function LookbookSection() {
  return (
    <section className="section lookbook" id="lookbook">
      <div className="container">
        <div className="reveal"><div className="eyebrow">Lookbook</div></div>
        <div className="look-heading">
          <h1 className="sec-title reveal">Voir autrement.<br /><b>Être vu.</b></h1>
          <p className="look-p reveal">Des lignes précises, des matières nobles, une signature émeraude. Chaque monture est choisie pour révéler votre personnalité.</p>
        </div>
        <div className="look-grid">{photos.map((photo, index) => (
          <div className="look-item img-reveal" style={{ "--d": `${index * 0.15}s` } as CSSProperties & { "--d": string }} key={photo}>
            <Image width={700} height={1000} sizes="(max-width: 1020px) 50vw, 25vw" loading="lazy" decoding="async" data-parallax={index % 2 === 0 ? "0.08" : "0.14"} src={localImagePath(photo)} alt={`Collection GREEN EYE ${index + 1}`} />
          </div>
        ))}</div>
      </div>
    </section>
  );
}
