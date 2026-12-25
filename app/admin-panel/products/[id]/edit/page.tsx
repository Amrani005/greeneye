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
    <Suspense fallback={
      <main className="mx-auto max-w-[90rem] px-4 py-8 sm:px-8 lg:px-12 lg:py-12" role="status" aria-label="Chargement du produit">
        <div className="mb-8 border-b border-stone-200/80 pb-6 dark:border-stone-700/80">
          <div className="h-4 w-36 animate-pulse bg-stone-200 dark:bg-stone-800" />
          <div className="mt-7 h-9 w-64 max-w-full animate-pulse bg-stone-200 dark:bg-stone-800" />
          <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">Chargement du produit…</p>
        </div>
        <div className="admin-product-form-layout">
          <div className="space-y-6">
            {[0, 1, 2].map((section) => (
              <div key={section} className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-6 dark:border-stone-700/80 dark:bg-stone-900">
                <div className="h-5 w-48 animate-pulse bg-stone-200 dark:bg-stone-800" />
                <div className="h-12 w-full animate-pulse bg-stone-100 dark:bg-neutral-950" />
                <div className="h-12 w-full animate-pulse bg-stone-100 dark:bg-neutral-950" />
              </div>
            ))}
          </div>
          <div className="space-y-5">
            <div className="aspect-[4/3] animate-pulse rounded-2xl border border-stone-200 bg-stone-100 dark:border-stone-700 dark:bg-neutral-950" />
            <div className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-900" />
          </div>
        </div>
      </main>
    }>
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
