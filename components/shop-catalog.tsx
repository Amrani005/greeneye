"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EmptyProducts } from "@/components/empty-products";
import { ProductCard } from "@/components/product-card";
import type { ProductQueryResult, StorefrontProduct } from "@/lib/storefront-types";

export function ShopCatalog({
  initialCategory = "",
  initialResult,
  categories,
}: {
  initialCategory?: string;
  initialResult: ProductQueryResult;
  categories: string[];
}) {
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("feat");
  const [items, setItems] = useState(initialResult.products);
  const [hasMore, setHasMore] = useState(initialResult.hasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestController = useRef<AbortController | null>(null);

  useEffect(() => () => requestController.current?.abort(), []);

  const filtered = useMemo(() => {
    const matches = items.filter((product) => !category || product.category.toLowerCase() === category.toLowerCase()
      || (category === "sun" && /sun|solair/i.test(product.category))
      || (category === "opt" && /opt|vue|eyeglass|prescription/i.test(product.category)));
    if (sort === "asc") return [...matches].sort((a, b) => a.price - b.price);
    if (sort === "desc") return [...matches].sort((a, b) => b.price - a.price);
    return matches;
  }, [category, items, sort]);

  async function changeCategory(value: string) {
    if (value === category && !error) return;
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setCategory(value);
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ category: value });
      const response = await fetch(`/api/products?${query}`, { signal: controller.signal });
      if (!response.ok) throw new Error("Impossible de charger cette sélection pour le moment.");
      const result: ProductQueryResult = await response.json();
      setItems(result.products);
      setHasMore(result.hasMore);
    } catch (cause) {
      if (!(cause instanceof Error && cause.name === "AbortError")) {
        setError(cause instanceof Error ? cause.message : "Impossible de charger les produits.");
      }
    } finally {
      if (requestController.current === controller) {
        requestController.current = null;
        setLoading(false);
      }
    }
  }

  async function loadMore() {
    if (loading) return;
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ category, offset: String(items.length) });
      const response = await fetch(`/api/products?${query}`, { signal: controller.signal });
      if (!response.ok) throw new Error("Impossible de charger d’autres produits pour le moment.");
      const result: ProductQueryResult = await response.json();
      setItems((current) => [...current, ...result.products]);
      setHasMore(result.hasMore);
    } catch (cause) {
      if (!(cause instanceof Error && cause.name === "AbortError")) {
        setError(cause instanceof Error ? cause.message : "Impossible de charger les produits.");
      }
    } finally {
      if (requestController.current === controller) {
        requestController.current = null;
        setLoading(false);
      }
    }
  }

  return (
    <section className="section shop-section">
      <div className="container">
        <div className="toolbar">
          <div className="chips">
            {[["", "Tout"], ...categories.map((value) => [value, value])].map(([value, label]) => (
              <button className={`chip ${category === value ? "active" : ""}`} onClick={() => void changeCategory(value)} disabled={loading} key={value}>{label}</button>
            ))}
          </div>
          <label className="sort"><span>Trier par</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="feat">Sélection</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option>
            </select>
          </label>
        </div>
        <div className="count-lbl">{filtered.length} modèles</div>
        {filtered.length ? <div className="grid">{filtered.map((product: StorefrontProduct, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : loading ? <p className="product-loading">Chargement de la sélection…</p> : <EmptyProducts />}
        {error && <p className="product-error" role="status">{error}</p>}
        {hasMore && <div className="load-more"><button className="btn btn-line" onClick={() => void loadMore()} disabled={loading}>{loading ? "Chargement…" : "Voir plus de montures"}</button></div>}
      </div>
    </section>
  );
}
