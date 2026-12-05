import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { COLLECTIONS } from '@/data/catalog';
import { Button } from '@/components/ui/Button';
import { InteractiveCard, use3DCard } from '@/components/ui/InteractiveCard';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface EditorialCampaignMediaProps {
  src: string;
  alt: string;
  hasEntered: boolean;
  reducedMotion: boolean;
  isDesktop: boolean;
  isTablet: boolean;
  parallaxY: ReturnType<typeof useSpring>;
}

/**
 * Renders the Heritage Chanderi Edit campaign photograph with:
 * 1. Bottom-to-top clip-path unveiling & 1.10 -> 1.00 settle scale on viewport entry.
 * 2. Scroll-linked vertical parallax inside an oversized layer (no blank edges).
 * 3. Preserved InteractiveCard 3D cursor zoom/pan and glare feedback.
 */
function EditorialCampaignMedia({
  src,
  alt,
  hasEntered,
  reducedMotion,
  isDesktop,
  isTablet,
  parallaxY,
}: EditorialCampaignMediaProps) {
  const { isHovered, tiltEnabled, smoothX, smoothY, pointerPxX, pointerPxY } = use3DCard();

  const imgPanX = useTransform(smoothX, [-0.5, 0.5], [5, -5]);
  const imgPanY = useTransform(smoothY, [-0.5, 0.5], [5, -5]);
  const glareBackground = useMotionTemplate`radial-gradient(240px circle at ${pointerPxX}px ${pointerPxY}px, rgba(255, 250, 236, 0.22), transparent 72%)`;

  const hoverScale = !reducedMotion && isHovered ? 1.045 : 1;
  const entryScale = reducedMotion ? 1 : isDesktop ? 1.1 : isTablet ? 1.07 : 1.04;
  const revealClipStart = isTablet ? 'inset(100% 0% 0% 0%)' : 'inset(22% 0% 0% 0%)';
  const revealDuration = isDesktop ? 1.15 : isTablet ? 1.0 : 0.75;
  const parallaxActive = !reducedMotion && isTablet;

  return (
    <motion.div
      initial={
        reducedMotion
          ? false
          : {
              clipPath: revealClipStart,
              opacity: isTablet ? 1 : 0,
            }
      }
      animate={
        reducedMotion || hasEntered
          ? {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
            }
          : {
              clipPath: revealClipStart,
              opacity: isTablet ? 1 : 0,
            }
      }
      transition={{
        duration: reducedMotion ? 0.01 : revealDuration,
        ease: EDITORIAL_EASE,
      }}
      className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] bg-[#F1EFE4]"
    >
      {/* Oversized vertical bleed frame prevents blank edges during ±14px scroll parallax */}
      <motion.div
        style={{ y: parallaxActive ? parallaxY : 0 }}
        className="absolute inset-x-0 -top-[7%] h-[114%] w-full will-change-transform"
      >
        <motion.div
          initial={reducedMotion ? false : { scale: entryScale }}
          animate={reducedMotion || hasEntered ? { scale: 1 } : { scale: entryScale }}
          transition={{
            duration: reducedMotion ? 0.01 : revealDuration,
            ease: EDITORIAL_EASE,
          }}
          className="h-full w-full will-change-transform"
        >
          <motion.img
            src={src}
            alt={alt}
            loading="eager"
            decoding="async"
            style={tiltEnabled ? { x: imgPanX, y: imgPanY } : undefined}
            animate={{ scale: hoverScale }}
            transition={{ scale: { duration: 0.45, ease: EDITORIAL_EASE } }}
            className="h-full w-full object-cover object-center will-change-transform"
          />
        </motion.div>
      </motion.div>

      {tiltEnabled && (
        <motion.div
          aria-hidden="true"
          style={{ background: glareBackground }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.24 }}
          className="pointer-events-none absolute inset-0 z-10"
        />
      )}
    </motion.div>
  );
}

/**
 * Adds a restrained magnetic pull (~3px) on desktop hover for editorial CTAs.
 */
function MagneticButtonWrap({
  children,
  enabled,
}: {
  children: React.ReactNode;
  enabled: boolean;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);
  const smoothX = useSpring(offsetX, { stiffness: 260, damping: 20, mass: 0.45 });
  const smoothY = useSpring(offsetY, { stiffness: 260, damping: 20, mass: 0.45 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || e.pointerType === 'touch' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    offsetX.set(relX * 7);
    offsetY.set(relY * 5);
  };

  const handlePointerLeave = () => {
    offsetX.set(0);
    offsetY.set(0);
  };

  if (!enabled) {
    return <div>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{ x: smoothX, y: smoothY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="inline-block will-change-transform"
    >
      {children}
    </motion.div>
  );
}

export function SignatureCollectionSection() {
  const signature = COLLECTIONS[0];
  const sectionRef = React.useRef<HTMLElement>(null);

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 640px)');

  const inView = useInView(sectionRef, { once: true, amount: 0.22 });
  const [ioUnsupported] = React.useState(
    () => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined'
  );
  const hasEntered = reducedMotion || ioUnsupported || inView;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const parallaxMax = isDesktop ? 14 : isTablet ? 8 : 0;
  const rawParallaxY = useTransform(scrollYProgress, [0, 1], [-parallaxMax, parallaxMax]);
  const smoothParallaxY = useSpring(rawParallaxY, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  const splitOffset = reducedMotion ? 0 : isDesktop ? 30 : isTablet ? 14 : 0;
  const staggerStep = isTablet ? 0.12 : 0.08;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="heritage-chanderi-heading"
      className="overflow-x-clip py-12 sm:py-16 lg:py-20 bg-white border-y border-border"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Coordinated Split-Screen Entry + 3D Showcase + Clip-Path Reveal + Parallax */}
          <motion.div
            className="lg:col-span-7 will-change-transform"
            initial={reducedMotion ? false : { x: -splitOffset, opacity: isTablet ? 1 : 0 }}
            animate={
              hasEntered
                ? { x: 0, opacity: 1 }
                : { x: -splitOffset, opacity: isTablet ? 1 : 0 }
            }
            transition={{
              duration: reducedMotion ? 0.01 : isDesktop ? 1.1 : 0.85,
              ease: EDITORIAL_EASE,
            }}
          >
            <Link
              to={`/collection/${signature.slug}`}
              aria-label={`Explore ${signature.name}`}
              className="group block rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
            >
              <InteractiveCard variant="editorial" cursorLabel="View Collection">
                <EditorialCampaignMedia
                  src={signature.image}
                  alt={signature.name}
                  hasEntered={hasEntered}
                  reducedMotion={reducedMotion}
                  isDesktop={isDesktop}
                  isTablet={isTablet}
                  parallaxY={smoothParallaxY}
                />
              </InteractiveCard>
            </Link>
          </motion.div>

          {/* Right Column: Coordinated Split-Screen Entry + Staggered Editorial Copy */}
          <motion.div
            className="lg:col-span-5 space-y-5 will-change-transform"
            initial={reducedMotion ? false : { x: splitOffset }}
            animate={hasEntered ? { x: 0 } : { x: splitOffset }}
            transition={{
              duration: reducedMotion ? 0.01 : isDesktop ? 1.0 : 0.75,
              ease: EDITORIAL_EASE,
            }}
          >
            {/* 1. Collection Label */}
            <motion.p
              className="typo-label text-xs text-brand-secondary"
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={hasEntered ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.6,
                delay: reducedMotion ? 0 : staggerStep * 0.8,
                ease: EDITORIAL_EASE,
              }}
            >
              {signature.tagline}
            </motion.p>

            {/* 2. Main Heading (line-masked slide reveal without splitting words/letters) */}
            <h2
              id="heritage-chanderi-heading"
              className="typo-heading text-[32px] sm:text-[40px] lg:text-[44px] text-ink"
            >
              <span className="block overflow-hidden py-1 -my-1">
                <motion.span
                  className="block will-change-transform"
                  initial={reducedMotion ? false : { y: '105%', opacity: 0.15 }}
                  animate={
                    hasEntered ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0.15 }
                  }
                  transition={{
                    duration: reducedMotion ? 0.01 : 0.8,
                    delay: reducedMotion ? 0 : staggerStep * 1.8,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  {signature.name}
                </motion.span>
              </span>
            </h2>

            {/* 3. Description */}
            <motion.p
              className="typo-body text-sm sm:text-base text-ink-secondary"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={hasEntered ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.65,
                delay: reducedMotion ? 0 : staggerStep * 2.9,
                ease: EDITORIAL_EASE,
              }}
            >
              {signature.description}
            </motion.p>

            {/* 4 & 5. Primary & Secondary CTAs */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
                animate={
                  hasEntered
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 14, scale: 0.97 }
                }
                transition={{
                  duration: reducedMotion ? 0.01 : 0.55,
                  delay: reducedMotion ? 0 : staggerStep * 4.0,
                  ease: EDITORIAL_EASE,
                }}
              >
                <MagneticButtonWrap enabled={!reducedMotion && isDesktop}>
                  <Button
                    asChild
                    variant="primary"
                    size="lg"
                    className="group/primary transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(38,63,18,0.45)]"
                  >
                    <Link to={`/collection/${signature.slug}`}>
                      <span>{signature.ctaText}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="w-4 h-4 transition-transform duration-300 ease-out group-hover/primary:translate-x-1"
                      />
                    </Link>
                  </Button>
                </MagneticButtonWrap>
              </motion.div>

              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
                animate={
                  hasEntered
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 12, scale: 0.97 }
                }
                transition={{
                  duration: reducedMotion ? 0.01 : 0.55,
                  delay: reducedMotion ? 0 : staggerStep * 5.0,
                  ease: EDITORIAL_EASE,
                }}
              >
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="group/secondary border-brand-green/75 hover:border-brand-green hover:bg-brand-green/[0.07] hover:text-brand-green transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_10px_20px_-12px_rgba(38,63,18,0.22)]"
                >
                  <Link to="/shop?collection=heritage-chanderi">Browse Pieces</Link>
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
