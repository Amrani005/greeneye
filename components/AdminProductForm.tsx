"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createProducts } from "@/actions/createProducts";
import { updateProducts } from "@/actions/updateProducts";
import {
  formatProductDetails,
  formatProductOptions,
  parseProductOptions,
} from "@/lib/product-options";
import { getOptimizedImageUrl } from "@/lib/storefront-images";

type AdminProduct = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  price: number;
  size: string;
  colors: string;
  imageUrl: string;
  images: string;
  properties: unknown;
  isFeatured: boolean;
};

function getGalleryImages(value?: string) {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((image): image is string => typeof image === "string" && image !== "")
      : [];
  } catch {
    return [];
  }
}

export default function AdminProductForm({
  product,
  categories,
}: {
  product?: AdminProduct;
  categories: string[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sizes, setSizes] = useState(
    product
      ? parseProductOptions(formatProductOptions(product.size)) ?? []
      : []
  );
  const [customSize, setCustomSize] = useState("");
  const [galleryImages, setGalleryImages] = useState(() => getGalleryImages(product?.images).filter((image) => image !== product?.imageUrl));

  function toggleSize(size: string) {
    setSizes((current) => current.includes(size)
      ? current.filter((value) => value !== size)
      : [...current, size]);
  }

  function addCustomSize() {
    const value = customSize.trim();
    if (
      !/^\d{1,3}$/.test(value) ||
      Number(value) < 1 ||
      sizes.length >= 20 ||
      sizes.some((size) => size.toLocaleLowerCase("fr") === value.toLocaleLowerCase("fr"))
    ) return;
    setSizes((current) => [...current, value]);
    setCustomSize("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const formData = new FormData(event.currentTarget);
      if (product) formData.set("id", product.id);
      const result = product ? await updateProducts(formData) : await createProducts(formData);
      if (!result.success) {
        setError(result.error ?? "Impossible d’enregistrer le produit. Vérifiez les informations et les paramètres Cloudinary.");
        return;
      }
      router.push("/admin-panel/products");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible d’enregistrer le produit.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main dir="ltr" className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
      <Link href="/admin-panel/products" className="text-sm font-bold text-[#0D3B31]">Retour aux produits</Link>
      <h1 className="mb-8 mt-4 text-3xl font-extrabold">{product ? "Modifier le produit" : "Ajouter un produit"}</h1>
      <form onSubmit={submit} className="space-y-5 border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <label className="block text-sm font-semibold">Nom du produit<input name="name" required defaultValue={product?.name} className="mt-2 w-full border border-stone-300 px-3 py-3" /></label>
        <label className="block text-sm font-semibold">Catégorie
          <select name="category" required defaultValue={product?.category ?? ""} className="mt-2 w-full border border-stone-300 px-3 py-3">
            <option value="" disabled>Choisir une catégorie</option>
            {product?.category && !categories.includes(product.category) && <option value={product.category}>{product.category}</option>}
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold">Prix (DA)<input name="price" type="number" min="0" step="1" required defaultValue={product?.price} className="mt-2 w-full border border-stone-300 px-3 py-3" /></label>
        <label className="block text-sm font-semibold">Description<textarea name="description" rows={4} defaultValue={product?.description ?? ""} className="mt-2 w-full border border-stone-300 px-3 py-3" /></label>
        <fieldset className="block text-sm font-semibold">
          <legend>Tailles numériques disponibles</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {sizes.map((size) => (
              <button type="button" key={size} onClick={() => toggleSize(size)} className="border border-stone-300 px-3 py-2 text-xs">
                {size} <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input type="number" min="1" max="999" step="1" value={customSize} onChange={(event) => setCustomSize(event.target.value)} className="w-full border border-stone-300 px-3 py-3 font-normal" placeholder="Ex. 52" />
            <button type="button" onClick={addCustomSize} className="shrink-0 bg-stone-100 px-4 text-sm">Ajouter</button>
          </div>
          <input type="hidden" name="size" value={sizes.join(", ")} />
          <span className="mt-1 block text-xs font-normal text-stone-500">Seules les tailles ajoutées ici seront proposées au client. Ajoutez les tailles réellement disponibles; cliquez sur une taille pour la retirer.</span>
        </fieldset>
        <label className="block text-sm font-semibold">Couleurs disponibles
          <input name="colors" defaultValue={formatProductOptions(product?.colors ?? "")} className="mt-2 w-full border border-stone-300 px-3 py-3" placeholder="Noir, Doré, #0D3B31" />
          <span className="mt-1 block text-xs font-normal text-stone-500">Séparez les couleurs par des virgules. Les noms courants ou les codes HEX sont acceptés.</span>
        </label>
        <label className="block text-sm font-semibold">Informations affichées sous le produit
          <textarea name="properties" rows={5} defaultValue={formatProductDetails(product?.properties ?? [])} className="mt-2 w-full border border-stone-300 px-3 py-3 font-normal" placeholder={"Garantie 2 ans\nLivraison dans les 58 wilayas"} />
          <span className="mt-1 block text-xs font-normal text-stone-500">Une information par ligne, jusqu’à 20 lignes.</span>
        </label>
        <label className="flex items-center gap-3 text-sm font-semibold"><input name="isFeatured" type="checkbox" defaultChecked={product?.isFeatured} />Mettre en avant sur la page d’accueil</label>
        {product?.imageUrl && <Image src={getOptimizedImageUrl(product.imageUrl, 240)} alt={product.name} width={112} height={112} sizes="112px" loading="lazy" decoding="async" className="h-28 w-28 object-cover" />}
        <label className="block text-sm font-semibold">Image du produit
          <input name="imageUrl" type="file" accept="image/*" required={!product} className="mt-2 block w-full border border-stone-300 px-3 py-3" />
        </label>
        <div className="block text-sm font-semibold">
          <label>Galerie d’images
            <input name="galleryImages" type="file" accept="image/*" multiple className="mt-2 block w-full border border-stone-300 px-3 py-3" />
          </label>
          <input type="hidden" name="images" value={JSON.stringify(galleryImages)} />
          <div className="mt-3 flex flex-wrap gap-3">
            {galleryImages.map((image, index) => (
              <div key={`${image}-${index}`} className="relative">
                <Image src={getOptimizedImageUrl(image, 180)} alt={`${product?.name ?? "Produit"} — image ${index + 2}`} width={88} height={88} sizes="88px" loading="lazy" decoding="async" className="h-[88px] w-[88px] object-cover" />
                <button type="button" onClick={() => setGalleryImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Retirer l’image ${index + 2}`} className="absolute right-1 top-1 bg-white px-2 py-1 text-xs text-red-700 shadow">×</button>
              </div>
            ))}
          </div>
          <span className="mt-1 block text-xs font-normal text-stone-500">Ajoutez jusqu’à 10 images supplémentaires (10 Mo maximum par image).</span>
        </div>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <button type="submit" disabled={pending} className="bg-[#0D3B31] px-6 py-3 text-sm font-bold text-white hover:bg-[#145446] disabled:opacity-60">
          {pending ? "Enregistrement…" : "Enregistrer le produit"}
        </button>
      </form>
    </main>
  );
}
