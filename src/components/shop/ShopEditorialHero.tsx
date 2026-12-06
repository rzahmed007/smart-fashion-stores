import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { Breadcrumb, type BreadcrumbItem } from '@/components/ui/Breadcrumb';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ShopEditorialHeroProps {
  breadcrumbItems: BreadcrumbItem[];
  eyebrow: string;
  title: string;
  description: string;
  editorialImage?: string;
  editorialAlt?: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

/**
 * Compact luxury editorial collection introduction banner for Shop All and category routes.
 * Keeps vertical height restrained so product grids begin immediately below the introduction.
 */
export function ShopEditorialHero({
  breadcrumbItems,
  eyebrow,
  title,
  description,
  editorialImage,
  editorialAlt,
  searchQuery,
  onSearchChange,
}: ShopEditorialHeroProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    <div className="border-b border-border pb-6 sm:pb-8">
      {/* Subtle Breadcrumb */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.35, ease: HERO_EASE }}
      >
        <Breadcrumb items={breadcrumbItems} />
      </motion.div>

      <div className="mt-2 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
        {/* Left Editorial Title + Search */}
        <div className={editorialImage ? 'lg:col-span-8 space-y-3' : 'lg:col-span-12 space-y-3'}>
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.4, delay: reducedMotion ? 0 : 0.05, ease: HERO_EASE }}
            className="typo-label text-[11px] sm:text-xs tracking-[0.2em] text-brand-secondary"
          >
            {eyebrow}
          </motion.p>

          <h1 className="typo-heading text-[32px] sm:text-[42px] lg:text-[48px] text-ink overflow-hidden">
            <motion.span
              className="block"
              initial={reducedMotion ? false : { y: '100%', opacity: 0.1 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.55, delay: reducedMotion ? 0 : 0.08, ease: HERO_EASE }}
            >
              {title}
            </motion.span>
          </h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.48, delay: reducedMotion ? 0 : 0.16, ease: HERO_EASE }}
            className="typo-body text-sm sm:text-[15px] text-ink-secondary max-w-2xl leading-relaxed"
          >
            {description}
          </motion.p>

          {/* Compact Search Input */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.44, delay: reducedMotion ? 0 : 0.22, ease: HERO_EASE }}
            className="pt-1.5 max-w-sm"
          >
            <label htmlFor="listing-search" className="sr-only">
              Search within collection
            </label>
            <div className="flex items-center h-10 px-3 bg-white border border-border rounded-[4px] focus-within:border-brand-green transition-colors">
              <Search className="w-4 h-4 text-ink-secondary shrink-0" aria-hidden="true" />
              <input
                id="listing-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search silhouettes, fabric, SKU..."
                className="flex-1 bg-transparent px-2.5 font-sans text-sm text-ink placeholder:text-ink-secondary focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="text-ink-secondary hover:text-brand-green transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Optional Compact Editorial Image Accent (Desktop lg+) */}
        {editorialImage && (
          <motion.div
            initial={
              reducedMotion
                ? false
                : { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.4, scale: 1.04 }
            }
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.72, delay: reducedMotion ? 0 : 0.14, ease: HERO_EASE }}
            className="hidden lg:block lg:col-span-4 justify-self-end w-full max-w-[340px]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-border bg-[#EFECE0]">
              <img
                src={editorialImage}
                alt={editorialAlt || title}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-brand-green/15 via-transparent to-transparent"
              />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
