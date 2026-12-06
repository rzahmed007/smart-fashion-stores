import { AnimatePresence, motion } from 'framer-motion';
import type { ColorVariant } from '@/types';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

interface ColorSelectorProps {
  colors: ColorVariant[];
  selectedColor: ColorVariant;
  onSelect: (color: ColorVariant) => void;
  compact?: boolean;
}

export function ColorSelector({
  colors,
  selectedColor,
  onSelect,
  compact = false,
}: ColorSelectorProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    <div>
      {!compact && (
        <div className="flex items-center justify-between mb-2.5">
          <span className="font-sans text-xs uppercase tracking-[0.12em] text-ink-secondary">
            Color
          </span>
          <div className="min-h-[18px] overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={selectedColor.name}
                initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: reducedMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block font-sans text-xs font-medium text-ink"
              >
                {selectedColor.name}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 flex-wrap">
        {colors.map((color) => {
          const isSelected = selectedColor.name === color.name;
          return (
            <div key={color.name} className="relative group/swatch">
              <motion.button
                type="button"
                onClick={() => onSelect(color)}
                title={color.name}
                aria-label={`Select color ${color.name}`}
                aria-pressed={isSelected}
                whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                animate={reducedMotion ? undefined : { scale: isSelected ? 1.08 : 1 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'relative flex items-center justify-center rounded-full transition-shadow duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2',
                  compact ? 'h-5 w-5' : 'h-7 w-7',
                  isSelected
                    ? 'ring-2 ring-brand-green ring-offset-2 ring-offset-ivory shadow-sm'
                    : 'ring-1 ring-border hover:ring-brand-secondary'
                )}
              >
                <span
                  className={cn(
                    'block h-full w-full rounded-full border transition-colors duration-200',
                    isSelected ? 'border-white/80' : 'border-black/15'
                  )}
                  style={{ backgroundColor: color.hex }}
                />
              </motion.button>

              {!compact && (
                <span
                  role="tooltip"
                  className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[3px] bg-ink px-2 py-0.5 font-sans text-[10px] font-medium text-ivory opacity-0 shadow-sm transition-opacity duration-150 group-hover/swatch:opacity-100 group-focus-within/swatch:opacity-100 z-20"
                >
                  {color.name}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
