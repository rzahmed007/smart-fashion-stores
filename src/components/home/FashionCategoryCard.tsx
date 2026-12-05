import { Link } from 'react-router-dom';
import { motion, useMotionTemplate, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CardBody, CardContainer, CardItem, use3DCard } from '@/components/ui/3d-card';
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

interface InnerCardContentProps {
  title: string;
  formattedCount: string;
  imageUrl: string;
}

function FashionCategoryCardContent({
  title,
  formattedCount,
  imageUrl,
}: InnerCardContentProps) {
  const { isHovered, tiltEnabled, reducedMotion, smoothX, smoothY, pointerPxX, pointerPxY } =
    use3DCard();

  // Cursor-driven opposite parallax pan on the zoomed photograph
  const imgPanX = useTransform(smoothX, [-0.5, 0.5], [8, -8]);
  const imgPanY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  // Cursor-following subtle warm ivory/gold sheen across the image
  const glareBackground = useMotionTemplate`radial-gradient(220px circle at ${pointerPxX}px ${pointerPxY}px, rgba(255, 250, 236, 0.24), transparent 72%)`;

  // Floating "EXPLORE" pill follows cursor cleanly without obscuring the footer arrow
  const pillX = useTransform(pointerPxX, (v) => Math.min(118, Math.max(8, v - 36)));
  const pillY = useTransform(pointerPxY, (v) => Math.min(216, Math.max(8, v - 30)));

  return (
    <CardBody className="rounded-[4px] bg-white border border-border transition-[border-color,box-shadow] duration-300 group-hover:border-brand-green/80 group-hover:shadow-[0_26px_46px_-14px_rgba(38,63,18,0.32)]">
      {/* 3:4 Clipped Image Layer (separate from preserve-3d elevated footer) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[4px] bg-[#F1EFE4]">
        <motion.img
          src={imageUrl}
          alt={`${title} — Indian ethnic wear collection`}
          loading="lazy"
          style={tiltEnabled ? { x: imgPanX, y: imgPanY } : undefined}
          animate={
            !reducedMotion && isHovered
              ? { scale: 1.09 }
              : { scale: 1 }
          }
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full object-cover object-top will-change-transform"
        />

        {/* Dynamic Cursor Specular Sheen */}
        {tiltEnabled && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBackground }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 z-10"
          />
        )}

        {/* Forest-green & antique-gold top accent bar on hover */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 z-10 h-[3px] bg-gradient-to-r from-brand-green via-[#C59E54] to-brand-green transition-opacity duration-300',
            isHovered ? 'opacity-100' : 'opacity-0'
          )}
        />

        {/* Subtle editorial depth gradient at lower edge */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-brand-green/20 via-brand-green/5 to-transparent transition-opacity duration-300',
            isHovered ? 'opacity-100' : 'opacity-0'
          )}
        />
      </div>

      {/* Elevated 3D Category Info Bar (sits forward in Z-space on hover) */}
      <div className="px-3.5 py-3 sm:py-3.5 flex items-center justify-between gap-2 bg-white rounded-b-[4px] border-t border-border/60">
        <CardItem
          translateZ={28}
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
          translateZ={36}
          translateXHover={2}
          translateYHover={-2}
          scaleHover={1.08}
          as="span"
          className={cn(
            'h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-colors duration-250',
            isHovered
              ? 'bg-brand-green text-ivory shadow-sm'
              : 'bg-transparent text-brand-green'
          )}
        >
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </CardItem>
      </div>

      {/* Minimal Floating "EXPLORE" Cursor Pill (desktop mouse only, never replaces global cursor) */}
      {tiltEnabled && (
        <motion.div
          aria-hidden="true"
          style={{
            x: pillX,
            y: pillY,
            z: 46,
          }}
          animate={{
            opacity: isHovered ? 1 : 0,
            scale: isHovered ? 1 : 0.85,
          }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="pointer-events-none absolute top-0 left-0 z-30 rounded-full bg-brand-green px-2.5 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.18em] text-ivory border border-[#C59E54]/80 shadow-[0_6px_14px_rgba(38,63,18,0.28)]"
        >
          Explore
        </motion.div>
      )}
    </CardBody>
  );
}

/**
 * Luxury Indian ethnic fashion category navigation card built on the 21st.dev 3D Card foundation.
 * Entire card is a single semantic internal link with noticeable 3D tilt, parallax image zoom,
 * floating depth layers, sequential scroll entrance, and an Explore cursor badge.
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
      initial={reducedMotion ? false : { opacity: 0, y: 28, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={
        reducedMotion
          ? { duration: 0.01 }
          : {
              duration: 0.55,
              delay: Math.min(index, 5) * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }
      }
      className={cn('relative h-full z-0 hover:z-20 focus-within:z-20', className)}
    >
      <Link
        to={href}
        aria-label={`Browse ${title} (${formattedCount})`}
        className="group block h-full rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
      >
        <CardContainer maxTilt={9}>
          <FashionCategoryCardContent
            title={title}
            formattedCount={formattedCount}
            imageUrl={imageUrl}
          />
        </CardContainer>
      </Link>
    </motion.div>
  );
}
