<<<<<<< HEAD
import { useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCatalogStore } from '@/store/useCatalogStore';
import { catalogService, type SortOption } from '@/services/catalogService';
import { Breadcrumb, type BreadcrumbItem } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { ProductGrid } from '@/components/product/ProductGrid';
=======
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
>>>>>>> origin/Juned
import {
  catalogService,
  type AvailabilityFilter,
  type SortOption,
} from '@/services/catalogService';
import { CATEGORIES, COLLECTIONS } from '@/data/catalog';
import { ProductGrid } from '@/components/product/ProductGrid';
import { FilterContent, type ActiveFiltersState } from '@/components/product/FilterContent';
import { FilterDrawer } from '@/components/product/FilterDrawer';
import { ShopEditorialHero } from '@/components/shop/ShopEditorialHero';
import {
  ShopToolbar,
  type ActiveFilterChip,
  type GridColumnsOption,
} from '@/components/shop/ShopToolbar';
import { ShopCampaignBanner } from '@/components/shop/ShopCampaignBanner';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/utils/format';
import type { CategorySlug, OccasionType, ProductSize } from '@/types';

const SKELETON_GRID_CLASS: Record<GridColumnsOption, string> = {
  2: 'grid-cols-2 md:grid-cols-2 lg:grid-cols-2',
  3: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-3',
  4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
};

export type ShopPageMode = 'shop' | 'category' | 'collection' | 'new-arrivals' | 'search';

interface ShopPageProps {
  mode: ShopPageMode;
}

const PAGE_SIZE = 8;

const VALID_SORT_VALUES = new Set<SortOption>([
  'featured',
  'newest',
  'price-asc',
  'price-desc',
  'rating',
  'bestseller',
]);

function ShopCardSkeleton() {
  return (
    <div className="rounded-[4px] border border-border/60 bg-white overflow-hidden animate-pulse">
      <div className="aspect-[3/4] w-full bg-[#EDEAE0]" />
      <div className="p-3 sm:p-4 space-y-2.5 border-t border-border/40">
        <div className="h-2.5 w-16 rounded bg-[#EDEAE0]" />
        <div className="h-4 w-4/5 rounded bg-[#EDEAE0]" />
        <div className="flex gap-1.5 pt-1">
          <div className="h-4 w-4 rounded-full bg-[#EDEAE0]" />
          <div className="h-4 w-4 rounded-full bg-[#EDEAE0]" />
        </div>
        <div className="h-4 w-24 rounded bg-[#EDEAE0]" />
      </div>
    </div>
  );
}

function toggleItem<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function parseListParam<T extends string>(raw: string | null): T[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean) as T[];
}

function parseNumberParam(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

export default function ShopPage({ mode }: ShopPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
<<<<<<< HEAD
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const storeProducts = useCatalogStore((s) => s.products);
  const isLoading = useCatalogStore((s) => s.isLoading) && storeProducts.length === 0;
  const loadError = useCatalogStore((s) => s.error);
=======
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [gridCols, setGridCols] = useState<GridColumnsOption>(4);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const loadMoreTimerRef = useRef<number | null>(null);

  const facets = useMemo(() => catalogService.getFilterFacets(), []);

  const currentCategory = useMemo(
    () => (mode === 'category' && slug ? CATEGORIES.find((c) => c.slug === slug) : undefined),
    [mode, slug]
  );

  const currentCollection = useMemo(
    () => (mode === 'collection' && slug ? COLLECTIONS.find((c) => c.slug === slug) : undefined),
    [mode, slug]
  );

  const searchQuery = searchParams.get('q') ?? '';
  const rawSort = (searchParams.get('sort') as SortOption | null) ?? null;
  const sort: SortOption =
    rawSort && VALID_SORT_VALUES.has(rawSort)
      ? rawSort
      : mode === 'new-arrivals'
      ? 'newest'
      : 'featured';

  const availabilityParam = searchParams.get('availability');
  const availability: AvailabilityFilter =
    availabilityParam === 'in-stock' || availabilityParam === 'out-of-stock'
      ? availabilityParam
      : 'all';

  const filters: ActiveFiltersState = useMemo(
    () => ({
      categories: parseListParam<CategorySlug>(searchParams.get('category')),
      collections: parseListParam<string>(searchParams.get('collection')),
      minPrice: parseNumberParam(searchParams.get('minPrice')),
      maxPrice: parseNumberParam(searchParams.get('maxPrice')),
      sizes: parseListParam<ProductSize>(searchParams.get('size')),
      colors: parseListParam<string>(searchParams.get('color')),
      fabrics: parseListParam<string>(searchParams.get('fabric')),
      occasions: parseListParam<OccasionType>(searchParams.get('occasion')),
      availability,
    }),
    [searchParams, availability]
  );

  // Reset pagination when filters, route, or search changes
  const filterSignature = `${mode}:${slug ?? ''}:${searchParams.toString()}`;
  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
    setIsLoadingMore(false);
    if (loadMoreTimerRef.current) {
      window.clearTimeout(loadMoreTimerRef.current);
      loadMoreTimerRef.current = null;
    }
  }, [filterSignature]);

  useEffect(() => {
    return () => {
      if (loadMoreTimerRef.current) {
        window.clearTimeout(loadMoreTimerRef.current);
      }
    };
  }, []);
>>>>>>> origin/Juned

  const updateParams = (updater: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams);
    updater(next);
    setSearchParams(next, { replace: true });
  };

  const setListParam = (key: string, values: string[]) => {
    updateParams((next) => {
      if (values.length === 0) next.delete(key);
      else next.set(key, values.join(','));
    });
  };

  const setPriceBounds = (minPrice: number | undefined, maxPrice: number | undefined) => {
    updateParams((next) => {
      if (minPrice === undefined || minPrice <= facets.priceBounds.min) {
        next.delete('minPrice');
      } else {
        next.set('minPrice', String(minPrice));
      }

      if (maxPrice === undefined || maxPrice >= facets.priceBounds.max) {
        next.delete('maxPrice');
      } else {
        next.set('maxPrice', String(maxPrice));
      }
    });
  };

  const setAvailabilityParam = (value: AvailabilityFilter) => {
    updateParams((next) => {
      if (value === 'all') next.delete('availability');
      else next.set('availability', value);
    });
  };

  const clearAllFilters = () => {
    setLoadError(null);
    updateParams((next) => {
      next.delete('category');
      next.delete('collection');
      next.delete('minPrice');
      next.delete('maxPrice');
      next.delete('size');
      next.delete('color');
      next.delete('fabric');
      next.delete('occasion');
      next.delete('availability');
      next.delete('q');
    });
  };

  // Dynamic Sort Options derived strictly from actual catalog capabilities
  const sortOptions = useMemo(() => {
    const options: { value: SortOption; label: string }[] = [
      { value: 'featured', label: 'Featured' },
      { value: 'newest', label: 'Newest' },
      { value: 'price-asc', label: 'Price: Low to High' },
      { value: 'price-desc', label: 'Price: High to Low' },
    ];
    if (facets.hasBestSellers) {
      options.splice(1, 0, { value: 'bestseller', label: 'Popularity' });
    }
    if (facets.hasRatings) {
      options.push({ value: 'rating', label: 'Highest Rated' });
    }
    return options;
  }, [facets.hasBestSellers, facets.hasRatings]);

  const effectiveCategories = useMemo(
    () => (mode === 'category' && slug ? [slug as CategorySlug] : filters.categories),
    [mode, slug, filters.categories]
  );

  const effectiveCollections = useMemo(
    () => (mode === 'collection' && slug ? [slug] : filters.collections),
    [mode, slug, filters.collections]
  );

  const filterResult = useMemo(() => {
    try {
      const items = catalogService.filterProducts({
        categories: effectiveCategories,
        collections: effectiveCollections,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        sizes: filters.sizes,
        colors: filters.colors,
        fabrics: filters.fabrics,
        occasions: filters.occasions,
        availability: filters.availability,
        query: searchQuery,
        newArrivalsOnly: mode === 'new-arrivals',
        sort,
      });
      return { items, error: null as string | null };
    } catch {
      return {
        items: [],
        error: 'Unable to load curated pieces right now. Please try again.',
      };
    }
  }, [effectiveCategories, effectiveCollections, filters, searchQuery, mode, sort]);

  useEffect(() => {
    setLoadError(filterResult.error);
  }, [filterResult.error]);

  const filteredProducts = filterResult.items;
  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleLimit),
    [filteredProducts, visibleLimit]
  );
  const remainingCount = Math.max(0, filteredProducts.length - displayedProducts.length);
  const hasMore = remainingCount > 0;

  // Build removable chips for active filters
  const activeChips: ActiveFilterChip[] = useMemo(() => {
    const chips: ActiveFilterChip[] = [];

    if (searchQuery.trim()) {
      chips.push({
        key: `q-${searchQuery}`,
        label: `Search: "${searchQuery.trim()}"`,
        onRemove: () => updateParams((next) => next.delete('q')),
      });
    }

    if (mode !== 'category') {
      filters.categories.forEach((catSlug) => {
        const match = CATEGORIES.find((c) => c.slug === catSlug);
        chips.push({
          key: `cat-${catSlug}`,
          label: match?.name ?? catSlug,
          onRemove: () =>
            setListParam(
              'category',
              filters.categories.filter((c) => c !== catSlug)
            ),
        });
      });
    }

    if (mode !== 'collection') {
      filters.collections.forEach((colSlug) => {
        const match = COLLECTIONS.find((c) => c.slug === colSlug);
        chips.push({
          key: `col-${colSlug}`,
          label: match?.name ?? colSlug,
          onRemove: () =>
            setListParam(
              'collection',
              filters.collections.filter((c) => c !== colSlug)
            ),
        });
      });
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const from = formatPrice(filters.minPrice ?? facets.priceBounds.min);
      const to = formatPrice(filters.maxPrice ?? facets.priceBounds.max);
      chips.push({
        key: 'price-range',
        label: `${from} – ${to}`,
        onRemove: () => setPriceBounds(undefined, undefined),
      });
    }

    filters.sizes.forEach((size) => {
      chips.push({
        key: `size-${size}`,
        label: `Size ${size}`,
        onRemove: () =>
          setListParam(
            'size',
            filters.sizes.filter((s) => s !== size)
          ),
      });
    });

    filters.colors.forEach((color) => {
      chips.push({
        key: `color-${color}`,
        label: color,
        onRemove: () =>
          setListParam(
            'color',
            filters.colors.filter((c) => c !== color)
          ),
      });
    });

    filters.fabrics.forEach((fabric) => {
      chips.push({
        key: `fabric-${fabric}`,
        label: fabric,
        onRemove: () =>
          setListParam(
            'fabric',
            filters.fabrics.filter((f) => f !== fabric)
          ),
      });
    });

    filters.occasions.forEach((occ) => {
      chips.push({
        key: `occ-${occ}`,
        label: occ,
        onRemove: () =>
          setListParam(
            'occasion',
            filters.occasions.filter((o) => o !== occ)
          ),
      });
    });

    if (filters.availability !== 'all') {
      chips.push({
        key: `avail-${filters.availability}`,
        label: filters.availability === 'in-stock' ? 'In Stock Only' : 'Out of Stock',
        onRemove: () => setAvailabilityParam('all'),
      });
    }

    return chips;
  }, [filters, searchQuery, mode, facets.priceBounds.min, facets.priceBounds.max]);

  // Page header & editorial copy per route mode
  let eyebrow = 'The Complete Collection';
  let pageTitle = 'All Ethnic Wear';
  let pageDescription =
    'Explore handcrafted salwar suits, artisanal cotton kurtis, ready-to-wear ensembles, and festive weaves, thoughtfully curated for the modern Indian woman.';
  let editorialImage: string | undefined = '/images/signature-editorial.jpg';
  let editorialAlt = 'Smart Fashion Stores Heritage Editorial';
  let breadcrumbItems: { label: string; to?: string }[] = [{ label: 'Shop All' }];

  if (mode === 'category' && currentCategory) {
    eyebrow = 'Curated Category';
    pageTitle = currentCategory.name;
    pageDescription = currentCategory.description;
    editorialImage = currentCategory.image;
    editorialAlt = currentCategory.name;
    breadcrumbItems = [{ label: 'Shop All', to: '/shop' }, { label: currentCategory.name }];
  } else if (mode === 'collection' && currentCollection) {
    eyebrow = 'Featured Capsule';
    pageTitle = currentCollection.name;
    pageDescription = currentCollection.description;
    editorialImage = currentCollection.image;
    editorialAlt = currentCollection.name;
    breadcrumbItems = [{ label: 'Shop All', to: '/shop' }, { label: currentCollection.name }];
  } else if (mode === 'new-arrivals') {
    eyebrow = 'Fresh Off The Loom';
    pageTitle = 'New Arrivals';
    pageDescription =
      'Latest additions to our heirloom Chanderi, breathable cotton kurtis, and effortless ready-to-wear silhouettes.';
    editorialImage = '/images/hero-1.jpg';
    editorialAlt = 'New Arrivals Editorial';
    breadcrumbItems = [{ label: 'Shop All', to: '/shop' }, { label: 'New Arrivals' }];
  } else if (mode === 'search') {
    eyebrow = 'Catalog Search';
    pageTitle = searchQuery ? `Results for “${searchQuery}”` : 'Search Collection';
    pageDescription =
      'Refine your search by silhouette, fabric, colour, or price to discover pieces tailored to the occasion.';
    editorialImage = undefined;
    breadcrumbItems = [{ label: 'Search' }];
  }

  // Split displayed products cleanly after the first full row when showing mid-catalog campaign banner
  const firstRowSize = gridCols === 3 ? 3 : 4;
  const shouldShowBanner = mode === 'shop' && displayedProducts.length > firstRowSize;
  const firstGroup = shouldShowBanner
    ? displayedProducts.slice(0, firstRowSize)
    : displayedProducts;
  const restGroup = shouldShowBanner ? displayedProducts.slice(firstRowSize) : [];

  const handleLoadMore = () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    loadMoreTimerRef.current = window.setTimeout(() => {
      setVisibleLimit((prev) => prev + PAGE_SIZE);
      setIsLoadingMore(false);
    }, 260);
  };

  const sharedFilterProps = {
    filters,
    activeCount: activeChips.length,
    hideCategoryFilter: mode === 'category',
    hideCollectionFilter: mode === 'collection',
    onToggleCategory: (c: CategorySlug) =>
      setListParam('category', toggleItem(filters.categories, c)),
    onToggleCollection: (col: string) =>
      setListParam('collection', toggleItem(filters.collections, col)),
    onChangePriceBounds: setPriceBounds,
    onToggleSize: (s: ProductSize) => setListParam('size', toggleItem(filters.sizes, s)),
    onToggleColor: (col: string) => setListParam('color', toggleItem(filters.colors, col)),
    onToggleFabric: (fab: string) => setListParam('fabric', toggleItem(filters.fabrics, fab)),
    onToggleOccasion: (occ: OccasionType) =>
      setListParam('occasion', toggleItem(filters.occasions, occ)),
    onChangeAvailability: setAvailabilityParam,
    onClearAll: clearAllFilters,
  };

  return (
    <section className="bg-ivory min-h-screen">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-6 sm:py-10">
        {/* 1. Compact Luxury Editorial Hero */}
          <ShopEditorialHero
            breadcrumbItems={breadcrumbItems}
            eyebrow={eyebrow}
            title={pageTitle}
            description={pageDescription}
            editorialImage={editorialImage}
            editorialAlt={editorialAlt}
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              updateParams((next) => {
                if (!val.trim()) next.delete('q');
                else next.set('q', val);
              });
            }}
          />

          {/* 2. Filter Sidebar + Catalog Layout */}
          <div className="mt-7 lg:grid lg:grid-cols-12 lg:gap-8 xl:gap-10">
            {/* Desktop Sticky Accordion Filter Sidebar */}
            <aside
              aria-label="Catalog Filters"
              className="hidden lg:block lg:col-span-3"
            >
              <div className="sticky top-28 rounded-[4px] border border-border bg-white p-5">
                <FilterContent {...sharedFilterProps} />
              </div>
            </aside>

            {/* Right Product Catalog Area */}
            <div className="lg:col-span-9 min-w-0" data-testid="catalog-results">
              <ShopToolbar
                visibleCount={displayedProducts.length}
                totalCount={filteredProducts.length}
                sort={sort}
                sortOptions={sortOptions}
                gridCols={gridCols}
                activeChips={activeChips}
                onChangeSort={(val) =>
                  updateParams((next) => {
                    if (val === 'featured' && mode !== 'new-arrivals') next.delete('sort');
                    else next.set('sort', val);
                  })
                }
                onChangeGridCols={setGridCols}
                onOpenMobileFilters={() => setMobileFiltersOpen(true)}
                onClearAll={clearAllFilters}
              />

              {/* Error State */}
              {loadError ? (
                <div className="rounded-[4px] border border-border bg-white py-14 px-6 text-center max-w-xl mx-auto">
                  <h3 className="font-serif text-2xl text-ink">
                    Unable to load pieces
                  </h3>
                  <p className="mt-2 font-sans text-sm text-ink-secondary">
                    {loadError}
                  </p>
                  <Button
                    variant="outline"
                    size="md"
                    className="mt-6"
                    onClick={clearAllFilters}
                  >
                    Try Again
                  </Button>
                </div>
              ) : filteredProducts.length === 0 ? (
                /* Empty State (exact boutique copy) */
                <div className="rounded-[4px] border border-border bg-white py-16 px-6 text-center">
                  <p className="typo-label text-[10px] tracking-[0.18em] text-brand-secondary">
                    Smart Fashion Stores
                  </p>
                  <h3 className="mt-2 font-serif text-3xl text-ink">
                    No pieces found
                  </h3>
                  <p className="mt-2 font-sans text-sm text-ink-secondary max-w-md mx-auto">
                    Try adjusting your filters to discover more styles from our collection.
                  </p>
                  <Button
                    variant="outline"
                    size="md"
                    className="mt-6"
                    onClick={clearAllFilters}
                  >
                    Clear All Filters
                  </Button>
                </div>
              ) : (
                <>
                  {/* First Grid Group */}
                  <ProductGrid products={firstGroup} gridCols={gridCols} />

                  {/* Mid-Catalog Editorial Campaign Feature */}
                  {shouldShowBanner && <ShopCampaignBanner />}

                  {/* Remaining Grid Group */}
                  {restGroup.length > 0 && (
                    <ProductGrid products={restGroup} gridCols={gridCols} />
                  )}

                  {/* Inline Bottom Skeletons While Loading Next Page */}
                  {isLoadingMore && (
                    <div
                      aria-label="Loading more pieces"
                      className={`mt-6 grid gap-3 sm:gap-5 lg:gap-6 ${SKELETON_GRID_CLASS[gridCols]}`}
                    >
                      {Array.from({ length: Math.min(4, remainingCount) }).map((_, idx) => (
                        <ShopCardSkeleton key={`more-skeleton-${idx}`} />
                      ))}
                    </div>
                  )}

                  {/* Load More / End-of-Catalog Footer */}
                  <div className="mt-10 pt-6 border-t border-border/70 flex flex-col items-center gap-3 text-center">
                    <p className="font-sans text-xs text-ink-secondary">
                      Showing{' '}
                      <span className="font-semibold text-ink">
                        {displayedProducts.length}
                      </span>{' '}
                      of{' '}
                      <span className="font-semibold text-ink">
                        {filteredProducts.length}
                      </span>{' '}
                      {filteredProducts.length === 1 ? 'piece' : 'pieces'}
                    </p>

                    {hasMore ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        disabled={isLoadingMore}
                        onClick={handleLoadMore}
                        className="min-w-[230px]"
                      >
                        {isLoadingMore
                          ? 'Loading Pieces…'
                          : `Load More Pieces (${remainingCount} remaining)`}
                      </Button>
                    ) : (
                      <p className="typo-label text-[10px] tracking-[0.16em] text-brand-secondary">
                        You have explored all {filteredProducts.length} curated pieces
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
      </div>

      {/* Mobile / Tablet Slide-In Filter Drawer */}
      <FilterDrawer
        open={mobileFiltersOpen}
        onOpenChange={setMobileFiltersOpen}
        totalResults={filteredProducts.length}
        {...sharedFilterProps}
      />
    </section>
  );
}
