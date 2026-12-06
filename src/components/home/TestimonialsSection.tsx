import * as React from 'react';
import { motion, useInView } from 'framer-motion';
import { Star } from 'lucide-react';
import { SAMPLE_TESTIMONIALS } from '@/data/homepage';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { Testimonial } from '@/types';
import { cn } from '@/utils/cn';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface ColumnConfig {
  id: string;
  direction: 'up' | 'down';
  durationSec: number;
  items: Testimonial[];
  visibilityClass: string;
  exposeToScreenReader: boolean;
}

function TestimonialCard({ review }: { review: Testimonial }) {
  return (
    <article className="group relative flex flex-col justify-between bg-white border border-border rounded-[4px] p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.012] hover:border-brand-green/55 hover:shadow-[0_14px_28px_-14px_rgba(38,63,18,0.18)]">
      {/* Subtle antique-gold top hairline reveal on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#C59E54]/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div
            className="flex items-center gap-1 text-brand-green"
            aria-label={`${review.rating} out of 5 stars`}
          >
            {Array.from({ length: review.rating }).map((_, idx) => (
              <Star key={idx} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            ))}
          </div>
          <span className="px-2 py-0.5 rounded-[2px] bg-ivory border border-border typo-label text-[9.5px] tracking-[0.12em] text-ink-secondary">
            Sample Review
          </span>
        </div>

        <blockquote className="font-serif text-lg sm:text-[19px] leading-relaxed text-ink italic">
          <span aria-hidden="true" className="text-[#C59E54] not-italic mr-0.5">
            “
          </span>
          {review.quote}
          <span aria-hidden="true" className="text-[#C59E54] not-italic ml-0.5">
            ”
          </span>
        </blockquote>
      </div>

      <div className="mt-6 pt-4 border-t border-border/90">
        <p className="font-sans text-sm font-medium text-ink">
          {review.customerName} ·{' '}
          <span className="text-ink-secondary font-normal">{review.city}</span>
        </p>
        <p className="mt-0.5 font-sans text-xs text-brand-secondary">{review.purchasedItem}</p>
      </div>
    </article>
  );
}

function TestimonialColumn({
  config,
  speedScale,
}: {
  config: ColumnConfig;
  speedScale: number;
}) {
  const trackClass =
    config.direction === 'up' ? 'sfs-marquee-track-up' : 'sfs-marquee-track-down';

  return (
    <div
      className={cn(
        'sfs-marquee-col relative h-full max-h-full min-h-0 px-1.5 touch-pan-y',
        config.visibilityClass
      )}
      data-column-id={config.id}
      data-direction={config.direction}
    >
      <div
        className={cn('flex flex-col', trackClass)}
        style={
          {
            '--marquee-duration': `${Math.round(config.durationSec * speedScale)}s`,
          } as React.CSSProperties
        }
      >
        {/* Primary sequence */}
        <div
          className="flex flex-col gap-5 pb-5"
          aria-hidden={config.exposeToScreenReader ? undefined : 'true'}
        >
          {config.items.map((review) => (
            <TestimonialCard key={`${config.id}-a-${review.id}`} review={review} />
          ))}
        </div>

        {/* Seamless loop duplicate sequence (hidden from assistive tech) */}
        <div className="flex flex-col gap-5 pb-5" aria-hidden="true">
          {config.items.map((review) => (
            <TestimonialCard key={`${config.id}-b-${review.id}`} review={review} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TestimonialsSection() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 768px)');
  const headerInView = useInView(sectionRef, { once: true, amount: 0.15 });
  const isSectionVisible = useInView(sectionRef, { once: false, amount: 'some' });

  // Slightly gentler pacing on tablet and mobile viewports
  const speedScale = isDesktop ? 1 : isTablet ? 1.15 : 1.25;

  // Build 3 staggered columns exclusively from the 3 illustrative sample testimonials
  const [rev1, rev2, rev3] = SAMPLE_TESTIMONIALS;
  const columns: ColumnConfig[] = React.useMemo(
    () => [
      {
        id: 'col-1',
        direction: 'up',
        durationSec: 34,
        items: [rev1, rev2, rev3],
        visibilityClass: 'block',
        exposeToScreenReader: true,
      },
      {
        id: 'col-2',
        direction: 'down',
        durationSec: 42,
        items: [rev2, rev3, rev1],
        visibilityClass: 'hidden md:block',
        exposeToScreenReader: false,
      },
      {
        id: 'col-3',
        direction: 'up',
        durationSec: 37,
        items: [rev3, rev1, rev2],
        visibilityClass: 'hidden lg:block',
        exposeToScreenReader: false,
      },
    ],
    [rev1, rev2, rev3]
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Client Impressions and Sample Testimonials"
      data-paused={!isSectionVisible && !reducedMotion ? 'true' : 'false'}
      className="sfs-marquee-section py-12 sm:py-16 lg:py-20 bg-ivory"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={reducedMotion || headerInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.7, ease: EDITORIAL_EASE }}
        >
          <SectionHeader
            eyebrow="Client Impressions · Sample Testimonials"
            title="Worn with Quiet Confidence"
            subtitle="Illustrative sample testimonials displayed for client demonstration until verified customer reviews are connected."
            align="center"
          />
        </motion.div>

        {reducedMotion ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {SAMPLE_TESTIMONIALS.map((review) => (
              <TestimonialCard key={review.id} review={review} />
            ))}
          </div>
        ) : (
          <div className="relative h-[460px] sm:h-[520px] lg:h-[580px] overflow-hidden touch-pan-y">
            {/* Top warm ivory fade mask */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 sm:h-24 bg-gradient-to-b from-ivory via-ivory/85 to-transparent"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 grid-rows-[minmax(0,1fr)] gap-4 lg:gap-6 h-full">
              {columns.map((col) => (
                <TestimonialColumn key={col.id} config={col} speedScale={speedScale} />
              ))}
            </div>

            {/* Bottom warm ivory fade mask */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 sm:h-24 bg-gradient-to-t from-ivory via-ivory/85 to-transparent"
            />
          </div>
        )}
      </div>
    </section>
  );
}
