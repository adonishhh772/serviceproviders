import { HeroSection } from '@/components/public/sections/HeroSection';
import { CategoryGrid } from '@/components/public/sections/CategoryGrid';
import { HowItWorksSection } from '@/components/public/sections/HowItWorks';
import { TrustSection } from '@/components/public/sections/TrustSection';
import { PopularServicesSection } from '@/components/public/sections/PopularServicesSection';
import { FAQSection } from '@/components/public/sections/FAQSection';

export function PublicHomepage() {
  return (
    <>
      <HeroSection />
      <CategoryGrid />
      <HowItWorksSection />
      <TrustSection />
      <PopularServicesSection />
      <FAQSection />
    </>
  );
}
