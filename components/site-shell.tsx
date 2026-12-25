"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import AdminFloatingBar from "@/components/AdminFloatingBar";
import SitePreloader from "@/components/site-preloader";

export function SiteShell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin-panel") || pathname === "/login";
  return (
    <>
      {!isAdmin && <SiteHeader />}
      {!isAdmin && <SitePreloader />}
      {children}
      {!isAdmin && footer}
      {!isAdmin && <AdminFloatingBar />}
    </>
  );
}
