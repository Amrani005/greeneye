import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { calculateTotals } from "@/lib/storefront-format";
import { draftOrderStatuses } from "@/constants";
import type { CartLine } from "@/lib/storefront-types";

type OrderRequest = {
  name?: unknown;
  phone?: unknown;
  wilaya?: unknown;
  address?: unknown;
  delivery?: unknown;
  draftId?: unknown;
  items?: unknown;
};

class DraftOrderConversionError extends Error {}

const wilayas = new Set([
  "Bordj Bou Arreridj", "Sétif", "M'Sila", "Alger", "Constantine", "Béjaïa",
  "Batna", "Oran", "Jijel", "Boumerdès", "Tizi Ouzou", "Annaba", "Blida",
  "Biskra", "Skikda", "Mila", "Tlemcen", "Autre",
]);

function isOrderLine(value: unknown): value is Pick<CartLine, "id" | "size" | "color" | "quantity"> {
  if (!value || typeof value !== "object") return false;
  const line = value as { id?: unknown; size?: unknown; color?: unknown; quantity?: unknown };
  return typeof line.id === "string"
    && line.id.length > 0
    && typeof line.size === "string"
    && line.size.length > 0
    && typeof line.color === "string"
    && line.color.length <= 40
    && Number.isInteger(line.quantity)
    && Number(line.quantity) >= 1
    && Number(line.quantity) <= 9;
}

export async function POST(request: Request) {
  let body: OrderRequest;
  try {
    body = await request.json() as OrderRequest;
  } catch {
    return NextResponse.json({ error: "Le format de la demande est invalide." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const wilaya = typeof body.wilaya === "string" ? body.wilaya : "";
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const delivery = body.delivery;
  const phoneIsValid = /^(0|\+213|00213)[5-7]\d{8}$/.test(phone.replace(/[\s.-]/g, ""));

  if (name.length < 3 || !phoneIsValid || !wilayas.has(wilaya)) {
    return NextResponse.json({ error: "Vérifiez votre nom, votre téléphone et votre wilaya." }, { status: 400 });
  }
  if (delivery !== "home" && delivery !== "shop") {
    return NextResponse.json({ error: "Le mode de livraison est invalide." }, { status: 400 });
  }
  if (delivery === "home" && address.length < 4) {
    return NextResponse.json({ error: "Une adresse est nécessaire pour la livraison à domicile." }, { status: 400 });
  }
  const draftId = typeof body.draftId === "string" ? body.draftId.trim() : "";
  if (!draftId) {
    return NextResponse.json({ error: "L’identifiant du brouillon est invalide." }, { status: 400 });
  }
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30 || !body.items.every(isOrderLine)) {
    return NextResponse.json({ error: "Le panier est vide ou contient un article invalide." }, { status: 400 });
  }

  try {
    const requestedItems = body.items;
    const productIds = [...new Set(requestedItems.map((item) => item.id))];
    const products = await db.product.findMany({
      where: { id: { in: productIds }, isArchived: false },
      select: { id: true, name: true, price: true, size: true, colors: true },
    });
    const productById = new Map(products.map((product) => [product.id, product]));
    if (products.length !== productIds.length) {
      return NextResponse.json({ error: "Un ou plusieurs produits ne sont plus disponibles." }, { status: 409 });
    }
    const invalidOptions = requestedItems.some((item) => {
      const product = productById.get(item.id)!;
      let availableSizes: unknown;
      let availableColors: unknown;
      try {
        availableSizes = JSON.parse(product.size || "[]");
        availableColors = JSON.parse(product.colors || "[]");
      } catch (error) {
        console.error("Could not parse a product's configured sizes or colors.", error);
        availableSizes = [];
        availableColors = [];
      }
      return !Array.isArray(availableSizes)
        || !availableSizes.includes(item.size)
        || !Array.isArray(availableColors)
        || (availableColors.length > 0
          ? !availableColors.includes(item.color)
          : item.color !== "");
    });
    if (invalidOptions) {
      return NextResponse.json({ error: "Choisissez une taille et une couleur encore disponibles pour chaque produit." }, { status: 409 });
    }

    const items: CartLine[] = requestedItems.map((item) => {
      const product = productById.get(item.id)!;
      return {
        id: product.id,
        name: product.name,
        price: product.price,
        imageUrl: "",
        size: item.size,
        quantity: item.quantity,
        color: item.color,
      };
    });
    const totals = calculateTotals(items, delivery);
    const orderItems = items.map(({ id, name: productName, size, color, quantity, price }) => ({
      productId: id,
      name: productName,
      size,
      color,
      quantity,
      price,
    }));
    const order = await db.$transaction(async (transaction) => {
      const convertedDraft = await transaction.order.updateMany({
        where: {
          id: draftId,
          customerPhone: phone,
          status: { in: draftOrderStatuses },
        },
        data: {
          customerName: name,
          customerPhone: phone,
          customerAddress: delivery === "home"
            ? `${address} - Wilaya: ${wilaya} (livraison à domicile)`
            : `Retrait en boutique - Wilaya: ${wilaya}`,
          totalPrice: totals.total,
          status: "pending",
          orderItems: JSON.stringify({ wilaya, deliveryType: delivery, items: orderItems }),
          createdAt: new Date(),
        },
      });
      if (convertedDraft.count === 1) return { id: draftId };

      const existingOrder = await transaction.order.findUnique({
        where: { id: draftId },
        select: { status: true, customerPhone: true },
      });
      if (
        existingOrder?.customerPhone === phone &&
        ["pending", "processing", "shipped", "delivered"].includes(existingOrder.status)
      ) {
        return { id: draftId };
      }
      throw new DraftOrderConversionError("The checkout draft could not be converted.");
    });

    revalidatePath("/admin-panel");
    revalidatePath("/admin-panel/orders");
    revalidatePath("/admin-panel/draft");
    return NextResponse.json({
      orderNumber: `GE-${order.id.slice(0, 6).toUpperCase()}`,
      itemCount: totals.quantity,
      total: totals.total,
    }, { status: 201 });
  } catch (error) {
    if (error instanceof DraftOrderConversionError) {
      return NextResponse.json({ error: "Le brouillon a changé ou n’est plus disponible. Rechargez votre panier avant de recommander." }, { status: 409 });
    }
    console.error("Could not save the checkout order to Neon.", error);
    return NextResponse.json({ error: "Le service de commande est temporairement indisponible. Réessayez plus tard." }, { status: 503 });
  }
}
