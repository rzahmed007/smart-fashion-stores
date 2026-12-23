import { Headset, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { motion } from 'framer-motion';
import { SHOPPING_BENEFITS } from '@/data/homepage';
import {
  CARD_EDITORIAL_EASE,
  ScrollRevealGrid,
  ScrollRevealItem,
} from '@/components/motion/ScrollRevealGrid';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

const ICON_MAP = {
  ShieldCheck,
  Sparkles,
  Truck,
  Headphones: Headset,
} as const;

export function ShoppingBenefitsSection() {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    <section
      aria-label="Brand Features and Craftsmanship Guarantees"
      className="py-14 sm:py-16 lg:py-20 bg-white border-y border-[#DDDCCF]"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        {/* Restrained Editorial Header */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={
            reducedMotion
              ? { duration: 0.01 }
              : { duration: 0.65, ease: CARD_EDITORIAL_EASE }
          }
          className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDDCCF]/80 pb-6"
        >
          <div>
            <p className="typo-label text-[11px] tracking-[0.2em] text-[#B49A62]">
              The Smart Fashion Standard
            </p>
            <h2 className="mt-2 typo-heading uppercase text-[28px] sm:text-[34px] text-[#293324]">
              Tailored Trust &amp; Artisan Care
            </h2>
          </div>
          <p className="font-sans text-xs sm:text-sm text-[#77776C] max-w-sm">
            Every silhouette is inspected by our atelier team before leaving our craft studios.
          </p>
        </motion.div>

        {/* Balanced Bento-Inspired 4-Card Showcase (replayable on every viewport entry) */}
        <ScrollRevealGrid
          preset="luxury-grid"
          itemCount={SHOPPING_BENEFITS.length}
          replayOnReentry
          className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5"
        >
          {SHOPPING_BENEFITS.map((benefit, index) => {
            const IconComponent = ICON_MAP[benefit.icon];
            const isWarmCreamSurface = index % 2 === 1;
            const pillarNumber = `0${index + 1}`;

            return (
              <ScrollRevealItem key={benefit.id} index={index}>
                <article
                  className={cn(
                    'group/feature relative flex h-full min-h-[165px] sm:min-h-[235px] flex-col justify-between rounded-[4px] border border-[#DDDCCF] p-3.5 sm:p-7 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#B49A62] hover:shadow-[0_16px_32px_-16px_rgba(38,63,25,0.16)]',
                    isWarmCreamSurface
                      ? 'bg-[#F2F0E5] hover:bg-[#EFECE0]'
                      : 'bg-[#F8F7EE] hover:bg-white',
                    reducedMotion && 'hover:translate-y-0'
                  )}
                >
                  {/* Top Antique-Gold Accent Reveal Line */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#B49A62] transition-transform duration-300 ease-out group-hover/feature:scale-x-100"
                  />

                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="h-9 w-9 sm:h-12 sm:w-12 shrink-0 rounded-[4px] border border-[#DDDCCF] bg-white flex items-center justify-center text-[#263F19] transition-all duration-300 ease-out group-hover/feature:border-[#B49A62] group-hover/feature:bg-[#263F19] group-hover/feature:text-[#F8F7EE] group-hover/feature:scale-105 group-hover/feature:-rotate-3">
                        <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.5} aria-hidden="true" />
                      </div>

                      <span className="typo-label text-[11px] tracking-[0.16em] text-[#B49A62]">
                        {pillarNumber}
                      </span>
                    </div>

                    <h3 className="mt-3 sm:mt-6 font-serif text-[16px] sm:text-[23px] font-medium leading-snug text-[#293324] transition-colors duration-200 group-hover/feature:text-[#1F3817]">
                      {benefit.title}
                    </h3>
                  </div>

                  <div className="mt-2.5 pt-2.5 sm:mt-4 sm:pt-4 border-t border-[#DDDCCF]/85">
                    <p className="font-sans text-[11px] sm:text-[13.5px] leading-relaxed text-[#77776C]">
                      {benefit.description}
                    </p>
                  </div>
                </article>
              </ScrollRevealItem>
            );
          })}
        </ScrollRevealGrid>
      </div>
    </section>
  );
}
