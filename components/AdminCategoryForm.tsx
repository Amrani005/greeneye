"use client";

import { useState, type FormEvent } from "react";
import { createCategory } from "@/actions/manageCategories";

export default function AdminCategoryForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setMessage("");
    setIsError(false);

    try {
      const result = await createCategory(new FormData(form));
      if (!result.success) {
        setMessage(result.error ?? "Impossible de créer la catégorie.");
        setIsError(true);
        return;
      }

      form.reset();
      setMessage("La catégorie a été ajoutée.");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Impossible de créer la catégorie.");
      setIsError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mb-8 border border-stone-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-900">
      <h2 className="font-bold">Catégories du magasin</h2>
      <p className="mt-1 text-sm text-stone-500">Ajoutez une catégorie pour la proposer dans la boutique et les fiches produit.</p>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="new-category">Nouvelle catégorie</label>
        <input
          id="new-category"
          name="name"
          required
          maxLength={50}
          placeholder="Nom de la catégorie"
          className="min-w-0 flex-1 border border-stone-300 px-3 py-2 dark:border-stone-600 dark:bg-stone-950"
        />
        <button
          type="submit"
          disabled={pending}
          className="bg-[#0D3B31] px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
        >
          {pending ? "Ajout en cours…" : "Ajouter la catégorie"}
        </button>
      </form>
      {message && <p className={`mt-3 text-sm ${isError ? "text-red-700" : "text-emerald-700"}`} role={isError ? "alert" : "status"}>{message}</p>}
    </section>
  );
}
