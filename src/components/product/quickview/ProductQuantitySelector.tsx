import { motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface ProductQuantitySelectorProps {
  quantity: number;
  maxStock: number;
  disabled?: boolean;
  showStockHint?: boolean;
  onChange: (nextQuantity: number) => void;
}

/**
 * Refined quantity control obeying lower bound (1) and actual available stock limit.
 */
export function ProductQuantitySelector({
  quantity,
  maxStock,
  disabled = false,
  showStockHint = true,
  onChange,
}: ProductQuantitySelectorProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const effectiveMax = Math.max(1, maxStock);
  const canDecrease = !disabled && quantity > 1;
  const canIncrease = !disabled && quantity < effectiveMax;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="font-sans text-xs uppercase tracking-[0.12em] text-ink-secondary">
          Quantity
        </span>
        {showStockHint && !disabled && (
          <span className="font-sans text-[11px] text-ink-secondary">
            {maxStock > 0 ? `${maxStock} available` : 'Out of stock'}
          </span>
        )}
      </div>

      <div className="inline-flex items-center border border-border rounded-[4px] bg-white overflow-hidden">
        <motion.button
          type="button"
          onClick={() => canDecrease && onChange(Math.max(1, quantity - 1))}
          disabled={!canDecrease}
          aria-label="Decrease quantity"
          whileTap={canDecrease && !reducedMotion ? { scale: 0.9 } : undefined}
          className="h-10 w-10 flex items-center justify-center text-ink hover:bg-ivory disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
        </motion.button>

        <span
          aria-live="polite"
          className="w-11 text-center font-sans text-sm font-medium text-ink tabular-nums"
        >
          {quantity}
        </span>

        <motion.button
          type="button"
          onClick={() => canIncrease && onChange(Math.min(effectiveMax, quantity + 1))}
          disabled={!canIncrease}
          aria-label="Increase quantity"
          whileTap={canIncrease && !reducedMotion ? { scale: 0.9 } : undefined}
          className="h-10 w-10 flex items-center justify-center text-ink hover:bg-ivory disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        </motion.button>
      </div>
    </div>
  );
}
