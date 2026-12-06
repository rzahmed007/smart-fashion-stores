import { SectionHeader } from '@/components/ui/SectionHeader';
import { CategoryCard } from '@/components/home/CategoryCard';
import { CatalogErrorState, ProductGridSkeleton } from '@/components/ui/CatalogStates';
import { useCatalogStore } from '@/store/useCatalogStore';

export function ShopByCategorySection() {
  const categories = useCatalogStore((s) => s.categories);
  const isLoading = useCatalogStore((s) => s.isLoading);
  const error = useCatalogStore((s) => s.error);
  const fetchCatalog = useCatalogStore((s) => s.fetchCatalog);
  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-ivory">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Curated Silhouettes"
          title="Shop by Category"
          subtitle="Thoughtfully crafted ethnic staples, tailored workwear, and heirloom festive weaves."
          actionLabel="View All Categories"
          actionTo="/shop"
        />

        {isLoading && categories.length === 0 ? (
          <ProductGridSkeleton count={4} />
        ) : error && categories.length === 0 ? (
          <CatalogErrorState message={error} onRetry={() => void fetchCatalog(true)} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
