import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { deleteProducts } from "@/actions/deleteProducts";
import AdminCategoryForm from "@/components/AdminCategoryForm";
import AdminPagination from "@/components/AdminPagination";
import { ADMIN_PAGE_SIZE, parseAdminPage } from "@/lib/admin-pagination";

export default function ProductsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <main id="admin-products" data-url-section dir="ltr" className="mx-auto max-w-[90rem] px-4 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="mb-10 flex flex-col gap-6 border-b border-stone-200/80 dark:border-stone-700/80 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold text-[#0D3B31] ">Gestion de la boutique GREEN EYE</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#141414] dark:text-stone-100 sm:text-4xl">Produits</h1>
          <p className="mt-2.5 text-sm font-medium text-stone-500 dark:text-stone-400">
            Gérez votre catalogue de produits et leurs informations.
          </p>
        </div>
        <Link
          href="/admin-panel/products/add"
          className="inline-flex items-center justify-center gap-2 rounded-full 
          bg-[#0D3B31] dark:bg-neutral-800 px-6 py-3.5 text-xs font-bold text-white
           shadow-sm transition-all duration-200 hover:bg-[#155447] dark:hover:bg-neutral-700 active:scale-95"
        >
          <Plus className="h-4 w-4 text-white " />
          Ajouter un produit
        </Link>
      </div>
      <AdminCategoryForm />
      <Suspense fallback={<p className="py-16 text-sm font-medium text-stone-500 dark:text-stone-400">Chargement des produits…</p>}>
        <ProductsTable searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ProductsTable({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const page = parseAdminPage(pageParam);
  const rows = await db.product.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * ADMIN_PAGE_SIZE,
    take: ADMIN_PAGE_SIZE + 1,
    select: { id: true, name: true, category: true, price: true, createdAt: true },
  });
  const hasMore = rows.length > ADMIN_PAGE_SIZE;
  const products = rows.slice(0, ADMIN_PAGE_SIZE);

  return (
    <>
    <div id="product-list" data-url-section className="overflow-hidden rounded-[24px] border border-stone-200/80 dark:border-stone-700/80 bg-white dark:bg-stone-900 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left">
          <thead>
            <tr>
              <th className="border-b border-stone-200/80 dark:border-stone-700/80 bg-stone-50/70 dark:bg-stone-900/70 px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400">Produit</th>
              <th className="border-b border-stone-200/80 dark:border-stone-700/80 bg-stone-50/70 dark:bg-stone-900/70 px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400">Catégorie</th>
              <th className="border-b border-stone-200/80 dark:border-stone-700/80 bg-stone-50/70 dark:bg-stone-900/70 px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400">Prix</th>
              <th className="border-b border-stone-200/80 dark:border-stone-700/80 bg-stone-50/70 dark:bg-stone-900/70 px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400">Date d’ajout</th>
              <th className="border-b border-stone-200/80 dark:border-stone-700/80 bg-stone-50/70 dark:bg-stone-900/70 px-6 py-4 text-xs font-bold text-stone-500 dark:text-stone-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
            {products.length ? (
              products.map((product) => (
                <tr key={product.id} className="text-sm transition-colors hover:bg-stone-50/60 dark:hover:bg-stone-800/60">
                  <td className="px-6 py-5 font-bold text-[#141414] dark:text-stone-100">{product.name}</td>
                  <td className="px-6 py-5 text-sm font-medium text-stone-500 dark:text-stone-400">{product.category}</td>
                  <td className="px-6 py-5 font-bold text-[#141414] dark:text-stone-100">
                    {new Intl.NumberFormat("fr-FR").format(product.price)} <span className="text-xs font-medium text-stone-500 dark:text-stone-400">DA</span>
                  </td>
                  <td className="px-6 py-5 text-xs font-medium text-stone-500 dark:text-stone-400">
                    {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(product.createdAt)}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <Link
                        href={`/admin-panel/products/${product.id}/edit`}
                        aria-label={`Modifier ${product.name}`}
                        className="text-stone-400 dark:text-stone-400 transition-colors hover:text-[#b48a3e] dark:hover:text-[#d4ad65]"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <form action={deleteProducts}>
                        <input type="hidden" name="id" value={product.id} />
                        <button
                          type="submit"
                          aria-label={`Supprimer ${product.name}`}
                          className="text-stone-400 dark:text-stone-400 transition-colors hover:text-red-600 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-24 text-center">
                  <Package className="mx-auto mb-4 h-8 w-8 text-stone-300 dark:text-stone-500" />
                  <p className="font-bold text-[#141414] dark:text-stone-100">Aucun produit pour le moment</p>
                  <p className="mt-2 text-sm font-medium text-stone-500 dark:text-stone-400">Ajoutez un produit pour commencer.</p>
                  <Link
                    href="/admin-panel/products/add"
                    className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#b48a3e] dark:text-[#d4ad65] transition-colors hover:text-[#141414] dark:hover:text-stone-100"
                  >
                    <ArrowRight className="h-3 w-3 rotate-180" />
                    Ajouter le premier produit
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
    <AdminPagination basePath="/admin-panel/products" page={page} hasMore={hasMore} />
    </>
  );
}
