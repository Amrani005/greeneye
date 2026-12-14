import type { CartLine } from "@/lib/storefront-types";

const listeners = new Set<() => void>();
const emptyCart: CartLine[] = [];
let cart: CartLine[] = [];
let initialized = false;

function parseCartLine(value: unknown): CartLine | null {
  if (!value || typeof value !== "object") return null;
  const line = value as Partial<CartLine> & { color?: unknown };
  const isValid = typeof line.id === "string"
    && typeof line.name === "string"
    && typeof line.price === "number"
    && Number.isFinite(line.price)
    && typeof line.imageUrl === "string"
    && typeof line.size === "string"
    && line.size.length > 0
    && Number.isInteger(line.quantity)
    && Number(line.quantity) >= 1
    && Number(line.quantity) <= 9;
  if (!isValid) return null;

  if (typeof line.color !== "string") return null;
  return {
    id: line.id!,
    name: line.name!,
    price: line.price!,
    imageUrl: line.imageUrl!,
    size: line.size!,
    quantity: line.quantity!,
    color: line.color,
  };
}

function notify() {
  listeners.forEach((listener) => listener());
}

function loadCart() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem("ge_cart") ?? "[]");
    cart = Array.isArray(saved)
      ? saved.map(parseCartLine).filter((line): line is CartLine => line !== null)
      : [];
  } catch (error) {
    console.error("Could not restore the saved cart.", error);
  }
}

export function getCartSnapshot() {
  loadCart();
  return cart;
}

export function getServerCartSnapshot() {
  return emptyCart;
}

export function subscribeToCart(listener: () => void) {
  listeners.add(listener);
  loadCart();
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function handleStorage(event: StorageEvent) {
  if (event.key !== "ge_cart") return;
  initialized = false;
  loadCart();
  notify();
}

export function updateCart(update: (current: CartLine[]) => CartLine[]) {
  loadCart();
  cart = update(cart);
  try {
    localStorage.setItem("ge_cart", JSON.stringify(cart));
  } catch (error) {
    console.error("Could not save the cart.", error);
  }
  notify();
}
