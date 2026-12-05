import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useAnimationControls,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { COLLECTIONS } from '@/data/catalog';
import { Button } from '@/components/ui/Button';
import { InteractiveCard } from '@/components/ui/InteractiveCard';
import {
  EDITORIAL_EASE,
  EditorialCampaignMedia,
} from '@/components/home/EditorialScrollPrimitives';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const RTW_QUICK_LINKS = [
  { label: 'Kurta & Palazzo Sets', to: '/category/ready-to-wear?style=palazzo' },
  { label: 'Tailored Smart Workwear', to: '/category/smart-collection' },
  { label: 'Breathable Linen Co-ords', to: '/category/ready-to-wear?style=linen' },
];

export function ReadyToWearSection() {
  const rtw = COLLECTIONS[1];
  const sectionRef = React.useRef<HTMLElement>(null);
  const controls = useAnimationControls();
  const isActiveRef = React.useRef(false);

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 640px)');

  // Dual-observer hysteresis: enter at >=25% visible, reset only after leaving 100% off-screen (0% flicker)
  const isInEntryZone = useInView(sectionRef, { once: false, amount: 0.25 });
  const isAnyPartVisible = useInView(sectionRef, { once: false, amount: 'some' });

  const [ioUnsupported] = React.useState(
    () => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined'
  );

  React.useEffect(() => {
    if (reducedMotion || ioUnsupported) {
      isActiveRef.current = true;
      controls.set('visible');
      return;
    }

    if (isInEntryZone && !isActiveRef.current) {
      isActiveRef.current = true;
      controls.set('hidden');
      controls.start('visible');
    } else if (!isAnyPartVisible && isActiveRef.current) {
      isActiveRef.current = false;
      controls.stop();
      controls.set('hidden');
    }
  }, [isInEntryZone, isAnyPartVisible, reducedMotion, ioUnsupported, controls]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const parallaxMax = isDesktop ? 13 : isTablet ? 8 : 0;
  const rawParallaxY = useTransform(scrollYProgress, [0, 1], [-parallaxMax, parallaxMax]);
  const smoothParallaxY = useSpring(rawParallaxY, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  const splitOffset = reducedMotion ? 0 : isDesktop ? 30 : isTablet ? 14 : 0;
  const staggerStep = isTablet ? 0.12 : 0.08;
  const initialState = reducedMotion || ioUnsupported ? 'visible' : 'hidden';
  const animateTarget = reducedMotion || ioUnsupported ? 'visible' : controls;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="ready-to-wear-heading"
      className="overflow-x-clip py-12 sm:py-16 lg:py-20 bg-white border-y border-border"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Side: Coordinated Split-Screen Entry + Staggered Editorial Copy & Links */}
          <motion.div
            className="lg:col-span-5 order-2 lg:order-1 space-y-5 will-change-transform"
            initial={initialState}
            animate={animateTarget}
            variants={{
              hidden: { x: -splitOffset },
              visible: { x: 0 },
            }}
            transition={{
              duration: reducedMotion ? 0.01 : isDesktop ? 1.0 : 0.75,
              ease: EDITORIAL_EASE,
            }}
          >
            {/* 1. MODERN SILHOUETTES Label */}
            <motion.p
              className="typo-label text-xs text-brand-secondary"
              initial={initialState}
              animate={animateTarget}
              variants={{
                hidden: { opacity: 0, y: 14 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.6,
                delay: reducedMotion ? 0 : staggerStep * 0.7,
                ease: EDITORIAL_EASE,
              }}
            >
              {rtw.tagline}
            </motion.p>

            {/* 2. Effortless Ready to Wear Heading (masked line reveal, single unbroken heading text) */}
            <h2
              id="ready-to-wear-heading"
              className="typo-heading text-[32px] sm:text-[40px] lg:text-[44px] text-ink"
            >
              <span className="block overflow-hidden py-1 -my-1">
                <motion.span
                  className="block will-change-transform"
                  initial={initialState}
                  animate={animateTarget}
                  variants={{
                    hidden: { y: '105%', opacity: 0.15 },
                    visible: { y: '0%', opacity: 1 },
                  }}
                  transition={{
                    duration: reducedMotion ? 0.01 : 0.8,
                    delay: reducedMotion ? 0 : staggerStep * 1.7,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  {rtw.name}
                </motion.span>
              </span>
            </h2>

            {/* 3. Supporting Description */}
            <motion.p
              className="typo-body text-sm sm:text-base text-ink-secondary"
              initial={initialState}
              animate={animateTarget}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.65,
                delay: reducedMotion ? 0 : staggerStep * 2.8,
                ease: EDITORIAL_EASE,
              }}
            >
              {rtw.description}
            </motion.p>

            {/* 4. Sequential Category Links with Refined Hover Transitions */}
            <ul className="divide-y divide-border border-y border-border">
              {RTW_QUICK_LINKS.map((link, idx) => (
                <motion.li
                  key={link.label}
                  initial={initialState}
                  animate={animateTarget}
                  variants={{
                    hidden: { opacity: 0, y: 12 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  transition={{
                    duration: reducedMotion ? 0.01 : 0.5,
                    delay: reducedMotion ? 0 : staggerStep * (3.8 + idx * 0.85),
                    ease: EDITORIAL_EASE,
                  }}
                >
                  <Link
                    to={link.to}
                    className="group/rtwlink py-3 px-0 border-l-2 border-transparent flex items-center justify-between font-sans text-sm font-medium text-ink transition-all duration-300 ease-out hover:border-brand-green hover:bg-brand-green/[0.03] hover:pl-2.5 hover:pr-1 hover:text-brand-green"
                  >
                    <span className="transition-transform duration-300 ease-out group-hover/rtwlink:translate-x-1">
                      {link.label}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="w-4 h-4 text-brand-green transition-transform duration-300 ease-out group-hover/rtwlink:translate-x-1.5"
                    />
                  </Link>
                </motion.li>
              ))}
            </ul>

            {/* 5. Primary CTA enters last */}
            <motion.div
              className="pt-1"
              initial={initialState}
              animate={animateTarget}
              variants={{
                hidden: { opacity: 0, y: 14, scale: 0.97 },
                visible: { opacity: 1, y: 0, scale: 1 },
              }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.55,
                delay: reducedMotion ? 0 : staggerStep * 6.5,
                ease: EDITORIAL_EASE,
              }}
            >
              <Button
                asChild
                variant="primary"
                size="lg"
                className="group/rtwcta transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(38,63,18,0.45)]"
              >
                <Link to="/category/ready-to-wear">
                  <span>{rtw.ctaText}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="w-4 h-4 transition-transform duration-300 ease-out group-hover/rtwcta:translate-x-1"
                  />
                </Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Right Side: Lookbook Image with Split-Screen Entry + 3D Showcase + Clip-Path Reveal + Parallax */}
          <motion.div
            className="lg:col-span-7 order-1 lg:order-2 will-change-transform"
            initial={initialState}
            animate={animateTarget}
            variants={{
              hidden: { x: splitOffset, opacity: isTablet ? 1 : 0 },
              visible: { x: 0, opacity: 1 },
            }}
            transition={{
              duration: reducedMotion ? 0.01 : isDesktop ? 1.1 : 0.85,
              ease: EDITORIAL_EASE,
            }}
          >
            <Link
              to="/category/ready-to-wear"
              aria-label={`Explore ${rtw.name}`}
              className="group block rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
            >
              <InteractiveCard variant="editorial" cursorLabel="View Collection">
                <EditorialCampaignMedia
                  src={rtw.image}
                  alt={rtw.name}
                  aspectClassName="aspect-[4/3]"
                  controls={controls}
                  reducedMotion={reducedMotion}
                  isDesktop={isDesktop}
                  isTablet={isTablet}
                  parallaxY={smoothParallaxY}
                />
              </InteractiveCard>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
