const colorSwatches: Record<string, string> = {
  beige: "#d8c3a5",
  blanc: "#ffffff",
  blanche: "#ffffff",
  blue: "#2563eb",
  bleu: "#2563eb",
  bronze: "#a66a3f",
  brown: "#783f04",
  brun: "#783f04",
  cuivre: "#b87333",
  doré: "#c9a24b",
  dore: "#c9a24b",
  écaille: "#80552e",
  ecaille: "#80552e",
  gris: "#808080",
  jaune: "#eab308",
  marron: "#783f04",
  noir: "#111111",
  noire: "#111111",
  or: "#c9a24b",
  rose: "#ec4899",
  rouge: "#dc2626",
  transparent: "#e5e7eb",
  vert: "#0d3b31",
  violette: "#8b5cf6",
  violet: "#8b5cf6",
};

const defaultProductDetails = [
  "Verres correcteurs sur mesure inclus",
  "Garantie 2 ans",
  "Livraison dans les 58 wilayas",
  "Essayage et ajustage en boutique",
];

export function parseProductOptions(value: string) {
  const options = value
    .split(/[,\n]/)
    .map((option) => option.trim())
    .filter(Boolean);
  const uniqueOptions = Array.from(
    new Map(options.map((option) => [option.toLocaleLowerCase("fr"), option])).values()
  );

  if (
    uniqueOptions.length > 20 ||
    uniqueOptions.some((option) => option.length > 40 || /[\u0000-\u001f]/.test(option))
  ) {
    return null;
  }

  return uniqueOptions;
}

export function parseProductSizes(value: string) {
  const sizes = parseProductOptions(value);
  if (!sizes || sizes.some((size) => !/^\d{1,3}$/.test(size) || Number(size) < 1)) return null;
  return sizes;
}

export function parseProductDetails(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((detail): detail is string => typeof detail === "string" && detail.trim().length > 0);
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value);
    if (entries.length === 0) return defaultProductDetails;
    return entries.map(([label, detail]) => `${label}: ${String(detail)}`);
  }
  return defaultProductDetails;
}

export function parseProductDetailsInput(value: string) {
  const details = value
    .split(/\r?\n/)
    .map((detail) => detail.trim())
    .filter(Boolean);
  if (details.length > 20 || details.some((detail) => detail.length > 200)) return null;
  return details;
}

export function formatProductOptions(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.every((option) => typeof option === "string")) {
      return parsed.join(", ");
    }
  } catch {
    return value;
  }

  return value;
}

export function formatProductDetails(value: unknown) {
  return parseProductDetails(value).join("\n");
}

export function getProductColorSwatch(color: string) {
  if (/^#[\da-f]{6}$/i.test(color)) return color;
  return colorSwatches[color.trim().toLocaleLowerCase("fr")] ?? "#a8a29e";
}
