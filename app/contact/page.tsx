import Link from "next/link";
import { PageHeading } from "@/components/service-sections";

export default function ContactPage() {
  return (
    <main className="view active">
      <PageHeading kicker="GREEN EYE">Nous <b>rendre visite</b></PageHeading>
      <section className="section">
        <div className="container contact-page-cards">
          <div className="contact-page-card border border-stone-200 bg-white p-5 sm:p-8">
            <p className="eyebrow">Notre boutique</p>
            <h2 className="mt-3 text-2xl font-semibold">GREEN EYE</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              Opticien lunetier à Bordj Bou Arreridj, Algérie. Venez essayer nos montures ou prendre rendez-vous pour une consultation visuelle en boutique.
            </p>
            <a
              className="btn mt-6"
              href="https://www.google.com/maps/search/?api=1&query=opticien+GREEN+EYE+Bordj+Bou+Arreridj"
              target="_blank"
              rel="noreferrer"
            >
              <span>Voir les opticiens à proximité</span>
            </a>
          </div>
          <div className="contact-page-card border border-stone-200 bg-white p-5 sm:p-8">
            <p className="eyebrow">Besoin d’aide ?</p>
            <h2 className="mt-3 text-2xl font-semibold">Découvrez nos services</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              Pour les montures, les verres et les ajustements, retrouvez les informations de la boutique.
            </p>
            <Link className="btn btn-line mt-6" href="/services">
              <span>Voir nos services</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
