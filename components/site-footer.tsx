import Image from "next/image";
import Link from "next/link";
import { Instagram } from "lucide-react";

export function SiteFooter() {
  return (
    <footer>
      <div className="foot-inner">
        <div>
          <Link className="brand-wordmark" href="/" aria-label="GREEN EYE">
            <Image className="brand-logo" src="/assets/seed-images/logo-light.png" alt="GREEN EYE" width={88} height={88} sizes="88px" loading="lazy" decoding="async" />
          </Link>
          <p>Maison d&apos;optique — Montures optiques &amp; solaires, examen de la vue, verres correcteurs de précision et conseil sur mesure.</p>
        </div>
        <nav className="foot-links" aria-label="Navigation de pied de page">
          <Link href="/shop">Boutique</Link><Link href="/services">Services</Link><Link href="/lookbook">Lookbook</Link><Link href="/contact">Contact</Link>
          <a className="" href="https://www.instagram.com/greeneye_optical/" target="_blank" rel="noopener noreferrer">
            <Instagram aria-hidden="true" size={16} />
            Instagram
          </a>
        </nav>
      </div>
      <div className="foot-copy"><span>© 2026 GREEN EYE</span><span>Tous droits réservés</span></div>
    </footer>
  );
}
