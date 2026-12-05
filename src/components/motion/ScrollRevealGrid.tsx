import * as React from 'react';
import {
  motion,
  useAnimationControls,
  useInView,
  type AnimationControls,
} from 'framer-motion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

export const CARD_EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export type ScrollRevealPreset =
  | 'luxury-grid'
  | 'editorial-grid'
  | 'product-grid'
  | 'category-grid'
  | 'featured-grid';

interface PresetConfig {
  duration: number;
  staggerSec: number;
  initialY: number;
  initialScale: number;
  alternating: boolean;
  entryAmount: number;
}

const PRESET_MAP: Record<ScrollRevealPreset, PresetConfig> = {
  'luxury-grid': {
    duration: 0.72,
    staggerSec: 0.11,
    initialY: 22,
    initialScale: 0.975,
    alternating: false,
    entryAmount: 0.2,
  },
  'editorial-grid': {
    duration: 0.78,
    staggerSec: 0.12,
    initialY: 24,
    initialScale: 0.97,
    alternating: true,
    entryAmount: 0.2,
  },
  'product-grid': {
    duration: 0.68,
    staggerSec: 0.1,
    initialY: 24,
    initialScale: 0.97,
    alternating: false,
    entryAmount: 0.18,
  },
  'category-grid': {
    duration: 0.74,
    staggerSec: 0.105,
    initialY: 24,
    initialScale: 0.97,
    alternating: false,
    entryAmount: 0.18,
  },
  'featured-grid': {
    duration: 0.76,
    staggerSec: 0.12,
    initialY: 24,
    initialScale: 0.97,
    alternating: false,
    entryAmount: 0.2,
  },
};

interface ScrollRevealContextValue {
  controls: AnimationControls;
  initialState: 'hidden' | 'visible';
  animateTarget: 'visible' | AnimationControls;
  reducedMotion: boolean;
  isDesktop: boolean;
  isTablet: boolean;
  presetConfig: PresetConfig;
  itemCount: number;
}

const ScrollRevealContext = React.createContext<ScrollRevealContextValue | null>(null);

export function useScrollRevealContext() {
  return React.useContext(ScrollRevealContext);
}

export interface ScrollRevealGridProps {
  children: React.ReactNode;
  preset?: ScrollRevealPreset;
  className?: string;
  itemCount?: number;
  /** Changing this key (e.g. product IDs on filter/sort/page change) replays newly loaded cards cleanly */
  itemsKey?: string;
  replayOnReentry?: boolean;
}

/**
 * Centralized viewport-triggered grid controller.
 * Manages replayable dual-observer hysteresis (triggers at ~20% entry, resets silently only after
 * exiting 100% off-screen), staggered entrance presets, dynamic filter/sort resets, and reduced motion.
 */
export function ScrollRevealGrid({
  children,
  preset = 'product-grid',
  className,
  itemCount = 4,
  itemsKey,
  replayOnReentry = true,
}: ScrollRevealGridProps) {
  const gridRef = React.useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();
  const isActiveRef = React.useRef(false);
  const prevItemsKeyRef = React.useRef<string | undefined>(itemsKey);

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 640px)');

  const presetConfig = PRESET_MAP[preset];
  const [ioUnsupported] = React.useState(
    () => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined'
  );

  // Clamp entry threshold for long grids (>8 items) or narrow mobile viewports so tall catalogs always trigger reliably
  const effectiveEntryAmount =
    itemCount > 8 ? 0.05 : isTablet ? presetConfig.entryAmount : Math.min(0.12, presetConfig.entryAmount);

  const isInEntryZone = useInView(gridRef, {
    once: !replayOnReentry,
    amount: effectiveEntryAmount,
  });
  const isAnyPartVisible = useInView(gridRef, {
    once: false,
    amount: 'some',
  });

  React.useEffect(() => {
    if (reducedMotion || ioUnsupported) {
      isActiveRef.current = true;
      controls.set('visible');
      return;
    }

    if (isInEntryZone && !isActiveRef.current) {
      isActiveRef.current = true;
      controls.start('visible');
    } else if (replayOnReentry && !isAnyPartVisible && isActiveRef.current) {
      isActiveRef.current = false;
      controls.stop();
      controls.set('hidden');
    }
  }, [isInEntryZone, isAnyPartVisible, replayOnReentry, reducedMotion, ioUnsupported, controls]);

  // Animate newly loaded/filtered/sorted items when dataset changes while grid is visible
  React.useEffect(() => {
    if (itemsKey === undefined || itemsKey === prevItemsKeyRef.current) return;
    prevItemsKeyRef.current = itemsKey;

    if (reducedMotion || ioUnsupported) {
      controls.set('visible');
      return;
    }

    if (isActiveRef.current || isInEntryZone) {
      isActiveRef.current = true;
      controls.stop();
      controls.set('hidden');
      const raf = window.requestAnimationFrame(() => {
        controls.start('visible');
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [itemsKey, reducedMotion, ioUnsupported, isInEntryZone, controls]);

  const initialState: 'hidden' | 'visible' =
    reducedMotion || ioUnsupported ? 'visible' : 'hidden';
  const animateTarget: 'visible' | AnimationControls =
    reducedMotion || ioUnsupported ? 'visible' : controls;

  const ctxValue = React.useMemo<ScrollRevealContextValue>(
    () => ({
      controls,
      initialState,
      animateTarget,
      reducedMotion,
      isDesktop,
      isTablet,
      presetConfig,
      itemCount,
    }),
    [controls, initialState, animateTarget, reducedMotion, isDesktop, isTablet, presetConfig, itemCount]
  );

  return (
    <ScrollRevealContext.Provider value={ctxValue}>
      <div ref={gridRef} className={cn('overflow-x-clip', className)}>
        {children}
      </div>
    </ScrollRevealContext.Provider>
  );
}

export interface ScrollRevealItemProps {
  children: React.ReactNode;
  index: number;
  className?: string;
  /** Optional index-aware context propagation for nested image masks */
  dataTestId?: string;
}

const ScrollRevealItemIndexContext = React.createContext<number>(0);

export function ScrollRevealItem({
  children,
  index,
  className,
  dataTestId,
}: ScrollRevealItemProps) {
  const ctx = useScrollRevealContext();

  const reducedMotion = ctx?.reducedMotion ?? false;
  const isDesktop = ctx?.isDesktop ?? true;
  const isTablet = ctx?.isTablet ?? true;
  const cfg = ctx?.presetConfig ?? PRESET_MAP['product-grid'];
  const total = ctx?.itemCount ?? 4;

  // Responsive travel dampening on tablet & mobile
  const yMag = reducedMotion ? 0 : isDesktop ? cfg.initialY : isTablet ? cfg.initialY * 0.72 : 14;
  // Alternating upward/downward entrance reserved cleanly for editorial-grid preset on tablet+
  const initialY =
    cfg.alternating && isTablet ? (index % 2 === 0 ? yMag : -yMag) : yMag;
  const initialScale = reducedMotion ? 1 : isTablet ? cfg.initialScale : 0.985;

  // Keep staggered rhythm brisk for multi-row catalog grids (>8 items) so filtering/sorting feels responsive
  const cappedIndex =
    total > 8 ? (index % 4) * 0.65 + Math.min(Math.floor(index / 4), 2) * 0.75 : index;
  const delay = reducedMotion ? 0 : cappedIndex * (isTablet ? cfg.staggerSec : cfg.staggerSec * 0.65);

  const initial = ctx ? ctx.initialState : reducedMotion ? 'visible' : 'hidden';
  const animate = ctx ? ctx.animateTarget : 'visible';

  return (
    <ScrollRevealItemIndexContext.Provider value={index}>
      <motion.div
        data-reveal-index={index}
        data-testid={dataTestId}
        initial={initial}
        animate={animate}
        variants={{
          hidden: {
            opacity: 0,
            y: initialY,
            scale: initialScale,
          },
          visible: {
            opacity: 1,
            y: 0,
            scale: 1,
          },
        }}
        transition={{
          duration: reducedMotion ? 0.01 : isTablet ? cfg.duration : cfg.duration * 0.75,
          delay,
          ease: CARD_EDITORIAL_EASE,
        }}
        className={cn('h-full will-change-transform', className)}
      >
        {children}
      </motion.div>
    </ScrollRevealItemIndexContext.Provider>
  );
}

export interface ImageRevealMaskProps {
  children: React.ReactNode;
  aspectClassName?: string;
  className?: string;
  /** Optional explicit stagger index when not inside ScrollRevealItem */
  index?: number;
}

/**
 * Reusable bottom-to-top clipping mask + 1.08 -> 1.00 image settle coordinated
 * with parent ScrollRevealGrid controls for category, occasion, and editorial cards.
 */
export function ImageRevealMask({
  children,
  aspectClassName = 'aspect-[4/5]',
  className,
  index: explicitIndex,
}: ImageRevealMaskProps) {
  const ctx = useScrollRevealContext();
  const contextIndex = React.useContext(ScrollRevealItemIndexContext);
  const index = explicitIndex ?? contextIndex;

  const reducedMotion = ctx?.reducedMotion ?? false;
  const isTablet = ctx?.isTablet ?? true;
  const cfg = ctx?.presetConfig ?? PRESET_MAP['category-grid'];
  const total = ctx?.itemCount ?? 4;

  const cappedIndex = total > 8 ? index % 4 + Math.min(Math.floor(index / 4), 2) * 1.4 : index;
  const delay = reducedMotion ? 0 : cappedIndex * (isTablet ? cfg.staggerSec * 0.85 : 0.05);
  const clipStart = isTablet ? 'inset(100% 0% 0% 0%)' : 'inset(18% 0% 0% 0%)';
  const duration = reducedMotion ? 0.01 : isTablet ? 0.92 : 0.65;

  const initial = ctx ? ctx.initialState : reducedMotion ? 'visible' : 'hidden';
  const animate = ctx ? ctx.animateTarget : 'visible';

  return (
    <motion.div
      initial={initial}
      animate={animate}
      variants={{
        hidden: {
          clipPath: clipStart,
        },
        visible: {
          clipPath: 'inset(0% 0% 0% 0%)',
        },
      }}
      transition={{
        duration,
        delay,
        ease: CARD_EDITORIAL_EASE,
      }}
      className={cn('relative w-full overflow-hidden bg-[#F1EFE4]', aspectClassName, className)}
    >
      <motion.div
        initial={initial}
        animate={animate}
        variants={{
          hidden: { scale: reducedMotion ? 1 : isTablet ? 1.08 : 1.04 },
          visible: { scale: 1 },
        }}
        transition={{
          duration: reducedMotion ? 0.01 : duration + 0.08,
          delay,
          ease: CARD_EDITORIAL_EASE,
        }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
