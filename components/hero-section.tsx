"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { localImagePath, slides } from "@/lib/storefront-content";

export function HeroSection() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="hero-section" id="hero">
      <div className="hero-grain" /><div className="hero-overlay" />
      {slides.map((slide, index) => (
        <div className={`hero-slide ${active === index ? "active" : ""}`} key={slide.image}>
          <div
            className="hero-bg"
            style={{
              backgroundImage: active === index || index === (active + 1) % slides.length
                ? `url("${localImagePath(slide.image)}")`
                : undefined,
            }}
          />
          <div className="hero-copy">
            <div className="hero-kicker">{slide.kicker}</div>
            <h1 className="hero-title">{slide.title} <em>{slide.emphasis}</em></h1>
            <p className="hero-text">{slide.text}</p>
            <div className="hero-ctas">
              <Link className="btn btn-white" href={slide.href}><span>Découvrir</span><ArrowIcon /></Link>
              <Link className="btn btn-ghost" href="/contact"><span>Nous rendre visite</span></Link>
            </div>
          </div>
        </div>
      ))}
      <div className="hero-top"><span className="live"><i />Opticien lunetier — Bordj Bou Arreridj</span><span>Est. 2026</span></div>
      <div className="hero-bottom">
        <div className="hero-pager">
          <div className="hero-dots">{slides.map((slide, index) => <button className={`hero-dot dot-round ${index === active ? "active" : ""}`} key={slide.image} onClick={() => setActive(index)} aria-label={`Diapositive ${index + 1}`} />)}</div>
          <span className="hero-count">0{active + 1} / 0{slides.length}</span>
          <div className="hero-progress"><span className="run" key={active} /></div>
        </div>
        <div className="scroll-cue"><span>Défiler</span><i /></div>
        <div className="hero-arrows">
          <button className="hero-arrow" onClick={() => setActive((active - 1 + slides.length) % slides.length)} aria-label="Diapositive précédente"><ArrowIcon reverse /></button>
          <button className="hero-arrow" onClick={() => setActive((active + 1) % slides.length)} aria-label="Diapositive suivante"><ArrowIcon /></button>
        </div>
      </div>
    </section>
  );
}

function ArrowIcon({ reverse = false }: { reverse?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" style={reverse ? { transform: "rotate(180deg)" } : undefined} aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>;
}
