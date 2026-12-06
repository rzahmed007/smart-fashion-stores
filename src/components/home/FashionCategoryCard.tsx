import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import {
  InteractiveCard,
  InteractiveCardItem,
  InteractiveGlare,
} from '@/components/ui/InteractiveCard';
import {
  ImageRevealMask,
  ScrollRevealItem,
} from '@/components/motion/ScrollRevealGrid';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

export interface FashionCategoryCardProps {
  id: string;
  title: string;
  count: number | string;
  imageUrl: string;
  href: string;
  index?: number;
  className?: string;
}

/**
 * Luxury Indian ethnic fashion category navigation card.
 * Combines replayable staggered reveal + bottom-to-top image mask with the
 * shared 3D perspective tilt, spring elevation, ivory glare sheen, and image zoom.
 */
export function FashionCategoryCard({
  id,
  title,
  count,
  imageUrl,
  href,
  index = 0,
  className,
}: FashionCategoryCardProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const formattedCount = typeof count === 'number' ? `${count} Styles` : count;

  return (
    <ScrollRevealItem index={index} className={className}>
      <Link
        to={href}
        data-category-id={id}
        aria-label={`Browse ${title} (${formattedCount})`}
        className="group/cat block h-full rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
      >
        <InteractiveCard variant="category" bodyClassName="flex flex-col">
          {/* 4:5 Portrait Category Photography with Cinematic Clip-Path Reveal */}
          <ImageRevealMask aspectClassName="aspect-[4/5]" className="rounded-t-[4px]">
            <img
              src={imageUrl}
              alt={`${title} — Indian ethnic wear collection`}
              loading={index < 3 ? 'eager' : 'lazy'}
              decoding="async"
              className={cn(
                'h-full w-full object-cover object-top transition-transform duration-[600ms] will-change-transform',
                !reducedMotion && 'group-hover/cat:scale-[1.06]'
              )}
              style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
            <InteractiveGlare opacity={0.18} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-brand-green/20 via-brand-green/5 to-transparent opacity-0 transition-opacity duration-300 group-hover/cat:opacity-100"
            />
          </ImageRevealMask>

          {/* Editorial Category Footer */}
          <div className="px-3.5 py-3 sm:px-5 sm:py-4 flex flex-1 items-center justify-between gap-3 bg-white rounded-b-[4px] border-t border-border/60">
            <InteractiveCardItem translateZ={12} className="min-w-0">
              <h3 className="typo-product-title text-[18px] sm:text-[21px] lg:text-[23px] text-ink truncate transition-colors duration-200 group-hover/cat:text-brand-green">
                {title}
              </h3>
              <p className="mt-0.5 font-sans text-[11px] sm:text-xs text-ink-secondary tracking-[0.02em]">
                {formattedCount}
              </p>
            </InteractiveCardItem>

            <InteractiveCardItem translateZ={16} as="span" className="shrink-0">
              <span
                aria-hidden="true"
                className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-brand-green transition-all duration-300 ease-out group-hover/cat:bg-brand-green group-hover/cat:text-ivory group-hover/cat:shadow-sm"
              >
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover/cat:translate-x-[3px] group-hover/cat:-translate-y-[3px]" />
              </span>
            </InteractiveCardItem>
          </div>
        </InteractiveCard>
      </Link>
    </ScrollRevealItem>
  );
}
