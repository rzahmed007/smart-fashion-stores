import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CardBody, CardContainer, CardItem } from '@/components/ui/3d-card';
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
 * Luxury Indian ethnic fashion category navigation card built on the 3D Card primitive.
 * Entire card is a single semantic internal link with subtle 3D cursor tilt, coordinated
 * image zoom, editorial elevation, and staggered viewport entrance.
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
    <motion.div
      data-category-id={id}
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={
        reducedMotion
          ? { duration: 0.01 }
          : {
              duration: 0.48,
              delay: Math.min(index, 5) * 0.065,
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
        <CardContainer
          maxTilt={5.5}
          className="rounded-[4px] bg-white border border-border overflow-hidden transition-[border-color,box-shadow] duration-300 group-hover:border-brand-green/70 group-hover:shadow-[0_18px_32px_-16px_rgba(38,63,18,0.22)]"
        >
          <CardBody className="flex flex-col bg-white">
            {/* 3:4 Portrait Fashion Photography */}
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F1EFE4]">
              <img
                src={imageUrl}
                alt={`${title} — Indian ethnic wear collection`}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.055]"
              />
              {/* Subtle antique-gold top hairline accent revealed on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C59E54]/80 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              {/* Subtle editorial depth vignette at bottom edge on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-ink/12 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            </div>

            {/* Category Metadata Bar */}
            <div className="px-3.5 py-3 sm:py-3.5 flex items-center justify-between gap-2 bg-white border-t border-border/60">
              <CardItem
                translateZ={16}
                translateYHover={-2}
                className="min-w-0"
              >
                <h3 className="font-serif text-[17px] sm:text-[18px] font-medium text-ink truncate transition-colors duration-200 group-hover:text-brand-green">
                  {title}
                </h3>
                <p className="font-sans text-[11px] text-ink-secondary tracking-[0.02em]">
                  {formattedCount}
                </p>
              </CardItem>

              <CardItem
                translateZ={22}
                translateXHover={2}
                translateYHover={-2}
                as="span"
                className="shrink-0 text-brand-green/80 group-hover:text-brand-green transition-colors duration-200"
              >
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </CardItem>
            </div>
          </CardBody>
        </CardContainer>
      </Link>
    </motion.div>
  );
}
