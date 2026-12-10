import { useMemo } from 'react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ProductGrid } from '@/components/product/ProductGrid';
import { CatalogEmptyState, CatalogErrorState, ProductGridSkeleton } from '@/components/ui/CatalogStates';
import { useCatalogStore } from '@/store/useCatalogStore';

export function BestSellersSection() {
  const products = useCatalogStore((s) => s.products);
  const isLoading = useCatalogStore((s) => s.isLoading);
  const error = useCatalogStore((s) => s.error);
  const fetchCatalog = useCatalogStore((s) => s.fetchCatalog);

  const bestSellers = useMemo(
    () => products.filter((p) => p.isBestSeller).slice(0, 4),
    [products]
  );

  return (
    <section className="pt-8 pb-10 sm:pt-9 sm:pb-11 lg:pt-9 lg:pb-11 bg-ivory">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Most Coveted"
          title="Best Sellers"
          subtitle="Signature Smart Fashion favourites loved for their crisp drape and enduring comfort."
          actionLabel="View All Best Sellers"
          actionTo="/shop?sort=bestseller"
          align="center"
          variant="editorial"
        />

        {isLoading && products.length === 0 ? (
          <ProductGridSkeleton count={4} />
        ) : error && products.length === 0 ? (
          <CatalogErrorState message={error} onRetry={() => void fetchCatalog(true)} />
        ) : bestSellers.length === 0 ? (
          <CatalogEmptyState title="No best sellers yet" description="Explore our full collection in the shop." />
        ) : (
          <ProductGrid products={bestSellers} />
        )}
      </div>
    </section>
  );
}
