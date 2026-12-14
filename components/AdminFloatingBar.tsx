"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LayoutDashboard, Plus } from "lucide-react";
import { checkIsOwner } from "@/actions/auth";

export default function AdminFloatingBar() {
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    let active = true;
    checkIsOwner()
      .then((authenticated) => {
        if (active) setIsOwner(authenticated);
      })
      .catch((error: unknown) => {
        console.error("Could not verify the owner session for the storefront shortcut.", error);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!isOwner) return null;

  return (
    <aside className="owner-floating-bar" aria-label="Accès propriétaire">
      <span className="owner-floating-status">
        <LayoutDashboard aria-hidden="true" />
        <span>Session propriétaire</span>
      </span>
      <Link href="/admin-panel/products/add" className="owner-floating-action">
        <Plus aria-hidden="true" />
        <span>Ajouter</span>
      </Link>
      <Link href="/admin-panel" className="owner-floating-action owner-floating-primary">
        <span>Administration</span>
        <ArrowUpRight aria-hidden="true" />
      </Link>
    </aside>
  );
}
