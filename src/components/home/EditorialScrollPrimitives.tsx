import * as React from 'react';
import {
  motion,
  useAnimationControls,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type AnimationControls,
} from 'framer-motion';
import { use3DCard } from '@/components/ui/InteractiveCard';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export interface ReplayableEditorialScrollOptions {
  entryAmount?: number;
  desktopParallax?: number;
  tabletParallax?: number;
}

/**
 * Shared scroll-replay controller for split-screen editorial campaign sections.
 * Triggers entrance animations at ~25% visibility (never `once: true`) and resets cleanly
 * only after the section exits 100% off-screen (`amount: 'some'`) to prevent exit flicker.
 */
export function useReplayableEditorialScroll(
  sectionRef: React.RefObject<HTMLElement | null>,
  {
    entryAmount = 0.25,
    desktopParallax = 14,
    tabletParallax = 8,
  }: ReplayableEditorialScrollOptions = {}
) {
  const controls = useAnimationControls();
  const isActiveRef = React.useRef(false);

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 640px)');

  const isInEntryZone = useInView(sectionRef, { once: false, amount: entryAmount });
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

  const parallaxMax = isDesktop ? desktopParallax : isTablet ? tabletParallax : 0;
  const rawParallaxY = useTransform(scrollYProgress, [0, 1], [-parallaxMax, parallaxMax]);
  const smoothParallaxY = useSpring(rawParallaxY, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  const splitOffset = reducedMotion ? 0 : isDesktop ? 30 : isTablet ? 14 : 0;
  const staggerStep = isTablet ? 0.12 : 0.08;
  const initialState: 'visible' | 'hidden' =
    reducedMotion || ioUnsupported ? 'visible' : 'hidden';
  const animateTarget: 'visible' | AnimationControls =
    reducedMotion || ioUnsupported ? 'visible' : controls;

  return {
    controls,
    smoothParallaxY,
    reducedMotion,
    isDesktop,
    isTablet,
    splitOffset,
    staggerStep,
    initialState,
    animateTarget,
  };
}

export interface EditorialCampaignMediaProps {
  src: string;
  alt: string;
  aspectClassName?: string;
  hasEntered?: boolean;
  controls?: AnimationControls;
  reducedMotion: boolean;
  isDesktop: boolean;
  isTablet: boolean;
  parallaxY: ReturnType<typeof useSpring>;
}

/**
 * Shared editorial campaign media frame supporting:
 * 1. Bottom-to-top clip-path unveiling & 1.10 -> 1.00 settle scale via variants (supports single or replayable controls).
 * 2. Scroll-linked vertical parallax inside an oversized layer (prevents blank edges).
 * 3. Preserved InteractiveCard 3D cursor zoom/pan and radial glare feedback.
 */
export function EditorialCampaignMedia({
  src,
  alt,
  aspectClassName = 'aspect-[16/10]',
  hasEntered = false,
  controls,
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

  const animateState = controls ?? (reducedMotion || hasEntered ? 'visible' : 'hidden');
  const initialState = reducedMotion ? 'visible' : 'hidden';

  return (
    <motion.div
      initial={initialState}
      animate={animateState}
      variants={{
        hidden: {
          clipPath: revealClipStart,
          opacity: isTablet ? 1 : 0,
        },
        visible: {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
        },
      }}
      transition={{
        duration: reducedMotion ? 0.01 : revealDuration,
        ease: EDITORIAL_EASE,
      }}
      className={cn('relative w-full overflow-hidden rounded-[4px] bg-[#F1EFE4]', aspectClassName)}
    >
      {/* Oversized vertical bleed frame prevents blank edges during scroll parallax */}
      <motion.div
        style={{ y: parallaxActive ? parallaxY : 0 }}
        className="absolute inset-x-0 -top-[7%] h-[114%] w-full will-change-transform"
      >
        <motion.div
          initial={initialState}
          animate={animateState}
          variants={{
            hidden: { scale: entryScale },
            visible: { scale: 1 },
          }}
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
export function MagneticButtonWrap({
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
