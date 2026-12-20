import { HeroSection } from "@/components/home/hero-section";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedSection } from "@/components/home/featured-section";
import { WhyChooseSection } from "@/components/home/why-choose-section";
import { PromoSection } from "@/components/home/promo-section";
import { CtaSection } from "@/components/home/cta-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <FeaturedSection />
      <WhyChooseSection />
      <PromoSection />
      <CtaSection />
    </>
  );
}
