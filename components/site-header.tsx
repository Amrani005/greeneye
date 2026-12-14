"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Eye, House, MapPin, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/components/store-provider";
import { localImagePath } from "@/lib/storefront-content";

const links = [
  { href: "/", label: "Accueil", Icon: House },
  { href: "/shop", label: "Boutique", Icon: ShoppingBag },
  { href: "/services", label: "Services", Icon: Eye },
  { href: "/lookbook", label: "Lookbook", Icon: BookOpen },
  { href: "/contact", label: "Contact", Icon: MapPin },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { cart, openCart } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [onHero, setOnHero] = useState(pathname === "/");
  const closeMenuRef = useRef<HTMLButtonElement>(null);
  const logoSrc = onHero ? "/assets/seed-images/logo-light.png" : localImagePath("greeneye");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const hero = document.getElementById("hero");
        const nextOnHero = pathname === "/" && Boolean(hero && window.scrollY < hero.offsetHeight - 80);
        setOnHero((current) => current === nextOnHero ? current : nextOnHero);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    closeMenuRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <header className={`navbar ${onHero ? "on-hero" : ""} ${menuOpen ? "menu-open" : ""}`}>
      <div className="nav-inner">
        <Link className="brand-wordmark" href="/" aria-label="GREEN EYE">
          <Image className="brand-logo" src={logoSrc} alt="GREEN EYE" width={46} height={46} sizes="46px" loading="eager" decoding="async" />
        </Link>
        <div className="nav-actions">
          <button className="bag-btn" onClick={openCart}><span className="bag-label">Panier</span><span className="bag-count">{cart.reduce((sum, line) => sum + line.quantity, 0)}</span></button>
          <button className="icon-btn nav-menu-btn" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu" aria-expanded={menuOpen} aria-controls="storefront-side-nav">
            <Menu aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="scroll-progress" />
      <button className={`site-nav-backdrop ${menuOpen ? "open" : ""}`} aria-label="Fermer le menu" aria-hidden={!menuOpen} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)} />
      <aside id="storefront-side-nav" className={`site-side-drawer ${menuOpen ? "open" : ""}`} aria-label="Navigation principale" aria-hidden={!menuOpen}>
        <div className="site-side-header">
          <Image src={localImagePath("greeneye")} alt="" width={42} height={42} sizes="42px" />
          <div><strong>GREEN EYE</strong><span>Votre opticien</span></div>
          <button ref={closeMenuRef} className="side-close-btn" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu"><X aria-hidden="true" /></button>
        </div>
        <nav className="site-side-links">
          {links.map(({ href, label, Icon }) => (
            <Link
              className={pathname === href || (href === "/shop" && pathname.startsWith("/product")) ? "active" : ""}
              href={href}
              key={href}
              onClick={() => setMenuOpen(false)}
            >
              <Icon aria-hidden="true" /><span>{label}</span>
            </Link>
          ))}
        </nav>
        <p className="site-side-note">Un accompagnement sur mesure pour votre vision.</p>
      </aside>
    </header>
  );
}
