import * as React from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { COLLECTIONS } from '@/data/catalog';
import { Button } from '@/components/ui/Button';
import { InteractiveCard } from '@/components/ui/InteractiveCard';
import {
  EDITORIAL_EASE,
  EditorialCampaignMedia,
  MagneticButtonWrap,
} from '@/components/home/EditorialScrollPrimitives';
import { useMediaQuery } from '@/hooks/useMediaQuery';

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
                  aspectClassName="aspect-[16/10]"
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
