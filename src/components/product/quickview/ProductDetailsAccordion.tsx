import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import type { Product } from '@/types';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

interface AccordionRowProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function AccordionRow({ title, children, defaultOpen = false }: AccordionRowProps) {
  const [open, setOpen] = useState(defaultOpen);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    <div className="border-b border-border/80">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full py-3 flex items-center justify-between text-left group focus-visible:outline-none focus-visible:text-brand-green"
      >
        <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-ink group-hover:text-brand-green transition-colors">
          {title}
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-ink-secondary transition-transform duration-250 ease-out',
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
            <div className="pb-3.5 font-sans text-xs leading-relaxed text-ink-secondary space-y-1.5">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ProductDetailsAccordionProps {
  product: Product;
}

/**
 * Compact heritage accordion rendered inside Quick View using strictly existing product fields.
 */
export function ProductDetailsAccordion({ product }: ProductDetailsAccordionProps) {
  return (
    <div className="border-t border-border/80 pt-1">
      {product.fabric && (
        <AccordionRow title="Fabric & Craftsmanship">
          <p>
            <span className="font-medium text-ink">Textile:</span> {product.fabric}
          </p>
          {product.shortSubtitle && (
            <p>
              <span className="font-medium text-ink">Craft Note:</span> {product.shortSubtitle}
            </p>
          )}
        </AccordionRow>
      )}

      {(product.description || product.occasion?.length > 0) && (
        <AccordionRow title="Product Details">
          {product.description && <p>{product.description}</p>}
          {product.occasion && product.occasion.length > 0 && (
            <p>
              <span className="font-medium text-ink">Occasion:</span>{' '}
              {product.occasion.join(' · ')}
            </p>
          )}
          <p>
            <span className="font-medium text-ink">SKU:</span> {product.sku}
          </p>
        </AccordionRow>
      )}

      {product.careInstructions && (
        <AccordionRow title="Care Instructions">
          <p>{product.careInstructions}</p>
        </AccordionRow>
      )}

      <AccordionRow title="Delivery & Returns">
        <p className="flex items-start gap-2">
          <Truck className="w-3.5 h-3.5 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Pan-India tracked dispatch with quality inspection prior to shipment.
          </span>
        </p>
        <p className="flex items-start gap-2">
          <RotateCcw className="w-3.5 h-3.5 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Size assistance & exchange coordination supported via our customer care desk.
          </span>
        </p>
        <p className="flex items-start gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
          <span>Authentic Smart Fashion Stores heirloom craftsmanship.</span>
        </p>
      </AccordionRow>
    </div>
  );
}

