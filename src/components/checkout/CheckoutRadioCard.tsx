import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

interface CheckoutRadioCardProps {
  selected: boolean;
  onSelect: () => void;
  title: string;
  description: string;
  priceLabel?: string;
  priceHighlight?: boolean;
  icon?: React.ReactNode;
  badgeText?: string;
  name?: string;
}

/**
 * 21st.dev-inspired selectable radio card with forest-green active ring
 * and subtle ivory surface transition.
 */
export function CheckoutRadioCard({
  selected,
  onSelect,
  title,
  description,
  priceLabel,
  priceHighlight = false,
  icon,
  badgeText,
  name,
}: CheckoutRadioCardProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      name={name}
      onClick={onSelect}
      whileTap={reducedMotion ? undefined : { scale: 0.992 }}
      className={cn(
        'w-full text-left rounded-[4px] border p-4 sm:p-4.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-1',
        selected
          ? 'border-brand-green bg-ivory/80 ring-1 ring-brand-green/25 shadow-sm'
          : 'border-border bg-white hover:border-brand-muted'
      )}
    >
      <div className="flex items-start gap-3.5">
        {/* Custom Radio Indicator */}
        <span
          aria-hidden="true"
          className={cn(
            'mt-0.5 h-4 w-4 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-200',
            selected
              ? 'border-brand-green bg-brand-green text-white'
              : 'border-brand-muted bg-white'
          )}
        >
          {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
        </span>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {icon && <span className="text-brand-green shrink-0">{icon}</span>}
              <span className="font-sans text-sm font-semibold text-ink">{title}</span>
              {badgeText && (
                <span className="px-2 py-0.5 rounded-[2px] bg-ivory border border-border font-sans text-[10px] font-medium uppercase tracking-[0.1em] text-ink-secondary">
                  {badgeText}
                </span>
              )}
            </div>

            {priceLabel && (
              <span
                className={cn(
                  'font-sans text-xs font-semibold shrink-0',
                  priceHighlight ? 'text-brand-green' : 'text-ink'
                )}
              >
                {priceLabel}
              </span>
            )}
          </div>

          <p className="mt-1 font-sans text-xs leading-relaxed text-ink-secondary">
            {description}
          </p>
        </div>
      </div>
    </motion.button>
  );
}
