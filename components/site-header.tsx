"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Eye, Glasses, House, MapPin, Menu, ShoppingBag, Sun, Tag, X } from "lucide-react";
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
  const [categoryData, setCategoryData] = useState<{ categories: string[]; error: string } | null>(null);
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

  useEffect(() => {
    if (!menuOpen) return;
    let active = true;

    void fetch("/api/categories", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Category request failed with status ${response.status}.`);
        const result: unknown = await response.json();
        if (
          !result
          || typeof result !== "object"
          || !("categories" in result)
          || !Array.isArray(result.categories)
          || !result.categories.every((category: unknown) => typeof category === "string")
        ) {
          throw new Error("Category response has an invalid shape.");
        }
        return result.categories as string[];
      })
      .then((result) => {
        if (active) setCategoryData({ categories: result, error: "" });
      })
      .catch((error: unknown) => {
        console.error("Could not load storefront navigation categories.", error);
        if (active) setCategoryData({
          categories: [],
          error: "Les catégories ne sont pas disponibles pour le moment.",
        });
      });

    return () => {
      active = false;
    };
  }, [menuOpen]);

  return (
    <header className={`navbar ${onHero ? "on-hero" : ""} ${menuOpen ? "menu-open" : ""}`}>
      <div className="nav-inner">
        <Link className="brand-wordmark" href="/" aria-label="GREEN EYE">
          <Image className="brand-logo" src={logoSrc} alt="GREEN EYE" width={64} height={64} sizes="(max-width: 560px) 58px, 64px" loading="eager" decoding="async" />
        </Link>
        <div className="nav-actions">
          <button className="bag-btn" onClick={openCart} aria-label={`Ouvrir le panier, ${cart.reduce((sum, line) => sum + line.quantity, 0)} article(s)`}>
            <span className="bag-icon-wrap">
              <ShoppingBag aria-hidden="true" />
              <span className="bag-count">{cart.reduce((sum, line) => sum + line.quantity, 0)}</span>
            </span>
            <span className="bag-label">Panier</span>
          </button>
          <button className="icon-btn nav-menu-btn" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu" aria-expanded={menuOpen} aria-controls="storefront-side-nav">
            <Menu aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="scroll-progress" />
      <button className={`site-nav-backdrop ${menuOpen ? "open" : ""}`} aria-label="Fermer le menu" aria-hidden={!menuOpen} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)} />
      <aside id="storefront-side-nav" className={`site-side-drawer ${menuOpen ? "open" : ""}`} aria-label="Navigation principale" aria-hidden={!menuOpen}>
        <div className="site-side-header">
          <Image src={localImagePath("greeneye")} alt="" width={52} height={52} sizes="52px" />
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
        <p className="site-side-category-heading">Catégories</p>
        <nav className="site-side-links site-side-category-links" aria-label="Catégories de produits">
          {categoryData === null && <p className="site-side-category-status" role="status">Chargement des catégories…</p>}
          {categoryData?.error && <p className="site-side-category-status" role="status">{categoryData.error}</p>}
          {categoryData && !categoryData.error && categoryData.categories.length === 0 && (
            <p className="site-side-category-status">Aucune catégorie disponible.</p>
          )}
          {categoryData && !categoryData.error && categoryData.categories.map((category) => {
            const href = `/shop/${encodeURIComponent(category)}`;
            const Icon = getCategoryIcon(category);
            let activeCategory = false;
            try {
              activeCategory = decodeURIComponent(pathname) === `/shop/${category}`;
            } catch {
              activeCategory = false;
            }
            return (
              <Link
                className={activeCategory ? "active" : ""}
                href={href}
                key={category}
                onClick={() => setMenuOpen(false)}
              >
                <Icon aria-hidden="true" /><span>{category}</span>
              </Link>
            );
          })}
        </nav>
        <p className="site-side-note">Un accompagnement sur mesure pour votre vision.</p>
      </aside>
    </header>
  );
}

function getCategoryIcon(category: string) {
  const normalized = category.toLocaleLowerCase("fr");
  if (/solair|soleil|sun/.test(normalized)) return Sun;
  if (/examen|service|vue/.test(normalized)) return Eye;
  if (/optique|monture|lunette|glass/.test(normalized)) return Glasses;
  return Tag;
}
