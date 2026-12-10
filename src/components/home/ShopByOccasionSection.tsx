import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { OCCASIONS } from '@/data/homepage';
import { SectionHeader } from '@/components/ui/SectionHeader';
import {
  InteractiveCard,
  InteractiveCardItem,
  InteractiveGlare,
} from '@/components/ui/InteractiveCard';
import {
  ImageRevealMask,
  ScrollRevealGrid,
  ScrollRevealItem,
} from '@/components/motion/ScrollRevealGrid';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

export function ShopByOccasionSection() {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    <section aria-label="Shop by Occasion" className="pt-8 pb-10 sm:pt-9 sm:pb-11 lg:pt-9 lg:pb-11 bg-ivory">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Dressed for Every Moment"
          title="Shop by Occasion"
          subtitle="From breathable daytime cottons to luminous Banarasi festive ensembles."
          actionLabel="View All Categories"
          actionTo="/shop"
          align="center"
          variant="editorial"
        />

        <ScrollRevealGrid
          preset="editorial-grid"
          itemCount={OCCASIONS.length}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6"
        >
          {OCCASIONS.map((occasion, index) => (
            <ScrollRevealItem key={occasion.id} index={index}>
              <Link
                to={`/shop?occasion=${encodeURIComponent(occasion.name)}`}
                className="group/occ block h-full rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
              >
                <InteractiveCard variant="featured">
                  <ImageRevealMask aspectClassName="aspect-[3/4]" className="rounded-[4px]">
                    <img
                      src={occasion.image}
                      alt={occasion.name}
                      loading="lazy"
                      decoding="async"
                      className={cn(
                        'h-full w-full object-cover object-top transition-transform duration-[600ms] will-change-transform',
                        !reducedMotion && 'group-hover/occ:scale-[1.06]'
                      )}
                      style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
                    />
                    <InteractiveGlare opacity={0.18} />
                    <div
                      className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-brand-green/90 via-brand-green/25 to-transparent transition-opacity duration-300 group-hover/occ:from-brand-green/95"
                      aria-hidden="true"
                    />
                  </ImageRevealMask>

                  <InteractiveCardItem
                    translateZ={18}
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5 text-ivory"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-xl sm:text-2xl font-medium leading-tight">
                        {occasion.name}
                      </h3>
                      <ArrowUpRight
                        className="w-4 h-4 shrink-0 transition-transform duration-300 ease-out group-hover/occ:translate-x-[3px] group-hover/occ:-translate-y-[3px]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1 font-sans text-xs text-ivory/85 line-clamp-2">
                      {occasion.subtitle}
                    </p>
                  </InteractiveCardItem>
                </InteractiveCard>
              </Link>
            </ScrollRevealItem>
          ))}
        </ScrollRevealGrid>
      </div>
    </section>
  );
}
