"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { STOREFRONT_PRODUCTS_CACHE_TAG } from "@/lib/cache-tags";
import { requireOwner } from "@/lib/owner-auth";
import { isKnownStorefrontCategory } from "@/lib/storefront-categories";
import { parseProductDetailsInput, parseProductOptions, parseProductSizes } from "@/lib/product-options";
import { parseProductGalleryInput, uploadProductImage } from "@/lib/upload-product-image";

export async function createProducts(formData: FormData) {
  await requireOwner();

  const name = formData.get("name");
  const category = formData.get("category");
  const description = formData.get("description");
  const price = Number(formData.get("price"));
  const image = formData.get("imageUrl");
  const size = formData.get("size");
  const colors = formData.get("colors");
  const images = formData.get("images");
  const properties = formData.get("properties");
  const isFeatured = formData.get("isFeatured") === "on";

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof category !== "string" ||
    !category.trim() ||
    !Number.isFinite(price) ||
    price < 0 ||
    !(image instanceof File) ||
    image.size === 0 ||
    !image.type.startsWith("image/") ||
    image.size > 10 * 1024 * 1024 ||
    typeof size !== "string" ||
    typeof colors !== "string" ||
    typeof properties !== "string"
  ) {
    return { success: false, error: "Vérifiez les informations et choisissez au moins une taille numérique disponible." };
  }

  const sizes = parseProductSizes(size);
  const productColors = parseProductOptions(colors);
  const productDetails = parseProductDetailsInput(properties);
  const gallery = parseProductGalleryInput(images, formData.getAll("galleryImages"));
  if (!sizes || sizes.length === 0 || !productColors || !productDetails) {
    return {
      success: false,
      error: "Ajoutez au moins une taille numérique et vérifiez les options et informations du produit.",
    };
  }
  if (!gallery || gallery.existingImages.length > 0) {
    return { success: false, error: "La galerie contient des images invalides. Choisissez des images de 10 Mo maximum." };
  }
  if (gallery.uploads.reduce((total, file) => total + file.size, image.size) > 18 * 1024 * 1024) {
    return { success: false, error: "La taille totale des images ne peut pas dépasser 18 Mo." };
  }

  try {
    if (!(await isKnownStorefrontCategory(category.trim()))) {
      return { success: false, error: "Choisissez une catégorie existante." };
    }

    const [imageUrl, ...galleryUrls] = await Promise.all([
      uploadProductImage(image),
      ...gallery.uploads.map(uploadProductImage),
    ]);

    await db.product.create({
      data: {
        name: name.trim(),
        category: category.trim(),
        price,
        description: typeof description === "string" && description.trim() ? description.trim() : null,
        imageUrl,
        images: JSON.stringify(galleryUrls),
        size: JSON.stringify(sizes),
        colors: JSON.stringify(productColors),
        properties: productDetails,
        isFeatured,
      },
    });

    revalidateTag(STOREFRONT_PRODUCTS_CACHE_TAG, { expire: 0 });
    revalidatePath("/admin-panel");
    revalidatePath("/admin-panel/products");
    return { success: true };
  } catch (error) {
    console.error("Error creating product:", error);
    return { success: false, error: "Le produit n’a pas pu être enregistré. Vérifiez Cloudinary et réessayez." };
  }
}
