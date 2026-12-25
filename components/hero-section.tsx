"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { localImagePath, slides } from "@/lib/storefront-content";

export function HeroSection() {
  const [active, setActive] = useState(0);
  const [autoAdvancePaused, setAutoAdvancePaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const gesture = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    axis: "horizontal" | "vertical" | null;
    dragged: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    if (autoAdvancePaused) return;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % slides.length), 6500);
    return () => window.clearTimeout(timer);
  }, [active, autoAdvancePaused]);

  function showSlide(index: number) {
    setActive((index + slides.length) % slides.length);
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
      dragged: false,
    };
    setAutoAdvancePaused(true);
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const currentGesture = gesture.current;
    if (!currentGesture || currentGesture.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - currentGesture.startX;
    const deltaY = event.clientY - currentGesture.startY;
    if (!currentGesture.axis && Math.max(Math.abs(deltaX), Math.abs(deltaY)) >= 10) {
      currentGesture.axis = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
    }
    if (currentGesture.axis !== "horizontal") return;
    if (Math.abs(deltaX) >= 12) {
      currentGesture.dragged = true;
      setIsDragging(true);
      if (event.cancelable) event.preventDefault();
    }
  }

  function finishPointerGesture(event: PointerEvent<HTMLElement>, cancelled = false) {
    const currentGesture = gesture.current;
    if (!currentGesture || currentGesture.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - currentGesture.startX;
    gesture.current = null;
    setIsDragging(false);
    setAutoAdvancePaused(false);
    if (cancelled || !currentGesture.dragged) return;
    suppressClick.current = true;
    if (Math.abs(deltaX) >= 50) showSlide(active + (deltaX < 0 ? 1 : -1));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      showSlide(active + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      showSlide(active - 1);
    }
  }

  function suppressDraggedClick(event: MouseEvent<HTMLElement>) {
    if (!suppressClick.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick.current = false;
  }

  return (
    <section
      className={`hero-section${isDragging ? " is-dragging" : ""}`}
      id="hero"
      tabIndex={0}
      role="region"
      aria-label="Collection GREEN EYE"
      aria-roledescription="carrousel"
      aria-keyshortcuts="ArrowLeft ArrowRight"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishPointerGesture(event)}
      onPointerCancel={(event) => finishPointerGesture(event, true)}
      onKeyDown={handleKeyDown}
      onClickCapture={suppressDraggedClick}
    >
      <div className="hero-grain" /><div className="hero-overlay" />
      {slides.map((slide, index) => (
        <div className={`hero-slide hero-slide-${index} ${active === index ? "active" : ""}`} key={slide.image} aria-hidden={active !== index}>
          <Image
            className="hero-bg"
            src={typeof slide.image === "number" ? localImagePath(slide.image) : slide.image}
            alt=""
            fill
            sizes="100vw"
            priority={index === 0}
            style={{ "--hero-image-position": slide.imagePosition } as CSSProperties & { "--hero-image-position": string }}
          />
          <div className="hero-copy">
            <div className="hero-kicker">{slide.eyebrow}</div>
            <h1 className="hero-title">{slide.title} <em>{slide.emphasis}</em></h1>
            <p className="hero-text">{slide.text}</p>
            <div className="hero-ctas">
              <Link className="btn btn-white" href={slide.href}><span>{slide.cta}</span><ArrowIcon /></Link>
              {slide.secondaryHref && slide.secondaryCta && (
                <Link className="btn btn-ghost" href={slide.secondaryHref}><span>{slide.secondaryCta}</span></Link>
              )}
            </div>
          </div>
        </div>
      ))}
      <div className="hero-top"><span className="live"><i />Opticien lunetier — Bordj Bou Arreridj</span><span>Est. 2026</span></div>
      <div className="hero-bottom">
        <div className="hero-pager">
          <div className="hero-dots">{slides.map((slide, index) => <button className={`hero-dot dot-round ${index === active ? "active" : ""}`} key={slide.image} onClick={() => showSlide(index)} aria-label={`Diapositive ${index + 1}`} aria-pressed={index === active} />)}</div>
          <span className="hero-count">0{active + 1} / 0{slides.length}</span>
          <div className="hero-progress"><span className="run" key={active} /></div>
        </div>
        <div className="scroll-cue"><span>Défiler</span><i /></div>
        <div className="hero-arrows">
          <button className="hero-arrow" onClick={() => showSlide(active - 1)} aria-label="Diapositive précédente"><ArrowIcon reverse /></button>
          <button className="hero-arrow" onClick={() => showSlide(active + 1)} aria-label="Diapositive suivante"><ArrowIcon /></button>
        </div>
      </div>
    </section>
  );
}

function ArrowIcon({ reverse = false }: { reverse?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" style={reverse ? { transform: "rotate(180deg)" } : undefined} aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>;
}
