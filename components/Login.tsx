"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginOwner } from "@/actions/auth";

export default function Login() {
  const [state, formAction, pending] = useActionState(loginOwner, null);
  return (
    <main dir="ltr" className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-[#F6F6F6] px-4 py-12">
      <section className="w-full max-w-md border border-[#E2E2E2] bg-white p-8 shadow-sm sm:p-10">
        <Link href="/" className="text-xs font-bold uppercase tracking-[.24em] text-[#0D3B31]">GREEN EYE</Link>
        <h1 className="mt-8 text-2xl font-bold text-[#111]">Connexion à l’administration</h1>
        <p className="mt-2 text-sm text-stone-500">Connectez-vous pour gérer les produits et les commandes.</p>
        <form action={formAction} className="mt-8 space-y-5">
          <label className="block text-sm font-semibold text-stone-700">Adresse e-mail
            <input name="email" type="email" autoComplete="username" required className="mt-2 w-full border border-stone-300 px-3 py-3 outline-none focus:border-[#0D3B31]" />
          </label>
          <label className="block text-sm font-semibold text-stone-700">Mot de passe
            <input name="password" type="password" autoComplete="current-password" required className="mt-2 w-full border border-stone-300 px-3 py-3 outline-none focus:border-[#0D3B31]" />
          </label>
          {state?.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
          <button type="submit" disabled={pending} className="w-full bg-[#0D3B31] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#145446] disabled:opacity-60">
            {pending ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </section>
    </main>
  );
}
