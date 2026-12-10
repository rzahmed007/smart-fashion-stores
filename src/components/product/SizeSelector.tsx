import { motion } from 'framer-motion';
import { Ruler } from 'lucide-react';
import type { ProductSize, SizeStock } from '@/types';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

interface SizeSelectorProps {
  sizes: SizeStock[];
  selectedSize: ProductSize | null;
  onSelect: (size: ProductSize) => void;
  onOpenSizeGuide?: () => void;
}

export function SizeSelector({
  sizes,
  selectedSize,
  onSelect,
  onOpenSizeGuide,
}: SizeSelectorProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const selectedInfo = sizes.find((s) => s.size === selectedSize);

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="font-sans text-xs uppercase tracking-[0.12em] text-ink-secondary">
            Select Size
          </span>
          {selectedSize ? (
            <span className="font-sans text-xs font-medium text-brand-green">
              — {selectedSize}
            </span>
          ) : (
            <span className="font-sans text-[11px] text-ink-secondary">
              (Required)
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {selectedInfo && selectedInfo.inStock && selectedInfo.stockCount > 0 && selectedInfo.stockCount <= 3 && (
            <span className="font-sans text-[11px] font-medium text-brand-secondary">
              Only {selectedInfo.stockCount} left
            </span>
          )}
          {onOpenSizeGuide && (
            <button
              type="button"
              onClick={onOpenSizeGuide}
              className="inline-flex items-center gap-1 font-sans text-xs font-medium text-brand-green hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-green rounded-[2px]"
            >
              <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Size Guide</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {sizes.map((item) => {
          const isAvailable = item.inStock && item.stockCount > 0;
          const isSelected = selectedSize === item.size;
          return (
            <motion.button
              key={item.size}
              type="button"
              disabled={!isAvailable}
              onClick={() => onSelect(item.size)}
              aria-pressed={isSelected}
              aria-label={
                isAvailable
                  ? `Select size ${item.size}`
                  : `Size ${item.size} out of stock`
              }
              whileTap={isAvailable && !reducedMotion ? { scale: 0.96 } : undefined}
              className={cn(
                'min-w-[46px] h-10 px-3.5 rounded-[4px] border font-sans text-xs font-medium tracking-[0.06em] transition-all duration-200 relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-1',
                !isAvailable &&
                  'border-border/70 bg-ivory/70 text-ink-secondary/45 line-through cursor-not-allowed',
                isAvailable &&
                  !isSelected &&
                  'border-border bg-white text-ink hover:border-brand-green/70 hover:bg-ivory/60',
                isAvailable &&
                  isSelected &&
                  'border-brand-green bg-brand-green text-white shadow-sm'
              )}
            >
              {item.size}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
