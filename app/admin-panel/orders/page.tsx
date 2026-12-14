import { Suspense } from "react";
import { db } from "@/lib/db";
import AdminOrderLedger from "@/components/AdminOrderLedger";
import AdminPagination from "@/components/AdminPagination";
import { draftOrderStatuses } from "@/constants";
import { ADMIN_PAGE_SIZE, parseAdminPage } from "@/lib/admin-pagination";


export default function OrdersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <main id="admin-orders" data-url-section dir="ltr" className="mx-auto max-w-[90rem] px-4 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="mb-10 border-b border-stone-200/80 dark:border-stone-700/80 pb-8">
        <p className="mb-2 text-xs font-bold text-[#0D3B31] ">Gestion de la boutique GREEN EYE</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#141414] dark:text-stone-100 sm:text-4xl">Commandes</h1>
        <p className="mt-2.5 text-sm font-medium text-stone-500 dark:text-stone-400">
          Consultez les informations des clients et mettez à jour le statut des commandes.
        </p>
      </div>
      <Suspense fallback={<p className="py-16 text-sm font-medium text-stone-500 dark:text-stone-400">Chargement des commandes…</p>}>
        <OrdersTable searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function OrdersTable({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const page = parseAdminPage(pageParam);
  const rows = await db.order.findMany({
    where: { status: { notIn: draftOrderStatuses } },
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
      <AdminOrderLedger orders={rows.slice(0, ADMIN_PAGE_SIZE)} />
      <AdminPagination basePath="/admin-panel/orders" page={page} hasMore={hasMore} />
    </>
  );
}
