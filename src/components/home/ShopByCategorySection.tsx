import { useMemo } from 'react';
import { catalogService } from '@/services/catalogService';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { FashionCategoryCard } from '@/components/home/FashionCategoryCard';

export function ShopByCategorySection() {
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
        <SectionHeader
          eyebrow="Curated Silhouettes"
          title="Shop by Category"
          subtitle="Thoughtfully crafted ethnic staples, tailored workwear, and heirloom festive weaves."
          actionLabel="View All Categories"
          actionTo="/shop"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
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
        </div>
      </div>
    </section>
  );
}
