import { useMemo } from 'react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ProductGrid } from '@/components/product/ProductGrid';
import { CatalogEmptyState, CatalogErrorState, ProductGridSkeleton } from '@/components/ui/CatalogStates';
import { useCatalogStore } from '@/store/useCatalogStore';

export function NewArrivalsSection() {
  const products = useCatalogStore((s) => s.products);
  const isLoading = useCatalogStore((s) => s.isLoading);
  const error = useCatalogStore((s) => s.error);
  const fetchCatalog = useCatalogStore((s) => s.fetchCatalog);

  const newArrivals = useMemo(
    () => products.filter((p) => p.isNewArrival).slice(0, 4),
    [products]
  );

  return (
    <section className="pt-8 pb-10 sm:pt-9 sm:pb-11 lg:pt-9 lg:pb-11 bg-ivory">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Just Landed"
          title="New Arrivals"
          subtitle="Freshly tailored silhouettes in handwoven Chanderi, botanical cottons, and festive zari."
          actionLabel="Shop All New Arrivals"
          actionTo="/new-arrivals"
          align="center"
          variant="editorial"
        />

        {isLoading && products.length === 0 ? (
          <ProductGridSkeleton count={4} />
        ) : error && products.length === 0 ? (
          <CatalogErrorState message={error} onRetry={() => void fetchCatalog(true)} />
        ) : newArrivals.length === 0 ? (
          <CatalogEmptyState title="No new arrivals yet" description="Check back soon for fresh additions." />
        ) : (
          <ProductGrid products={newArrivals} />
        )}
      </div>
    </section>
  );
}
