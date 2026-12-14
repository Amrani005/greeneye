import Image from "next/image";
import Link from "next/link";
import { ClipboardList, Package, Plus, ShoppingBag } from "lucide-react";
import { db } from "@/lib/db";
import { draftOrderStatuses, orderStatuses } from "@/constants";
import AdminSummaryCard from "@/components/AdminSummaryCard";

export default async function DashboardOverview() {
  const [productCount, orderCounts, recentOrders] = await Promise.all([
    db.product.count({ where: { isArchived: false } }),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
    db.order.findMany({
      where: { status: { notIn: draftOrderStatuses } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
      select: { id: true, customerName: true, status: true, totalPrice: true },
    }),
  ]);
  const totalOrderCount = orderCounts.reduce((total, row) => total + row._count._all, 0);
  const draftOrderCount = orderCounts.reduce(
    (total, row) => total + (draftOrderStatuses.includes(row.status) ? row._count._all : 0),
    0
  );
  const orderCount = totalOrderCount - draftOrderCount;
  return (
    <section dir="ltr">
      <header className="mb-10 flex flex-col gap-6 border-b border-stone-200 pb-8 sm:flex-row sm:items-center sm:justify-between dark:border-stone-700">
        <div className="flex items-center gap-4">
          <Image src="/assets/seed-images/logo.png" alt="GREEN EYE" width={64} height={64} className="h-14 w-14 shrink-0 object-contain" />
          <div>
            <h1 className="text-3xl font-extrabold sm:text-4xl">Tableau de bord</h1>
            <p className="mt-2 text-sm text-stone-500">Vue d’ensemble des produits et des commandes.</p>
          </div>
        </div>
        <Link href="/admin-panel/products/add" className="inline-flex min-h-11 items-center justify-center gap-2 self-start bg-[#0D3B31] px-5 text-sm font-bold text-white transition-colors hover:bg-[#155447] sm:self-auto">
          <Plus aria-hidden="true" className="h-4 w-4" />
          Ajouter un produit
        </Link>
      </header>
      <div className="mb-10 bg-transparent border-none grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminSummaryCard label="Produits actifs" value={productCount} href="/admin-panel/products" icon={<Package className="h-5 w-5" />} />
        <AdminSummaryCard label="Commandes" value={orderCount} href="/admin-panel/orders" icon={<ShoppingBag className="h-5 w-5" />} />
        <AdminSummaryCard label="Commandes en brouillon" value={draftOrderCount} href="/admin-panel/draft" icon={<ClipboardList className="h-5 w-5" />} />
      </div>
      <div className="mb-10">
        <div className="mb-5 flex items-center justify-between"><h2 className="font-bold">Commandes récentes</h2><Link href="/admin-panel/orders" className="text-sm font-bold text-[#0D3B31]">Tout voir</Link></div>
        {recentOrders.length ? <div className="divide-y divide-stone-100 dark:divide-stone-800">{recentOrders.map((order) => <div className="flex flex-wrap items-center justify-between gap-3 py-4" key={order.id}><div><b>{order.customerName}</b><p className="mt-1 text-xs text-stone-500">{orderStatuses[order.status] ?? order.status}</p></div><b>{new Intl.NumberFormat("fr-FR").format(order.totalPrice)} DA</b></div>)}</div> : <p className="py-8 text-center text-sm text-stone-500">Aucune commande récente.</p>}
      </div>
    </section>
  );
}
