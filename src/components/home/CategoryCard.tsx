import { Link } from 'react-router-dom';
import { motion, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Category } from '@/types';
import {
  InteractiveCard,
  InteractiveCardItem,
  InteractiveGlare,
  use3DCard,
} from '@/components/ui/InteractiveCard';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

interface CategoryCardProps {
  category: Category;
  index?: number;
  className?: string;
}

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const IMAGE_PARALLAX_PX = 5;

function CategoryCardSurface({
  category,
  index,
  styleLabel,
}: {
  category: Category;
  index: number;
  styleLabel: string;
}) {
  const { isHovered, tiltEnabled, reducedMotion, smoothX, smoothY } = use3DCard();

  const imgPanX = useTransform(smoothX, [-0.5, 0.5], [IMAGE_PARALLAX_PX, -IMAGE_PARALLAX_PX]);
  const imgPanY = useTransform(smoothY, [-0.5, 0.5], [IMAGE_PARALLAX_PX, -IMAGE_PARALLAX_PX]);

  return (
    <>
      {/* Clipped 3:4 Photographic Backdrop & Gradient Scrim */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[6px] bg-[#EFECE0]">
        <motion.img
          src={category.image}
          alt={`${category.name} — luxury Indian ethnic collection`}
          loading={index < 3 ? 'eager' : 'lazy'}
          decoding="async"
          style={tiltEnabled ? { x: imgPanX, y: imgPanY } : undefined}
          animate={{
            scale: !reducedMotion && isHovered ? 1.06 : 1,
          }}
          transition={{
            scale: { duration: 0.55, ease: CARD_EASE },
          }}
          className="h-full w-full object-cover object-top will-change-transform"
        />

        <InteractiveGlare opacity={0.14} />

        {/* Delicate inner editorial hairline border revealed subtly on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-10 rounded-[3px] border border-ivory/25 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* Subtle Dark Botanical Scrim over bottom 58% for guaranteed WCAG typography legibility */}
        <div
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(to top, rgba(15, 28, 9, 0.92) 0%, rgba(20, 36, 12, 0.62) 48%, rgba(20, 36, 12, 0.14) 76%, rgba(20, 36, 12, 0) 100%)',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[58%] transition-opacity duration-500 opacity-95 group-hover:opacity-100"
        />
      </div>

      {/* Editorial Typography & Explore Overlay (sits above clipped backdrop for true 3D depth) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5 lg:p-7 flex flex-col justify-end">
        <InteractiveCardItem translateZ={12} className="w-full">
          <p className="font-sans text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#EAD6A8] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
            {styleLabel}
          </p>

          <h3 className="mt-1 font-serif text-[24px] sm:text-[23px] md:text-[24px] lg:text-[31px] font-normal leading-[1.12] tracking-[-0.01em] text-[#FAF9F0] drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">
            {category.name}
          </h3>

          {category.description && (
            <p className="hidden lg:block max-h-0 opacity-0 overflow-hidden font-sans text-xs leading-relaxed text-[#FAF9F0]/85 transition-all duration-500 ease-out group-hover:mt-1.5 group-hover:max-h-12 group-hover:opacity-100 line-clamp-2">
              {category.description}
            </p>
          )}
        </InteractiveCardItem>

        <div className="mt-3 pt-3 border-t border-white/25 flex items-center justify-between gap-2 sm:gap-3">
          <InteractiveCardItem translateZ={10} as="span">
            <span className="font-sans text-[10px] sm:text-[10.5px] lg:text-[11px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#FAF9F0] whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)] transition-colors group-hover:text-white">
              Explore Collection
            </span>
          </InteractiveCardItem>
          <InteractiveCardItem translateZ={18} scaleHover={1.06} as="span" className="shrink-0">
            <span
              aria-hidden="true"
              className="h-7 w-7 lg:h-8 lg:w-8 shrink-0 rounded-full border border-[#E4CFA0]/60 bg-black/15 backdrop-blur-[2px] flex items-center justify-center text-[#FAF9F0] transition-all duration-300 ease-out group-hover:bg-[#FAF9F0] group-hover:text-brand-green group-hover:border-[#FAF9F0]"
            >
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5" />
            </span>
          </InteractiveCardItem>
        </div>
      </div>
    </>
  );
}

/**
 * Full-bleed luxury fashion editorial category card.
 * Displays an authentic category photograph edge-to-edge in a 3:4 portrait frame
 * powered by the shared InteractiveCard 3D tilt, spring elevation, cursor parallax,
 * subtle glare highlight, dark botanical bottom scrim, and Explore Collection CTA.
 */
export function CategoryCard({ category, index = 0, className }: CategoryCardProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const styleLabel = category.productCount === 1 ? '1 Style' : `${category.productCount} Styles`;

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reducedMotion ? 0 : 0.62,
        delay: reducedMotion ? 0 : Math.min(index, 5) * 0.09,
        ease: CARD_EASE,
      }}
      className={cn('h-full', className)}
    >
      <Link
        to={`/category/${category.slug}`}
        data-category-id={category.id}
        aria-label={`Explore ${category.name} (${styleLabel})`}
        className="group relative block h-full w-full aspect-[3/4] rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
      >
        <InteractiveCard
          variant="editorial"
          bodyClassName="rounded-[6px] border border-[#D8D1BD]/85 bg-[#EFECE0] shadow-[0_14px_34px_-10px_rgba(32,63,19,0.12)] transition-[box-shadow,border-color] duration-500 hover:border-[#C59E54]/80 hover:shadow-[0_24px_48px_-12px_rgba(32,63,19,0.22)]"
        >
          <CategoryCardSurface category={category} index={index} styleLabel={styleLabel} />
        </InteractiveCard>
      </Link>
    </motion.div>
  );
}
