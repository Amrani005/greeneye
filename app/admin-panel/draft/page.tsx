import { Suspense } from "react";
import { db } from "@/lib/db";
import AdminOrderLedger from "@/components/AdminOrderLedger";
import AdminPagination from "@/components/AdminPagination";
import { draftOrderStatuses } from "@/constants";
import { ADMIN_PAGE_SIZE, parseAdminPage } from "@/lib/admin-pagination";


export default function DraftOrdersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <main id="admin-drafts" data-url-section dir="ltr" className="mx-auto max-w-[90rem] px-4 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="mb-10 border-b border-stone-200/80 dark:border-stone-700/80 pb-8">
        <p className="mb-2 text-xs font-bold text-[#0D3B31] ">Gestion de la boutique GREEN EYE</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#141414] dark:text-stone-100 sm:text-4xl">Commandes en brouillon</h1>
        <p className="mt-2.5 text-sm font-medium text-stone-500 dark:text-stone-400">
          Consultez les commandes inachevées et retrouvez-les dans la liste des commandes actives.
        </p>
      </div>
      <Suspense fallback={<p className="py-16 text-sm font-medium text-stone-500 dark:text-stone-400">Chargement des brouillons…</p>}>
        <DraftOrdersTable searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function DraftOrdersTable({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const page = parseAdminPage(pageParam);
  const rows = await db.order.findMany({
    where: { status: { in: draftOrderStatuses } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * ADMIN_PAGE_SIZE,
    take: ADMIN_PAGE_SIZE + 1,
    select: {
      id: true,
      customerName: true,
      customerPhone: true,
      customerAddress: true,
      totalPrice: true,
      status: true,
      orderItems: true,
      createdAt: true,
    },
  });
  const hasMore = rows.length > ADMIN_PAGE_SIZE;

  return (
    <>
      <AdminOrderLedger orders={rows.slice(0, ADMIN_PAGE_SIZE)} drafts />
      <AdminPagination basePath="/admin-panel/draft" page={page} hasMore={hasMore} />
    </>
  );
}
