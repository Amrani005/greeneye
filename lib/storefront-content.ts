export type HeroSlide = {
  image: number | string;
  imagePosition: string;
  eyebrow: string;
  title: string;
  emphasis: string;
  text: string;
  href: string;
  cta: string;
  secondaryHref?: string;
  secondaryCta?: string;
};

export const slides: HeroSlide[] = [
  {
    image: "/assets/seed-images/phto3.jpg",
    imagePosition: "center 42%",
    eyebrow: "GREEN EYE — MAISON D'OPTIQUE",
    title: "L’art du regard,",
    emphasis: "en toute sobriété",
    text: "Maison d'optique : montures optiques & solaires sélectionnées, verres correcteurs de précision et accompagnement personnalisé.",
    href: "/shop",
    cta: "Découvrir la collection",
    secondaryHref: "/services",
    secondaryCta: "Nos services optiques",
  },
  {
    image: 11516772,
    imagePosition: "center 52%",
    eyebrow: "GREEN EYE — MAISON D'OPTIQUE",
    title: "Solaires d’exception,",
    emphasis: "élégance maîtrisée",
    text: "Protection UV certifiée et lignes intemporelles pensées pour un luxe discret au quotidien.",
    href: "/shop/sun",
    cta: "Explorer les solaires",
  },
  {
    image: 38185097,
    imagePosition: "center 50%",
    eyebrow: "GREEN EYE — MAISON D'OPTIQUE",
    title: "Examen de la vue",
    emphasis: "& conseil en boutique",
    text: "Nos opticiens vous accueillent pour votre bilan visuel, le choix de votre monture et l'ajustement sur mesure de vos verres.",
    href: "/contact",
    cta: "Visiter la boutique",
  },
  {
    image: 5621863,
    imagePosition: "center 50%",
    eyebrow: "GREEN EYE — MAISON D'OPTIQUE",
    title: "Le style de chacun,",
    emphasis: "choisi avec soin",
    text: "Des montures optiques et solaires pour chaque regard, sélectionnées avec exigence et accompagnées par nos opticiens.",
    href: "/shop",
    cta: "Trouver votre monture",
  },
];

export const serviceItems = [
  ["Contrôle de la vue", "Un bilan visuel et des conseils personnalisés vous attendent dans notre boutique."],
  ["Montage de verres correcteurs", "Des verres adaptés à votre correction, montés avec soin pour un confort visuel précis."],
  ["Conseil morphologique", "Nous vous accompagnons dans le choix d'une monture adaptée à votre visage et à votre style."],
  ["Ajustement & entretien", "Réglage, ajustement et entretien de vos montures pour prolonger leur confort au quotidien."],
];

export const serviceCallout = {
  kicker: "Un accompagnement sur mesure",
  title: "Besoin d’un conseil ?",
  description: "Contactez notre équipe pour trouver le service adapté à votre vision.",
  action: "Nous contacter",
};

export const statistics = [
  ["Années d’expérience", 5, "+"],
  ["Clients satisfaits", 2400, "+"],
  ["Wilayas livrées", 58, ""],
  ["Montures en stock", 300, "+"],
];

export const marqueeItems = [
  "Opticiens diplômés",
  "Montures optiques & solaires",
  "Examen de la vue",
  "Verres correcteurs de précision",
  "Conseil visagisme sur mesure",
  "Atelier d'ajustement",
  "Luxe discret",
];

export function localImagePath(id: number | string) {
  if (id === "greeneye") return "/assets/seed-images/logo.png";
  return `/assets/seed-images/${id}.jpeg`;
}
