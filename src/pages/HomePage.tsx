import { ClothingRailHero } from '@/components/home/ClothingRailHero';
import { ShopByCategorySection } from '@/components/home/ShopByCategorySection';
import { NewArrivalsSection } from '@/components/home/NewArrivalsSection';
import { SignatureCollectionSection } from '@/components/home/SignatureCollectionSection';
import { BestSellersSection } from '@/components/home/BestSellersSection';
import { ShopByOccasionSection } from '@/components/home/ShopByOccasionSection';
import { ReadyToWearSection } from '@/components/home/ReadyToWearSection';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { ShoppingBenefitsSection } from '@/components/home/ShoppingBenefitsSection';
import { StoreBenefitsBar } from '@/components/home/StoreBenefitsBar';

export default function HomePage() {
  return (
    <>
      <ClothingRailHero />
      <ShopByCategorySection />
      <NewArrivalsSection />
      <SignatureCollectionSection />
      <BestSellersSection />
      <ShopByOccasionSection />
      <ReadyToWearSection />
      <TestimonialsSection />
      <ShoppingBenefitsSection />
      <StoreBenefitsBar />
      {/* Temporarily hidden until backend WhatsApp subscription API is integrated */}
    </>
  );
}
