import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  InteractiveCard,
  InteractiveCardItem,
  InteractiveImage,
} from '@/components/ui/InteractiveCard';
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
 * Luxury Indian ethnic fashion category navigation card powered by InteractiveCard.
 * Displays 4:5 portrait fashion photography, serif typography, style count,
 * diagonal navigation arrow, and staggered row-by-row scroll reveal.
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

  // Row 1 (0,1,2) reveals first; Row 2 (3,4,5) follows with a subtle row breath
  const rowIndex = Math.floor(index / 3);
  const colIndex = index % 3;
  const entranceDelay = 0.1 + rowIndex * 0.16 + colIndex * 0.07;

  return (
    <motion.div
      data-category-id={id}
      initial={reducedMotion ? false : { opacity: 0, y: 26, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={
        reducedMotion
          ? { duration: 0.01 }
          : {
              duration: 0.52,
              delay: entranceDelay,
              ease: [0.22, 1, 0.36, 1],
            }
      }
      className={cn('h-full', className)}
    >
      <Link
        to={href}
        aria-label={`Browse ${title} (${formattedCount})`}
        className="group block h-full rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
      >
        <InteractiveCard variant="category" cursorLabel="Explore" bodyClassName="flex flex-col">
          {/* 4:5 Portrait Category Photography */}
          <InteractiveImage
            src={imageUrl}
            alt={`${title} — Indian ethnic wear collection`}
            aspectClassName="aspect-[4/5]"
            objectPositionClass="object-top"
            className="rounded-t-[4px]"
            overlay={
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-brand-green/20 via-brand-green/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            }
          />

          {/* Editorial Category Footer */}
          <div className="px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3 bg-white rounded-b-[4px] border-t border-border/60">
            <InteractiveCardItem translateZ={24} translateYHover={-2} className="min-w-0">
              <h3 className="font-serif text-[17px] sm:text-[20px] lg:text-[22px] font-medium leading-tight text-ink truncate transition-colors duration-200 group-hover:text-brand-green">
                {title}
              </h3>
              <p className="mt-0.5 font-sans text-[11px] sm:text-xs text-ink-secondary tracking-[0.03em]">
                {formattedCount}
              </p>
            </InteractiveCardItem>

            <InteractiveCardItem
              translateZ={32}
              translateXHover={2}
              translateYHover={-2}
              scaleHover={1.08}
              as="span"
              className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-brand-green transition-colors duration-250 group-hover:bg-brand-green group-hover:text-ivory group-hover:shadow-sm"
            >
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </InteractiveCardItem>
          </div>
        </InteractiveCard>
      </Link>
    </motion.div>
  );
}
