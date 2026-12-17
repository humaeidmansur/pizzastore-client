import { HeroSection } from "@/components/home/hero-section";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedSection } from "@/components/home/featured-section";
import { WhyChooseSection } from "@/components/home/why-choose-section";
import { PromoSection } from "@/components/home/promo-section";
import { CtaSection } from "@/components/home/cta-section";
import type { MenuItem } from "@/lib/types";

async function getFeaturedItems(): Promise<MenuItem[]> {
  const base = process.env.API_URL_INTERNAL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  try {
    const res = await fetch(`${base}/api/menu/featured`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return data.items || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featured = await getFeaturedItems();
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <FeaturedSection items={featured} />
      <WhyChooseSection />
      <PromoSection />
      <CtaSection />
    </>
  );
}
