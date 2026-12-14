import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteShell } from "@/components/site-shell";
import { ScrollEffects } from "@/components/scroll-effects";
import { StoreProvider } from "@/components/store-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "GREEN EYE — Opticien Lunetier | Bordj Bou Arreridj",
  description: "Montures sélectionnées, verres de précision et service sur mesure chez GREEN EYE, opticien lunetier à Bordj Bou Arreridj.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" dir="ltr" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <StoreProvider>
          <SiteShell footer={<SiteFooter />}>{children}</SiteShell>
          <ScrollEffects />
        </StoreProvider>
      </body>
    </html>
  );
}
