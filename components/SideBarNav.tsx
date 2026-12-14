"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ClipboardList, LayoutDashboard, LogOut, Menu, Package, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { logoutOwner } from "@/actions/auth";

const links = [
  { href: "/admin-panel", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin-panel/products", label: "Produits", icon: Package },
  { href: "/admin-panel/orders", label: "Commandes", icon: ShoppingBag },
  { href: "/admin-panel/draft", label: "Brouillons", icon: ClipboardList },
];

export default function SideBarNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenuRef = useRef<HTMLButtonElement>(null);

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
    <header dir="ltr" className={`admin-topbar ${menuOpen ? "menu-open" : ""}`}>
      <div className="admin-topbar-inner flex justify-between">
        <Link href="/admin-panel" className="admin-brand" aria-label="Administration GREEN EYE">
          <Image src="/assets/seed-images/logo.png" alt="GREEN EYE" width={44} height={44} />
          <span>Administration</span>
        </Link>
         <button className="admin-menu-trigger" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu d’administration" aria-expanded={menuOpen} aria-controls="admin-side-nav">
          <Menu aria-hidden="true" /><span>Menu</span>
        </button>
      </div>
      <button className={`admin-nav-backdrop ${menuOpen ? "open" : ""}`} aria-label="Fermer le menu" aria-hidden={!menuOpen} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)} />
      <aside id="admin-side-nav" className={`admin-side-drawer ${menuOpen ? "open" : ""}`} aria-label="Navigation d’administration" aria-hidden={!menuOpen}>
        <div className="admin-side-header">
          <Image src="/assets/seed-images/logo.png" alt="GREEN EYE" width={48} height={48} />
          <div><span>Administration</span></div>
          <button ref={closeMenuRef} className="side-close-btn" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu"><X aria-hidden="true" /></button>
        </div>
        <nav className="admin-side-links">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/admin-panel" && pathname.startsWith(href));
            return (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)} className={active ? "active" : ""}>
                <Icon aria-hidden="true" /><span>{label}</span>
              </Link>
            );
          })}
        </nav>
        <form className="admin-side-logout" action={logoutOwner}><button><LogOut aria-hidden="true" /><span>Déconnexion</span></button></form>
      </aside>
    </header>
  );
}
