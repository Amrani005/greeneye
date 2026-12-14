import { Suspense } from "react";
import { notFound } from "next/navigation";
import AdminProductForm from "@/components/AdminProductForm";
import { db } from "@/lib/db";
import { getStorefrontCategories } from "@/lib/storefront-categories";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-[90rem] px-4 py-16 text-sm font-medium text-stone-500 dark:text-stone-400">Chargement du produit…</p>}>
      <EditProduct params={params} />
    </Suspense>
  );
}

async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
        price: true,
        size: true,
        colors: true,
        imageUrl: true,
        images: true,
        properties: true,
        isFeatured: true,
      },
    }),
    getStorefrontCategories(),
  ]);

  if (!product) notFound();

  return (
    <AdminProductForm
      product={{
        id: product.id,
        name: product.name,
        category: product.category,
        description: product.description,
        price: product.price,
        size: product.size,
        colors: product.colors,
        imageUrl: product.imageUrl,
        images: product.images,
        properties: product.properties,
        isFeatured: product.isFeatured,
      }}
      categories={categories}
    />
  );
}
