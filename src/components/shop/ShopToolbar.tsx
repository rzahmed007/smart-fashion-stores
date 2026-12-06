import { AnimatePresence, motion } from 'framer-motion';
import { Columns3, Grid2X2, LayoutGrid, SlidersHorizontal, X } from 'lucide-react';
import type { SortOption } from '@/services/catalogService';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

export type GridColumnsOption = 2 | 3 | 4;

export interface ActiveFilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

interface ShopToolbarProps {
  visibleCount: number;
  totalCount: number;
  sort: SortOption;
  sortOptions: { value: SortOption; label: string }[];
  gridCols: GridColumnsOption;
  activeChips: ActiveFilterChip[];
  onChangeSort: (value: SortOption) => void;
  onChangeGridCols: (cols: GridColumnsOption) => void;
  onOpenMobileFilters: () => void;
  onClearAll: () => void;
}

/**
 * Refined Shop All collection toolbar displaying live product counts, active filter count,
 * removable filter chips, Sort By selector, responsive Grid Density toggle, and mobile drawer trigger.
 */
export function ShopToolbar({
  visibleCount,
  totalCount,
  sort,
  sortOptions,
  gridCols,
  activeChips,
  onChangeSort,
  onChangeGridCols,
  onOpenMobileFilters,
  onClearAll,
}: ShopToolbarProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const activeFilterCount = activeChips.length;

  return (
    <div className="space-y-3 mb-6">
      {/* Primary Toolbar Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-border">
        {/* LEFT: Count + Active Filter Count + Mobile Filter Button */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={onOpenMobileFilters}
            className="lg:hidden inline-flex h-9 px-3 rounded-[4px] border border-border bg-white items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.1em] text-ink hover:border-brand-green transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-brand-green text-white text-[10px] leading-none">
                {activeFilterCount}
              </span>
            )}
          </button>

          <p className="font-sans text-xs sm:text-sm text-ink-secondary">
            Showing{' '}
            <span className="font-medium text-ink tabular-nums">
              {visibleCount === totalCount ? totalCount : `${visibleCount} of ${totalCount}`}
            </span>{' '}
            {totalCount === 1 ? 'product' : 'products'}
          </p>

          {activeFilterCount > 0 && (
            <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full bg-brand-green/10 text-brand-green font-sans text-[11px] font-medium">
              {activeFilterCount} {activeFilterCount === 1 ? 'filter' : 'filters'} active
            </span>
          )}
        </div>

        {/* RIGHT: Grid Layout Selector + Sort By */}
        <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
          {/* Grid Density Selector (Tablet/Desktop) */}
          <div
            role="group"
            aria-label="Grid layout density"
            className="hidden md:inline-flex items-center rounded-[4px] border border-border bg-white p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeGridCols(2)}
              aria-label="2-column editorial view"
              aria-pressed={gridCols === 2}
              title="2 Columns"
              className={cn(
                'h-8 w-8 rounded-[3px] flex items-center justify-center transition-colors',
                gridCols === 2
                  ? 'bg-brand-green text-white'
                  : 'text-ink-secondary hover:text-brand-green'
              )}
            >
              <Grid2X2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeGridCols(3)}
              aria-label="3-column gallery view"
              aria-pressed={gridCols === 3}
              title="3 Columns"
              className={cn(
                'h-8 w-8 rounded-[3px] flex items-center justify-center transition-colors',
                gridCols === 3
                  ? 'bg-brand-green text-white'
                  : 'text-ink-secondary hover:text-brand-green'
              )}
            >
              <Columns3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeGridCols(4)}
              aria-label="4-column dense view"
              aria-pressed={gridCols === 4}
              title="4 Columns"
              className={cn(
                'hidden xl:flex h-8 w-8 rounded-[3px] items-center justify-center transition-colors',
                gridCols === 4
                  ? 'bg-brand-green text-white'
                  : 'text-ink-secondary hover:text-brand-green'
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Sort By Selector */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="catalog-sort"
              className="hidden sm:inline font-sans text-[11px] uppercase tracking-[0.14em] text-ink-secondary"
            >
              Sort by
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(e) => onChangeSort(e.target.value as SortOption)}
              className="h-9 px-3 rounded-[4px] border border-border bg-white font-sans text-xs sm:text-sm text-ink focus:outline-none focus:border-brand-green cursor-pointer"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Removable Animated Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {activeChips.map((chip) => (
              <motion.button
                key={chip.key}
                type="button"
                layout={!reducedMotion}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, scale: 0.88 }}
                transition={{ duration: reducedMotion ? 0 : 0.18, ease: 'easeOut' }}
                onClick={chip.onRemove}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-white border border-border font-sans text-xs text-ink hover:border-brand-green hover:text-brand-green transition-colors"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3 text-ink-secondary" aria-hidden="true" />
              </motion.button>
            ))}
          </AnimatePresence>

          <button
            type="button"
            onClick={onClearAll}
            className="px-2 py-1 font-sans text-xs font-medium text-brand-green hover:underline"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}
