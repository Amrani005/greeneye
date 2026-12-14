"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { requireOwner } from "@/lib/owner-auth";
import { STOREFRONT_PRODUCTS_CACHE_TAG } from "@/lib/cache-tags";

export async function createCategory(formData: FormData) {
  await requireOwner();

  const rawName = formData.get("name");
  if (typeof rawName !== "string") {
    return { success: false, error: "Saisissez un nom de catégorie." };
  }

  const name = rawName.trim();
  if (!name || name.length > 50) {
    return {
      success: false,
      error: "Le nom doit contenir entre 1 et 50 caractères.",
    };
  }

  try {
    await db.category.create({ data: { name } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { success: false, error: "Cette catégorie existe déjà." };
    }
    console.error("Error creating product category:", error);
    return {
      success: false,
      error: "Impossible de créer la catégorie. Réessayez.",
    };
  }

  revalidateTag(STOREFRONT_PRODUCTS_CACHE_TAG, { expire: 0 });
  revalidatePath("/admin-panel/products");
  return { success: true };
}
