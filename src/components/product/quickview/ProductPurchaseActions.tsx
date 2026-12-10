import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Loader2, ShoppingBag } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

interface ProductPurchaseActionsProps {
  hasAnyStock: boolean;
  isAdding: boolean;
  addedSuccess: boolean;
  isBuying: boolean;
  onAddToBag: () => void;
  onBuyNow: () => void;
  onViewBag?: () => void;
}

/**
 * Refined dual primary purchase controls for Quick View with loading/success feedback.
 */
export function ProductPurchaseActions({
  hasAnyStock,
  isAdding,
  addedSuccess,
  isBuying,
  onAddToBag,
  onBuyNow,
  onViewBag,
}: ProductPurchaseActionsProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const disabled = !hasAnyStock || isAdding || isBuying;

  return (
    <div className="space-y-2.5">
      <AnimatePresence>
        {addedSuccess && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -2 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            role="status"
            className="flex items-center justify-between gap-2 rounded-[4px] border border-brand-green/30 bg-brand-green/5 px-3 py-2 font-sans text-xs text-brand-green"
          >
            <span className="flex items-center gap-1.5 font-medium">
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Added to your shopping bag</span>
            </span>
            {onViewBag && (
              <button
                type="button"
                onClick={onViewBag}
                className="font-sans text-[11px] font-semibold uppercase tracking-[0.1em] underline underline-offset-2 hover:text-brand-green-hover shrink-0"
              >
                View Bag
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-3">
        {/* Add to Bag Button */}
        <motion.button
          type="button"
          disabled={disabled}
          onClick={onAddToBag}
          whileTap={!disabled && !reducedMotion ? { scale: 0.98 } : undefined}
          className={cn(
            'group/add relative h-11 sm:h-12 w-full rounded-[4px] border font-sans text-xs sm:text-sm font-medium uppercase tracking-[0.11em] inline-flex items-center justify-center gap-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-1',
            !hasAnyStock
              ? 'border-border bg-ivory text-ink-secondary/60 cursor-not-allowed'
              : addedSuccess
              ? 'border-brand-green bg-brand-green text-white shadow-sm'
              : 'border-brand-green bg-white text-brand-green hover:bg-ivory hover:-translate-y-[1px] hover:shadow-sm'
          )}
        >
          {isAdding ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Adding…</span>
            </>
          ) : addedSuccess ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Added to Bag</span>
            </>
          ) : (
            <>
              <ShoppingBag
                className="w-4 h-4 transition-transform duration-200 group-hover/add:-translate-y-[1px]"
                aria-hidden="true"
              />
              <span>{hasAnyStock ? 'Add to Bag' : 'Out of Stock'}</span>
            </>
          )}
        </motion.button>

        {/* Buy Now Button */}
        <motion.button
          type="button"
          disabled={disabled}
          onClick={onBuyNow}
          whileTap={!disabled && !reducedMotion ? { scale: 0.98 } : undefined}
          className={cn(
            'group/buy relative h-11 sm:h-12 w-full rounded-[4px] border font-sans text-xs sm:text-sm font-medium uppercase tracking-[0.11em] inline-flex items-center justify-center gap-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-1',
            !hasAnyStock
              ? 'border-border bg-ivory/70 text-ink-secondary/60 cursor-not-allowed'
              : 'border-brand-green bg-brand-green text-white hover:bg-brand-green-hover hover:border-brand-green-hover hover:-translate-y-[1px] hover:shadow-sm'
          )}
        >
          {isBuying ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Preparing…</span>
            </>
          ) : (
            <>
              <span>Buy Now</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover/buy:translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}
