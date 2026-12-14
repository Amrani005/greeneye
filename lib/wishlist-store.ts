"use client";

const listeners = new Set<() => void>();

function readWishlist() {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem("ge_wish") ?? "[]");
    return Array.isArray(saved) ? saved.map(String) : [];
  } catch (error) {
    console.error("Could not restore the saved wishlist.", error);
    return [];
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function isWishlisted(id: string) {
  return readWishlist().includes(id);
}

export function subscribeToWishlist(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", notify);
  };
}

export function toggleWishlist(id: string) {
  const current = readWishlist();
  const isAdded = !current.includes(id);
  const updated = isAdded ? [...current, id] : current.filter((item) => item !== id);
  try {
    localStorage.setItem("ge_wish", JSON.stringify(updated));
  } catch (error) {
    console.error("Could not save the wishlist.", error);
  }
  notify();
  return isAdded;
}
