import { freeShippingFrom, shippingFee, type CartLine } from "@/lib/storefront-types";

export function formatPrice(value: number) {
  return `${value.toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")} DA`;
}

export function lineKey(line: CartLine) {
  return `${line.id}|${line.color}|${line.size}`;
}

export function calculateTotals(lines: CartLine[], delivery = "home") {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const fee = delivery === "home" && subtotal > 0 && subtotal < freeShippingFrom ? shippingFee : 0;
  return {
    subtotal,
    fee,
    total: subtotal + fee,
    quantity: lines.reduce((sum, line) => sum + line.quantity, 0),
  };
}
