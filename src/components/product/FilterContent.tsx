import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { catalogService, type AvailabilityFilter } from '@/services/catalogService';
import { PriceRangeSlider } from '@/components/shop/PriceRangeSlider';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { CategorySlug, OccasionType, ProductSize } from '@/types';
import { cn } from '@/utils/cn';

export interface ActiveFiltersState {
  categories: CategorySlug[];
  collections: string[];
  minPrice?: number;
  maxPrice?: number;
  sizes: ProductSize[];
  colors: string[];
  fabrics: string[];
  occasions: OccasionType[];
  availability: AvailabilityFilter;
}

export const PRICE_RANGES = [
  { id: 'under-4000', label: 'Under ₹4,000', min: undefined, max: 3999 },
  { id: '4000-7000', label: '₹4,000 – ₹7,000', min: 4000, max: 7000 },
  { id: 'above-7000', label: 'Above ₹7,000', min: 7001, max: undefined },
] as const;

interface FilterContentProps {
  filters: ActiveFiltersState;
  activeCount: number;
  hideCategoryFilter?: boolean;
  hideCollectionFilter?: boolean;
  onToggleCategory: (slug: CategorySlug) => void;
  onToggleCollection: (slug: string) => void;
  onChangePriceBounds: (minPrice: number | undefined, maxPrice: number | undefined) => void;
  onToggleSize: (size: ProductSize) => void;
  onToggleColor: (colorName: string) => void;
  onToggleFabric: (fabric: string) => void;
  onToggleOccasion: (occasion: OccasionType) => void;
  onChangeAvailability: (availability: AvailabilityFilter) => void;
  onClearAll: () => void;
}

function FilterAccordionGroup({
  title,
  countBadge,
  defaultOpen = true,
  children,
}: {
  title: string;
  countBadge?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    <div className="border-b border-border/80 py-4 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between text-left group"
      >
        <span className="inline-flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-ink group-hover:text-brand-green transition-colors">
          <span>{title}</span>
          {countBadge && countBadge > 0 ? (
            <span className="px-1.5 py-0.5 rounded-full bg-brand-green/10 text-brand-green text-[10px] font-medium leading-none">
              {countBadge}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-ink-secondary transition-transform duration-300 ease-out',
            open && 'rotate-180 text-brand-green'
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reducedMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-3.5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Editorial accordion filter panel backed dynamically by catalogService facets.
 * Never hardcodes counts or invents attributes; automatically hides empty facets.
 */
export function FilterContent({
  filters,
  activeCount,
  hideCategoryFilter = false,
  hideCollectionFilter = false,
  onToggleCategory,
  onToggleCollection,
  onChangePriceBounds,
  onToggleSize,
  onToggleColor,
  onToggleFabric,
  onToggleOccasion,
  onChangeAvailability,
  onClearAll,
}: FilterContentProps) {
  const facets = useMemo(() => catalogService.getFilterFacets(), []);

  const minBound = facets.priceBounds.min;
  const maxBound = facets.priceBounds.max;
  const effectiveMin = filters.minPrice ?? minBound;
  const effectiveMax = filters.maxPrice ?? maxBound;
  const isPriceFiltered =
    typeof filters.minPrice === 'number' || typeof filters.maxPrice === 'number';

  return (
    <div>
      <div className="flex items-center justify-between pb-3.5 border-b border-border">
        <div className="flex items-baseline gap-2">
          <span className="font-serif text-[21px] font-medium text-ink">Refine By</span>
          {activeCount > 0 && (
            <span className="font-sans text-[11px] font-medium text-brand-secondary">
              ({activeCount})
            </span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="font-sans text-xs font-medium text-brand-green hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Category */}
      {!hideCategoryFilter && facets.categories.length > 0 && (
        <FilterAccordionGroup
          title="Category"
          countBadge={filters.categories.length}
        >
          <div className="space-y-2.5">
            {facets.categories.map((cat) => {
              const checked = filters.categories.includes(cat.slug);
              return (
                <label
                  key={cat.slug}
                  className="flex items-center justify-between gap-2 cursor-pointer group"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleCategory(cat.slug)}
                      className="h-4 w-4 rounded border-border accent-brand-green shrink-0"
                    />
                    <span
                      className={cn(
                        'font-sans text-sm truncate transition-colors',
                        checked
                          ? 'font-medium text-brand-green'
                          : 'text-ink group-hover:text-brand-green'
                      )}
                    >
                      {cat.name}
                    </span>
                  </span>
                  {cat.productCount > 0 && (
                    <span className="font-sans text-[11px] text-ink-secondary tabular-nums">
                      {cat.productCount}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </FilterAccordionGroup>
      )}

      {/* Collection */}
      {!hideCollectionFilter && facets.collections.length > 0 && (
        <FilterAccordionGroup
          title="Collection"
          countBadge={filters.collections.length}
          defaultOpen={filters.collections.length > 0}
        >
          <div className="space-y-2.5">
            {facets.collections.map((col) => {
              const checked = filters.collections.includes(col.slug);
              return (
                <label key={col.slug} className="flex items-center gap-2.5 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCollection(col.slug)}
                    className="h-4 w-4 rounded border-border accent-brand-green shrink-0"
                  />
                  <span
                    className={cn(
                      'font-sans text-sm transition-colors',
                      checked
                        ? 'font-medium text-brand-green'
                        : 'text-ink group-hover:text-brand-green'
                    )}
                  >
                    {col.name}
                  </span>
                </label>
              );
            })}
          </div>
        </FilterAccordionGroup>
      )}

      {/* Price Range Dual-Handle Slider */}
      <FilterAccordionGroup title="Price Range" countBadge={isPriceFiltered ? 1 : 0}>
        <PriceRangeSlider
          min={minBound}
          max={maxBound}
          valueMin={effectiveMin}
          valueMax={effectiveMax}
          onChange={(nextMin, nextMax) => {
            onChangePriceBounds(
              nextMin <= minBound ? undefined : nextMin,
              nextMax >= maxBound ? undefined : nextMax
            );
          }}
        />
      </FilterAccordionGroup>

      {/* Size */}
      {facets.sizes.length > 0 && (
        <FilterAccordionGroup title="Size" countBadge={filters.sizes.length}>
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map((size) => {
              const active = filters.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onToggleSize(size)}
                  aria-pressed={active}
                  className={cn(
                    'min-w-[42px] h-9 px-2.5 rounded-[4px] border font-sans text-xs font-medium transition-colors',
                    active
                      ? 'bg-brand-green border-brand-green text-white'
                      : 'bg-white border-border text-ink hover:border-brand-green'
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </FilterAccordionGroup>
      )}

      {/* Color Circular Swatches */}
      {facets.colors.length > 0 && (
        <FilterAccordionGroup title="Color" countBadge={filters.colors.length}>
          <div className="grid grid-cols-2 gap-x-2 gap-y-2.5">
            {facets.colors.map((color) => {
              const active = filters.colors.includes(color.name);
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => onToggleColor(color.name)}
                  aria-pressed={active}
                  title={color.name}
                  className="flex items-center gap-2 text-left group min-w-0"
                >
                  <span
                    className={cn(
                      'relative h-5 w-5 rounded-full border border-black/15 shrink-0 flex items-center justify-center transition-transform',
                      active
                        ? 'ring-2 ring-brand-green ring-offset-2 ring-offset-white scale-105'
                        : 'group-hover:scale-105'
                    )}
                    style={{ backgroundColor: color.hex }}
                  >
                    {active && <Check className="w-3 h-3 text-white drop-shadow" strokeWidth={2.5} />}
                  </span>
                  <span
                    className={cn(
                      'font-sans text-xs truncate',
                      active
                        ? 'font-medium text-brand-green'
                        : 'text-ink group-hover:text-brand-green'
                    )}
                  >
                    {color.name}
                  </span>
                </button>
              );
            })}
          </div>
        </FilterAccordionGroup>
      )}

      {/* Fabric */}
      {facets.fabrics.length > 0 && (
        <FilterAccordionGroup
          title="Fabric"
          countBadge={filters.fabrics.length}
          defaultOpen={filters.fabrics.length > 0}
        >
          <div className="space-y-2">
            {facets.fabrics.map((fabric) => {
              const checked = filters.fabrics.includes(fabric);
              return (
                <label key={fabric} className="flex items-center gap-2.5 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleFabric(fabric)}
                    className="h-4 w-4 rounded border-border accent-brand-green"
                  />
                  <span
                    className={cn(
                      'font-sans text-sm transition-colors',
                      checked
                        ? 'font-medium text-brand-green'
                        : 'text-ink group-hover:text-brand-green'
                    )}
                  >
                    {fabric}
                  </span>
                </label>
              );
            })}
          </div>
        </FilterAccordionGroup>
      )}

      {/* Occasion */}
      {facets.occasions.length > 0 && (
        <FilterAccordionGroup
          title="Occasion"
          countBadge={filters.occasions.length}
          defaultOpen={false}
        >
          <div className="space-y-2">
            {facets.occasions.map((occ) => {
              const checked = filters.occasions.includes(occ);
              return (
                <label key={occ} className="flex items-center gap-2.5 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleOccasion(occ)}
                    className="h-4 w-4 rounded border-border accent-brand-green"
                  />
                  <span
                    className={cn(
                      'font-sans text-sm transition-colors',
                      checked
                        ? 'font-medium text-brand-green'
                        : 'text-ink group-hover:text-brand-green'
                    )}
                  >
                    {occ}
                  </span>
                </label>
              );
            })}
          </div>
        </FilterAccordionGroup>
      )}

      {/* Availability */}
      <FilterAccordionGroup
        title="Availability"
        countBadge={filters.availability !== 'all' ? 1 : 0}
      >
        <div className="space-y-2">
          <label className="flex items-center justify-between gap-2 cursor-pointer">
            <span className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={filters.availability === 'in-stock'}
                onChange={() =>
                  onChangeAvailability(
                    filters.availability === 'in-stock' ? 'all' : 'in-stock'
                  )
                }
                className="h-4 w-4 rounded border-border accent-brand-green"
              />
              <span className="font-sans text-sm text-ink">In Stock</span>
            </span>
            <span className="font-sans text-[11px] text-ink-secondary tabular-nums">
              {facets.availability.inStockCount}
            </span>
          </label>

          {facets.availability.hasOutOfStock && (
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={filters.availability === 'out-of-stock'}
                  onChange={() =>
                    onChangeAvailability(
                      filters.availability === 'out-of-stock' ? 'all' : 'out-of-stock'
                    )
                  }
                  className="h-4 w-4 rounded border-border accent-brand-green"
                />
                <span className="font-sans text-sm text-ink">Out of Stock</span>
              </span>
              <span className="font-sans text-[11px] text-ink-secondary tabular-nums">
                {facets.availability.outOfStockCount}
              </span>
            </label>
          )}
        </div>
      </FilterAccordionGroup>
    </div>
  );
}
