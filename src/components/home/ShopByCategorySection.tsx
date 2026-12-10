import { MoveHorizontal } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CategoryCard } from '@/components/home/CategoryCard';
import { CatalogErrorState } from '@/components/ui/CatalogStates';
import { useCatalogStore } from '@/store/useCatalogStore';
import { cn } from '@/utils/cn';

function getEditorialGridCols(count: number): string {
  if (count <= 1) return 'sm:grid-cols-1 max-w-md';
  if (count === 2) return 'sm:grid-cols-2';
  if (count === 4) return 'sm:grid-cols-2 lg:grid-cols-4';
  return 'sm:grid-cols-2 md:grid-cols-3';
}

export function ShopByCategorySection() {
  const categories = useCatalogStore((s) => s.categories);
  const isLoading = useCatalogStore((s) => s.isLoading);
  const error = useCatalogStore((s) => s.error);
  const fetchCatalog = useCatalogStore((s) => s.fetchCatalog);

  const gridColsClass = getEditorialGridCols(categories.length);

  return (
    <section
      aria-label="Discover Your Style Categories"
      className="pt-8 pb-10 sm:pt-9 sm:pb-11 lg:pt-9 lg:pb-11 bg-ivory"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Curated Silhouettes"
          title="Discover Your Style"
          subtitle="Thoughtfully crafted ethnic staples, tailored workwear, and heirloom festive weaves."
          actionLabel="View All Categories"
          actionTo="/shop"
          align="center"
          variant="editorial"
        />

        {isLoading && categories.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
            {[0, 1, 2].map((skeletonIdx) => (
              <div
                key={skeletonIdx}
                className="aspect-[3/4] w-full rounded-[6px] border border-border bg-[#EFECE0] animate-pulse"
              />
            ))}
          </div>
        ) : error && categories.length === 0 ? (
          <CatalogErrorState message={error} onRetry={() => void fetchCatalog(true)} />
        ) : categories.length === 0 ? null : (
          <>
            {/* Mobile Horizontal Touch-Swipe Editorial Carousel */}
            <div className="sm:hidden">
              <div className="mb-2.5 flex items-center gap-1.5 text-[10.5px] typo-label tracking-[0.14em] text-ink-secondary/90">
                <MoveHorizontal className="w-3.5 h-3.5 text-brand-secondary" aria-hidden="true" />
                <span>Swipe to explore categories</span>
              </div>
              <div
                role="region"
                aria-label="Shop by category showcase"
                className="flex gap-4 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden touch-pan-x"
              >
                {categories.map((category, idx) => (
                  <div
                    key={category.id}
                    className="w-[79vw] max-w-[330px] shrink-0 snap-center"
                  >
                    <CategoryCard category={category} index={idx} />
                  </div>
                ))}
              </div>
            </div>

            {/* Desktop & Tablet Full-Width Three-Column Editorial Grid */}
            <div
              className={cn(
                'hidden sm:grid gap-5 md:gap-6 lg:gap-7',
                gridColsClass
              )}
            >
              {categories.map((category, idx) => (
                <CategoryCard key={category.id} category={category} index={idx} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
