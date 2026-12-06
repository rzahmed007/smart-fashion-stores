import * as React from 'react';
import { motion, useMotionTemplate, useTransform } from 'framer-motion';
import { CardBody, CardContainer, CardItem, use3DCard } from '@/components/ui/3d-card';
import { cn } from '@/utils/cn';

export type InteractiveCardVariant = 'category' | 'featured' | 'editorial' | 'product' | 'minimal';

interface VariantConfig {
  maxTilt: number;
  hoverLiftY: number;
  hoverScale: number;
  perspective: number;
  imageZoom: number;
  imagePan: number;
  showGlare: boolean;
  showAccentBar: boolean;
  hoverShadowClass: string;
}

export const INTERACTIVE_CARD_PRESETS: Record<InteractiveCardVariant, VariantConfig> = {
  category: {
    maxTilt: 8.5,
    hoverLiftY: -8,
    hoverScale: 1.02,
    perspective: 860,
    imageZoom: 1.08,
    imagePan: 8,
    showGlare: true,
    showAccentBar: true,
    hoverShadowClass: 'hover:shadow-[0_26px_48px_-14px_rgba(38,63,18,0.3)]',
  },
  featured: {
    maxTilt: 6.5,
    hoverLiftY: -6,
    hoverScale: 1.015,
    perspective: 920,
    imageZoom: 1.065,
    imagePan: 6,
    showGlare: true,
    showAccentBar: true,
    hoverShadowClass: 'hover:shadow-[0_22px_40px_-14px_rgba(38,63,18,0.26)]',
  },
  editorial: {
    maxTilt: 5.5,
    hoverLiftY: -5,
    hoverScale: 1.012,
    perspective: 1000,
    imageZoom: 1.045,
    imagePan: 5,
    showGlare: true,
    showAccentBar: false,
    hoverShadowClass: 'hover:shadow-[0_20px_38px_-16px_rgba(38,63,18,0.24)]',
  },
  product: {
    maxTilt: 6,
    hoverLiftY: -6,
    hoverScale: 1.016,
    perspective: 900,
    imageZoom: 1.055,
    imagePan: 4,
    showGlare: true,
    showAccentBar: false,
    hoverShadowClass: 'hover:shadow-[0_20px_36px_-14px_rgba(38,63,18,0.22)]',
  },
  minimal: {
    maxTilt: 2.5,
    hoverLiftY: -3,
    hoverScale: 1.005,
    perspective: 1100,
    imageZoom: 1.03,
    imagePan: 0,
    showGlare: false,
    showAccentBar: false,
    hoverShadowClass: 'hover:shadow-[0_12px_24px_-14px_rgba(38,63,18,0.16)]',
  },
};

const CardVariantContext = React.createContext<{
  variant: InteractiveCardVariant;
  config: VariantConfig;
}>({
  variant: 'product',
  config: INTERACTIVE_CARD_PRESETS.product,
});

export interface InteractiveCardProps {
  children: React.ReactNode;
  variant?: InteractiveCardVariant;
  cursorLabel?: string;
  disabled?: boolean;
  className?: string;
  bodyClassName?: string;
}

function FloatingCursorBadge({ label }: { label: string }) {
  const { isHovered, tiltEnabled, pointerPxX, pointerPxY, cardWidth, cardHeight } = use3DCard();

  // Keep cursor label comfortably inside card bounds above footer controls
  const pillX = useTransform(pointerPxX, (v) =>
    Math.min(Math.max(12, cardWidth - 108), Math.max(12, v - 42))
  );
  const pillY = useTransform(pointerPxY, (v) =>
    Math.min(Math.max(12, cardHeight - 96), Math.max(12, v - 32))
  );

  if (!tiltEnabled) return null;

  return (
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
      className="pointer-events-none absolute top-0 left-0 z-30 rounded-full bg-brand-green px-3 py-1 typo-label text-[9.5px] tracking-[0.15em] text-ivory border border-[#C59E54]/80 shadow-[0_6px_16px_rgba(38,63,18,0.28)] whitespace-nowrap"
    >
      {label}
    </motion.div>
  );
}

/**
 * Reusable Smart Fashion Stores interactive card wrapper.
 * Standardizes 3D cursor tilt, spring elevation, shadow depth, optional cursor label,
 * and coordinated child image/content transitions across categories, products, and collections.
 */
export function InteractiveCard({
  children,
  variant = 'product',
  cursorLabel,
  disabled = false,
  className,
  bodyClassName,
}: InteractiveCardProps) {
  const config = INTERACTIVE_CARD_PRESETS[variant];

  return (
    <CardVariantContext.Provider value={{ variant, config }}>
      <div className={cn('relative h-full z-0 hover:z-20 focus-within:z-20', className)}>
        <CardContainer
          maxTilt={config.maxTilt}
          hoverLiftY={config.hoverLiftY}
          hoverScale={config.hoverScale}
          perspective={config.perspective}
          disabled={disabled}
        >
          <CardBody
            className={cn(
              'rounded-[4px] bg-white border border-border transition-[border-color,box-shadow] duration-300 hover:border-brand-green/70',
              config.hoverShadowClass,
              bodyClassName
            )}
          >
            {children}
            {cursorLabel && <FloatingCursorBadge label={cursorLabel} />}
          </CardBody>
        </CardContainer>
      </div>
    </CardVariantContext.Provider>
  );
}

export interface InteractiveImageProps {
  src: string;
  alt: string;
  secondarySrc?: string;
  secondaryAlt?: string;
  loading?: 'eager' | 'lazy';
  aspectClassName?: string;
  objectPositionClass?: string;
  className?: string;
  overlay?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * Clipped image container wired into InteractiveCard's 3D context.
 * Applies calibrated zoom, cursor parallax pan, dynamic glare sheen, and optional secondary
 * crossfade without flattening outer 3D metadata layers.
 */
export function InteractiveImage({
  src,
  alt,
  secondarySrc,
  secondaryAlt,
  loading = 'lazy',
  aspectClassName = 'aspect-[3/4]',
  objectPositionClass = 'object-top',
  className,
  overlay,
  children,
}: InteractiveImageProps) {
  const { config } = React.useContext(CardVariantContext);
  const { isHovered, tiltEnabled, reducedMotion, smoothX, smoothY, pointerPxX, pointerPxY } =
    use3DCard();

  const hasSecondary = Boolean(secondarySrc && secondarySrc !== src);
  const pan = config.imagePan;
  const imgPanX = useTransform(smoothX, [-0.5, 0.5], [pan, -pan]);
  const imgPanY = useTransform(smoothY, [-0.5, 0.5], [pan, -pan]);
  const glareBackground = useMotionTemplate`radial-gradient(240px circle at ${pointerPxX}px ${pointerPxY}px, rgba(255, 250, 236, 0.22), transparent 72%)`;

  const imgMotionStyle = tiltEnabled && pan > 0 ? { x: imgPanX, y: imgPanY } : undefined;
  const targetZoom = !reducedMotion && isHovered ? config.imageZoom : 1;

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden bg-[#F1EFE4]',
        aspectClassName,
        className
      )}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={loading}
        style={imgMotionStyle}
        animate={{
          scale: targetZoom,
          opacity: hasSecondary && isHovered ? 0 : 1,
        }}
        transition={{
          scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
          opacity: { duration: 0.35, ease: 'easeOut' },
        }}
        className={cn('h-full w-full object-cover will-change-transform', objectPositionClass)}
      />

      {hasSecondary && secondarySrc && (
        <motion.img
          src={secondarySrc}
          alt={secondaryAlt || `${alt} alternate view`}
          loading="lazy"
          style={imgMotionStyle}
          animate={{
            scale: targetZoom,
            opacity: isHovered ? 1 : 0,
          }}
          transition={{
            scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
            opacity: { duration: 0.35, ease: 'easeOut' },
          }}
          className={cn(
            'absolute inset-0 h-full w-full object-cover will-change-transform',
            objectPositionClass
          )}
        />
      )}

      {config.showGlare && tiltEnabled && (
        <motion.div
          aria-hidden="true"
          style={{ background: glareBackground }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.24 }}
          className="pointer-events-none absolute inset-0 z-10"
        />
      )}

      {config.showAccentBar && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 z-10 h-[3px] bg-gradient-to-r from-brand-green via-[#C59E54] to-brand-green transition-opacity duration-300',
            isHovered ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}

      {overlay}
      {children}
    </div>
  );
}

export function InteractiveGlare({ opacity = 0.16 }: { opacity?: number }) {
  const { isHovered, tiltEnabled, pointerPxX, pointerPxY } = use3DCard();
  const glareBackground = useMotionTemplate`radial-gradient(240px circle at ${pointerPxX}px ${pointerPxY}px, rgba(255, 250, 236, ${opacity}), transparent 72%)`;

  if (!tiltEnabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ background: glareBackground }}
      animate={{ opacity: isHovered ? 1 : 0 }}
      transition={{ duration: 0.24 }}
      className="pointer-events-none absolute inset-0 z-10"
    />
  );
}

export { InteractiveCard as Interactive3DCard, CardItem as InteractiveCardItem, use3DCard };
