'use server'

import { db } from "@/lib/db";
import { draftOrderStatuses } from "@/constants";

type OrderDetailsItem = {
  productId?: string;
  id?: string;
  name?: string;
  quantity?: number;
  price?: number;
  size?: string;
  color?: string;
  sizes?: string[];
};

type OrderDetailsInput = {
  cartItems?: unknown;
  productId?: string;
  productName?: string;
  quantity?: number;
  price?: number;
  size?: string;
  color?: string;
  wilaya?: string;
  deliveryType?: string;
};

type CheckoutOrderData = OrderDetailsInput & {
  draftId?: string | null;
  name: string;
  phone: string;
  address: string;
  total: number;
};

function serializeOrderDetails(data: OrderDetailsInput, requireSize = false) {
  const cartItems = Array.isArray(data.cartItems)
    ? data.cartItems.filter(
        (item): item is OrderDetailsItem =>
          item !== null && typeof item === "object" && !Array.isArray(item)
      )
    : [];
  const sourceItems: OrderDetailsItem[] = cartItems.length > 0
    ? cartItems
    : [{
        productId: data.productId,
        name: data.productName,
        quantity: data.quantity,
        price: data.price,
        size: data.size,
        color: data.color,
      }];
  const items = sourceItems.map((item) => ({
    productId: item.productId || item.id,
    name: item.name || data.productName,
    quantity: Math.max(1, Number(item.quantity) || 1),
    price: Number(item.price) || 0,
    size: item.size?.trim() ?? "",
    color: item.color?.trim() ?? "",
    sizes: item.sizes?.filter((size) => typeof size === "string") ?? [],
  }));
  if (requireSize && items.some((item) => !item.size)) {
    throw new Error("Chaque produit doit avoir une taille sélectionnée.");
  }
  const firstItem = items[0];

  return JSON.stringify({
    ...firstItem,
    wilaya: data.wilaya,
    wilya: data.wilaya,
    deliveryType: data.deliveryType,
    items,
  });
}

export async function saveDraftOrder(data: CheckoutOrderData) {
  const phone = data.phone.trim();
  if (!/^(0|\+213|00213)[5-7]\d{8}$/.test(phone.replace(/[\s.-]/g, ""))) {
    throw new Error("Un numéro de téléphone algérien valide est requis pour enregistrer le brouillon.");
  }
  if (!Array.isArray(data.cartItems) || data.cartItems.length === 0 || !Number.isFinite(data.total) || data.total < 0) {
    throw new Error("Le brouillon nécessite des articles et un total valide.");
  }

  const orderItems = serializeOrderDetails(data);
  const fullAddress = `${data.address.trim() || "À compléter"} - Wilaya : ${data.wilaya?.trim() || "À compléter"} (${data.deliveryType || "à préciser"})`;
  const customerName = data.name.trim() || "À compléter";
  const draftData = {
    customerName,
    customerPhone: phone,
    customerAddress: fullAddress,
    totalPrice: data.total,
    orderItems,
  };
  if (data.draftId) {
    const updatedDraft = await db.order.updateMany({
      where: { id: data.draftId, status: { in: draftOrderStatuses } },
      data: { ...draftData, status: "draft" },
    });
    if (updatedDraft.count === 1) return { draftId: data.draftId };

    const newDraft = await db.order.create({
      data: { id: data.draftId, ...draftData, status: "draft" },
      select: { id: true },
    });
    return { draftId: newDraft.id };
  }

  const newDraft = await db.order.create({
    data: { ...draftData, status: "draft" },
    select: { id: true },
  });
  return { draftId: newDraft.id };
}
