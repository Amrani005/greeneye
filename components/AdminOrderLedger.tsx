"use client";

import { deleteOrders } from "@/actions/deleteOrders";
import OrderStatusControl from "@/components/OrderStatusControl";

type OrderRow = {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  totalPrice: number;
  status: string;
  orderItems: string;
  createdAt: Date;
};

type OrderProduct = {
  name: string;
  quantity: number | null;
  size?: string;
  color?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getOrderProducts(orderItems: string): OrderProduct[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(orderItems);
  } catch (error) {
    console.error("Could not parse an order's saved product details.", error);
    return [];
  }

  const entries = Array.isArray(parsed)
    ? parsed
    : isRecord(parsed) && Array.isArray(parsed.items)
      ? parsed.items
      : [parsed];

  return entries.flatMap((entry) => {
    if (!isRecord(entry)) return [];

    const name = [entry.name, entry.productName, entry.product, entry.Product]
      .find((value): value is string => typeof value === "string" && value.trim().length > 0);
    const rawQuantity = entry.quantity;
    const quantity = typeof rawQuantity === "number"
      ? rawQuantity
      : typeof rawQuantity === "string"
        ? Number(rawQuantity)
        : Number.NaN;

    return [{
      name: name?.trim() ?? "Produit sans nom",
      quantity: Number.isSafeInteger(quantity) && quantity > 0 ? quantity : null,
      ...(typeof entry.size === "string" && entry.size ? { size: entry.size } : {}),
      ...(typeof entry.color === "string" && entry.color ? { color: entry.color } : {}),
    }];
  });
}

export default function AdminOrderLedger({ orders, drafts = false }: { orders: OrderRow[]; drafts?: boolean }) {
  if (!orders.length) {
    return <div dir="ltr" className="border border-stone-200 bg-white px-6 py-20 text-center text-sm font-semibold text-stone-500">Aucune commande dans cette liste.</div>;
  }
  return (
    <div dir="ltr" className="overflow-x-auto border border-stone-200 bg-white shadow-sm">
      <table className="w-full min-w-[1100px] text-left text-sm">
        <thead className="bg-stone-50 text-xs text-stone-500"><tr>{["Client", "Téléphone", "Adresse", "Articles commandés", "Total", "Statut", "Date", "Actions"].map((heading) => <th className="px-5 py-4" key={heading}>{heading}</th>)}</tr></thead>
        <tbody className="divide-y divide-stone-100">
          {orders.map((order) => {
            const products = getOrderProducts(order.orderItems);
            return (
              <tr key={order.id}>
                <td className="px-5 py-4 font-bold">{order.customerName}</td>
                <td dir="ltr" className="px-5 py-4 text-left">{order.customerPhone}</td>
                <td className="max-w-64 px-5 py-4">{order.customerAddress}</td>
                <td className="min-w-56 px-5 py-4">
                  {products.length ? (
                    <ul className="space-y-2">
                      {products.map((product, index) => (
                        <li key={`${product.name}-${index}`}>
                          <span className="font-semibold">{product.name}</span>
                          <span className="ml-2 whitespace-nowrap text-stone-500">× {product.quantity ?? "?"}</span>
                          {(product.size || product.color) && (
                            <span className="mt-1 block text-xs text-stone-500">
                              {[product.size, product.color].filter(Boolean).join(" · ")}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : <span className="text-stone-500">Détails des articles indisponibles</span>}
                </td>
                <td className="whitespace-nowrap px-5 py-4 font-bold">{new Intl.NumberFormat("fr-FR").format(order.totalPrice)} DA</td>
                <td className="px-5 py-4">
                  {!drafts && <OrderStatusControl id={order.id} status={order.status} />}
                  {drafts && <span>Brouillon</span>}
                </td>
                <td className="whitespace-nowrap px-5 py-4">{new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(order.createdAt)}</td>
                <td className="px-5 py-4"><form action={deleteOrders}><input type="hidden" name="id" value={order.id} /><button className="font-bold text-red-600">Supprimer</button></form></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
