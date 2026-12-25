import { BrandStory, Categories, FeaturedProducts, Marquee } from "@/components/home-sections";
import { HeroSection } from "@/components/hero-section";
import { ServicesSection } from "@/components/service-sections";
import { getStorefrontProducts } from "@/lib/storefront-products";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featured = await getStorefrontProducts({ limit: 4, featuredOnly: true });
  return (
    <main className="view active">
      <HeroSection />
      <Marquee />
      <BrandStory />
      <FeaturedProducts result={featured} />
      <Categories />
      <ServicesSection />
    </main>
  );
}
