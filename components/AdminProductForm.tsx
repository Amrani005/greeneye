"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ImagePlus, Package, Palette, Ruler, Save, Star, Tag } from "lucide-react";
import { createProducts } from "@/actions/createProducts";
import { updateProducts } from "@/actions/updateProducts";
import {
  formatProductDetails,
  formatProductOptions,
  parseProductOptions,
} from "@/lib/product-options";
import { getOptimizedImageUrl } from "@/lib/storefront-images";

const fieldClassName = "mt-2 block min-h-11 w-full min-w-0 max-w-full border border-stone-200 bg-white px-3.5 py-3 text-sm font-normal text-[#141414] outline-none transition focus:border-[#0D3B31] focus:ring-2 focus:ring-emerald-900/10 dark:border-stone-700 dark:bg-neutral-950 dark:text-stone-100";
const labelClassName = " min-w-0 text-sm font-semibold text-[#202522] dark:text-stone-100 ";
const helperClassName = "mt-2 block text-xs font-normal leading-5 text-stone-500 dark:text-stone-400";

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
    <main dir="ltr" className="mx-auto max-w-[90rem] px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      <div className="mb-8 border-b border-stone-200/80 pb-6 dark:border-stone-700/80">
        <Link href="/admin-panel/products" className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-[#0D3B31] dark:text-stone-400 dark:hover:text-emerald-400">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Retour aux produits
        </Link>
        <p className="mb-2 mt-6 text-xs font-bold uppercase tracking-[0.16em] text-[#0D3B31] dark:text-emerald-400">Gestion de la boutique GREEN EYE</p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="min-w-0 text-3xl font-extrabold tracking-tight text-[#141414] dark:text-stone-100 sm:text-4xl">
            {product ? "Modifier le produit" : "Ajouter un produit"}
          </h1>
          {product && <span className="border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">En catalogue</span>}
        </div>
        <p className="mt-2.5 max-w-2xl text-sm leading-6 text-stone-500 dark:text-stone-400">
          Renseignez les informations, les options et les visuels qui seront présentés dans la boutique.
        </p>
      </div>

      <form onSubmit={submit} className="admin-product-form-layout min-w-0">
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] sm:p-7 dark:border-stone-700/80 dark:bg-stone-900">
            <div className="mb-6 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-emerald-50 text-[#0D3B31] dark:bg-emerald-950 dark:text-emerald-300"><Package aria-hidden="true" className="h-5 w-5" /></span>
              <div>
                <h2 className="text-base font-bold text-[#141414] dark:text-stone-100">Informations du produit</h2>
                <p className="mt-1 text-xs leading-5 text-stone-500 dark:text-stone-400">Les informations principales affichées sur la fiche produit.</p>
              </div>
            </div>
            <div className="admin-product-fields-grid min-w-0">
              <label className={labelClassName}>Nom du produit
                <input name="name" required defaultValue={product?.name} className={fieldClassName} placeholder="Ex. Monture classique" />
              </label>
              <label className={labelClassName}>Catégorie
                <select name="category" required defaultValue={product?.category ?? ""} className={fieldClassName}>
                  <option value="" disabled>Choisir une catégorie</option>
                  {product?.category && !categories.includes(product.category) && <option value={product.category}>{product.category}</option>}
                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </label>
              <label className={`${labelClassName} sm:max-w-xs`}>Prix (DA)
                <input name="price" type="number" min="0" step="1" required defaultValue={product?.price} className={fieldClassName} placeholder="0" />
              </label>
              <label className={`${labelClassName} sm:col-span-2`}>Description
                <textarea name="description" rows={4} defaultValue={product?.description ?? ""} className={`${fieldClassName} resize-y`} placeholder="Décrivez les caractéristiques et le style du produit." />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] sm:p-7 dark:border-stone-700/80 dark:bg-stone-900">
            <div className="mb-6 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-emerald-50 text-[#0D3B31] dark:bg-emerald-950 dark:text-emerald-300"><Tag aria-hidden="true" className="h-5 w-5" /></span>
              <div>
                <h2 className="text-base font-bold text-[#141414] dark:text-stone-100">Options et détails</h2>
                <p className="mt-1 text-xs leading-5 text-stone-500 dark:text-stone-400">Définissez les variantes disponibles et les informations complémentaires.</p>
              </div>
            </div>
            <div className="space-y-6">
              <fieldset className="min-w-0">
                <legend className="flex items-center gap-2 text-sm font-semibold text-[#202522] dark:text-stone-100"><Ruler aria-hidden="true" className="h-4 w-4 text-[#0D3B31]" /> Tailles disponibles</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button type="button" key={size} onClick={() => toggleSize(size)} className="inline-flex min-h-11 items-center gap-2 border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-900 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                      {size}<span aria-hidden="true">×</span>
                    </button>
                  ))}
                  {sizes.length === 0 && <p className="text-xs text-stone-500 dark:text-stone-400">Aucune taille ajoutée.</p>}
                </div>
                <div className="mt-3 flex max-w-sm gap-2">
                  <input aria-label="Nouvelle taille numérique" type="number" min="1" max="999" step="1" value={customSize} onChange={(event) => setCustomSize(event.target.value)} className={`${fieldClassName} mt-0`} placeholder="Ex. 52" />
                  <button type="button" onClick={addCustomSize} className="shrink-0 border border-[#0D3B31] px-4 text-sm font-semibold text-[#0D3B31] transition hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-300 dark:hover:bg-emerald-950">Ajouter</button>
                </div>
                <span className={helperClassName}>Seules les tailles ajoutées ici seront proposées au client. Cliquez sur une taille pour la retirer.</span>
                <input type="hidden" name="size" value={sizes.join(", ")} />
              </fieldset>
              <label className={labelClassName}>
                <span className="inline-flex items-center gap-2"><Palette aria-hidden="true" className="h-4 w-4 text-[#0D3B31]" /> Couleurs disponibles</span>
                <input name="colors" defaultValue={formatProductOptions(product?.colors ?? "")} className={fieldClassName} placeholder="Noir, Doré, #0D3B31" />
                <span className={helperClassName}>Séparez les couleurs par des virgules. Les noms courants ou les codes HEX sont acceptés.</span>
              </label>
              <label className={labelClassName}>Informations affichées sous le produit
                <textarea name="properties" rows={4} defaultValue={formatProductDetails(product?.properties ?? [])} className={`${fieldClassName} resize-y`} placeholder={"Garantie 2 ans\nLivraison dans les 58 wilayas"} />
                <span className={helperClassName}>Une information par ligne, jusqu’à 20 lignes.</span>
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] sm:p-7 dark:border-stone-700/80 dark:bg-stone-900">
            <div className="mb-6 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-emerald-50 text-[#0D3B31] dark:bg-emerald-950 dark:text-emerald-300"><ImagePlus aria-hidden="true" className="h-5 w-5" /></span>
              <div>
                <h2 className="text-base font-bold text-[#141414] dark:text-stone-100">Images du produit</h2>
                <p className="mt-1 text-xs leading-5 text-stone-500 dark:text-stone-400">Choisissez une image principale et ajoutez des vues complémentaires.</p>
              </div>
            </div>
            <label className={labelClassName}>Image principale
              <input name="imageUrl" type="file" accept="image/*" required={!product} className={`${fieldClassName} file:mr-3 file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-semibold file:text-[#0D3B31]`} />
              <span className={helperClassName}>{product ? "L’image actuelle est conservée si aucun nouveau fichier n’est choisi." : "Une image principale est requise."}</span>
            </label>
            <label className={`${labelClassName} mt-5`}>Galerie d’images
              <input name="galleryImages" type="file" accept="image/*" multiple className={`${fieldClassName} file:mr-3 file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-semibold file:text-[#0D3B31]`} />
            </label>
            <input type="hidden" name="images" value={JSON.stringify(galleryImages)} />
            <div className="mt-4 flex flex-wrap gap-3">
              {galleryImages.map((image, index) => (
                <div key={`${image}-${index}`} className="relative">
                  <Image src={getOptimizedImageUrl(image, 180)} alt={`${product?.name ?? "Produit"} — image ${index + 2}`} width={88} height={88} sizes="88px" loading="lazy" decoding="async" className="h-[88px] w-[88px] border border-stone-200 object-cover dark:border-stone-700" />
                  <button type="button" onClick={() => setGalleryImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Retirer l’image ${index + 2}`} className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center bg-white text-lg text-red-700 shadow-sm">×</button>
                </div>
              ))}
            </div>
            <p className={helperClassName}>Jusqu’à 10 images supplémentaires, 10 Mo maximum par image.</p>
          </section>
        </div>

        <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
          <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] dark:border-stone-700/80 dark:bg-stone-900">
            <h2 className="text-sm font-bold text-[#141414] dark:text-stone-100">Aperçu du produit</h2>
            <div className="mt-4 flex aspect-[4/3] items-center justify-center overflow-hidden border border-stone-200 bg-stone-50 dark:border-stone-700 dark:bg-neutral-950">
              {product?.imageUrl ? (
                <Image src={getOptimizedImageUrl(product.imageUrl, 560)} alt={product.name} width={560} height={420} sizes="(max-width: 1024px) 100vw, 320px" loading="lazy" decoding="async" className="h-full w-full object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-3 text-stone-400 dark:text-stone-500">
                  <Package aria-hidden="true" className="h-10 w-10" />
                  <span className="text-xs font-medium">L’aperçu apparaîtra après l’ajout</span>
                </div>
              )}
            </div>
            {product && <p className="mt-3 truncate text-sm font-semibold text-[#202522] dark:text-stone-100">{product.name}</p>}
          </section>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] dark:border-stone-700/80 dark:bg-stone-900">
            <input name="isFeatured" type="checkbox" defaultChecked={product?.isFeatured} className="mt-0.5 h-4 w-4 accent-[#0D3B31]" />
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-sm font-bold text-[#202522] dark:text-stone-100"><Star aria-hidden="true" className="h-4 w-4 text-[#0D3B31]" /> Mise en avant</span>
              <span className="mt-1 block text-xs leading-5 text-stone-500 dark:text-stone-400">Afficher ce produit dans la sélection de la page d’accueil.</span>
            </span>
          </label>

          <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] dark:border-stone-700/80 dark:bg-stone-900">
            {error && <p className="mb-4 border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}
            <button type="submit" disabled={pending} className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#0D3B31] px-5 text-sm font-bold text-white transition hover:bg-[#155447] disabled:cursor-not-allowed disabled:opacity-60">
              <Save aria-hidden="true" className="h-4 w-4" />
              {pending ? "Enregistrement…" : product ? "Enregistrer les modifications" : "Créer le produit"}
            </button>
            <Link href="/admin-panel/products" className="mt-3 inline-flex min-h-11 w-full items-center justify-center border border-stone-200 px-5 text-sm font-semibold text-stone-600 transition hover:border-stone-300 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800">
              Annuler
            </Link>
            <p className="mt-3 text-center text-xs text-stone-500 dark:text-stone-400">Les changements sont publiés dans la boutique après l’enregistrement.</p>
          </section>
        </aside>
      </form>
    </main>
  );
}
