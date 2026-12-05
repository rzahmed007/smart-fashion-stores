import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { catalogService } from '@/services/catalogService';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { FashionCategoryCard } from '@/components/home/FashionCategoryCard';
import { CARD_EDITORIAL_EASE, ScrollRevealGrid } from '@/components/motion/ScrollRevealGrid';
import { useMediaQuery } from '@/hooks/useMediaQuery';

export function ShopByCategorySection() {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const categoryItems = useMemo(
    () =>
      catalogService.getCategories().map((category) => ({
        id: category.id,
        title: category.name,
        count: category.productCount,
        imageUrl: category.image,
        href: `/category/${category.slug}`,
      })),
    []
  );

  return (
    <section aria-label="Shop by Category" className="py-12 sm:py-16 lg:py-20 bg-ivory">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={
            reducedMotion
              ? { duration: 0.01 }
              : { duration: 0.55, ease: CARD_EDITORIAL_EASE }
          }
        >
          <SectionHeader
            eyebrow="Curated Silhouettes"
            title="Shop by Category"
            subtitle="Thoughtfully crafted ethnic staples, tailored workwear, and heirloom festive weaves."
            actionLabel="View All Categories"
            actionTo="/shop"
          />
        </motion.div>

        {/* Symmetrical 3x2 Desktop Grid | 2x3 Tablet Grid | 2-Column Mobile Grid */}
        <ScrollRevealGrid
          preset="category-grid"
          itemCount={categoryItems.length}
          className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5 lg:gap-7"
        >
          {categoryItems.map((item, index) => (
            <FashionCategoryCard
              key={item.id}
              id={item.id}
              title={item.title}
              count={item.count}
              imageUrl={item.imageUrl}
              href={item.href}
              index={index}
            />
          ))}
        </ScrollRevealGrid>
      </div>
    </section>
  );
}
