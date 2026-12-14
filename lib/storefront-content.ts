export const slides = [
  { image: 11516772, kicker: "Nouvelle collection", title: "L’élégance", emphasis: "du regard.", text: "Montures sélectionnées, verres de précision — par votre opticien à Bordj Bou Arreridj.", href: "/shop" },
  { image: 38185097, kicker: "Solaires", title: "Le soleil,", emphasis: "version signature.", text: "Protection UV400 et lignes intemporelles pour affronter la lumière avec style.", href: "/shop/sun" },
  { image: 5621863, kicker: "Optique & examen", title: "Une vue précise.", emphasis: "Un style juste.", text: "Examen de la vue, verres sur mesure et ajustage personnalisé directement en boutique.", href: "/shop/opt" },
];

export const serviceItems = [
  ["Examen de la vue", "Un contrôle complet réalisé en boutique avec un équipement moderne."],
  ["Verres sur mesure", "Unifocaux, progressifs, anti-lumière bleue : le bon verre pour votre usage."],
  ["Ajustage personnalisé", "Chaque monture est réglée à votre visage pour un confort parfait."],
  ["Réparation & entretien", "Ajustements, soudures et nettoyage ultrasons, rapidement."],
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

export function localImagePath(id: number | string) {
  if (id === "greeneye") return "/assets/seed-images/logo.png";
  return `/assets/seed-images/${id}.jpeg`;
}
