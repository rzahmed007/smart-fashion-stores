import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  MoveHorizontal,
  Pause,
  Play,
  ShoppingBag,
} from 'lucide-react';
import { catalogService } from '@/services/catalogService';
import type { Product } from '@/types';
import { useUIStore } from '@/store/useUIStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Button } from '@/components/ui/Button';
import { RailGarmentHanger } from '@/components/home/RailGarmentHanger';
import { calculateDiscountPercent, formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';

export interface ClothingRailHeroProps {
  products?: Product[];
  eyebrow?: string;
  headline?: string;
  description?: string;
  ctaLabel?: string;
  ctaTo?: string;
  secondaryCtaLabel?: string;
  secondaryCtaTo?: string;
}

const DEFAULT_COPY = {
  eyebrow: 'The Art of Indian Craftsmanship',
  headline: 'Tradition, Woven Into Every Detail.',
  description:
    'Discover thoughtfully crafted ethnic ensembles, where timeless Indian artistry meets contemporary elegance.',
  ctaLabel: 'Explore the Collection',
  ctaTo: '/shop',
  secondaryCtaLabel: 'Signature Edit',
  secondaryCtaTo: '/collection/heritage-chanderi',
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function ClothingRailHero({
  products: propProducts,
  eyebrow = DEFAULT_COPY.eyebrow,
  headline = DEFAULT_COPY.headline,
  description = DEFAULT_COPY.description,
  ctaLabel = DEFAULT_COPY.ctaLabel,
  ctaTo = DEFAULT_COPY.ctaTo,
  secondaryCtaLabel = DEFAULT_COPY.secondaryCtaLabel,
  secondaryCtaTo = DEFAULT_COPY.secondaryCtaTo,
}: ClothingRailHeroProps) {
  const railProducts = useMemo(
    () =>
      propProducts && propProducts.length > 0
        ? propProducts
        : catalogService.getHeroRailProducts(7),
    [propProducts]
  );

  // Start on Maharani Emerald Chanderi Anarkali Set (index 3) so left & right neighbors frame it
  const initialIndex = useMemo(
    () => Math.min(Math.floor(railProducts.length / 2), Math.max(0, railProducts.length - 1)),
    [railProducts.length]
  );

  const [activeIndex, setActiveIndex] = useState<number>(initialIndex);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedColors, setSelectedColors] = useState<Record<string, number>>({});
  const [dragNudgeX, setDragNudgeX] = useState<number>(0);

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 640px)');

  const [isUserPaused, setIsUserPaused] = useState<boolean>(false);
  const [isInteracting, setIsInteracting] = useState<boolean>(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );

  const openQuickShop = useUIStore((s) => s.openQuickShop);
  const { productIds: wishlistIds, toggleWishlist } = useWishlistStore();

  // 60fps per-hanger pendulum physics state (no React re-renders per frame)
  const swingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const anglesRef = useRef<number[]>([]);
  const velocitiesRef = useRef<number[]>([]);
  const activeIndexRef = useRef<number>(activeIndex);
  activeIndexRef.current = activeIndex;

  // Pointer drag state for physical rail grabbing & momentum scrubbing
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    stepAccum: number;
    didDrag: boolean;
    axisLocked: 'x' | 'y' | null;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    stepAccum: 0,
    didDrag: false,
    axisLocked: null,
  });

  // Sync physics array lengths if product count changes
  useEffect(() => {
    const len = railProducts.length;
    anglesRef.current = Array.from({ length: len }, (_, i) => anglesRef.current[i] ?? 0);
    velocitiesRef.current = Array.from({ length: len }, (_, i) => velocitiesRef.current[i] ?? 0);
  }, [railProducts.length]);

  useEffect(() => {
    setActiveIndex((prev) => {
      if (railProducts.length === 0) return 0;
      return prev >= railProducts.length ? initialIndex : prev;
    });
  }, [railProducts.length, initialIndex]);

  // Tab visibility listener
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Helper to impart a realistic swing impulse to a garment + gentle cascade to neighbors
  const impulseGarment = useCallback(
    (index: number, strength: number) => {
      if (reducedMotion) return;
      const len = railProducts.length;
      if (index < 0 || index >= len) return;
      velocitiesRef.current[index] = (velocitiesRef.current[index] ?? 0) + strength;
      if (index - 1 >= 0) {
        velocitiesRef.current[index - 1] =
          (velocitiesRef.current[index - 1] ?? 0) + strength * 0.32;
      }
      if (index + 1 < len) {
        velocitiesRef.current[index + 1] =
          (velocitiesRef.current[index + 1] ?? 0) + strength * 0.32;
      }
    },
    [railProducts.length, reducedMotion]
  );

  // Continuous subtle pendulum sway + spring damping animation loop
  useEffect(() => {
    if (reducedMotion || isTabHidden || railProducts.length === 0) {
      swingRefs.current.forEach((el) => {
        if (el) el.style.transform = 'rotateZ(0deg)';
      });
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const t = now / 1000;

      const stiffness = 24;
      const damping = 4.2;

      for (let i = 0; i < railProducts.length; i++) {
        const el = swingRefs.current[i];
        if (!el) continue;

        const angle = anglesRef.current[i] ?? 0;
        const vel = velocitiesRef.current[i] ?? 0;

        // Spring restoring torque back to vertical rest
        const accel = -stiffness * angle - damping * vel;
        const nextVel = vel + accel * dt;
        const nextAngle = clamp(angle + nextVel * dt, -16, 16);

        anglesRef.current[i] = nextAngle;
        velocitiesRef.current[i] = nextVel;

        // Very gentle ambient boutique air drift (stronger subtlety on idle)
        const ambientAmp = i === activeIndexRef.current ? 0.35 : 0.6;
        const ambient = Math.sin(t * 1.15 + i * 0.92) * ambientAmp;

        el.style.transform = `rotateZ(${(nextAngle + ambient).toFixed(3)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, isTabHidden, railProducts.length]);

  // Luxury showcase autoplay (pauses on user interaction, hover/focus, hidden tab, or reduced motion)
  const shouldAutoplay =
    railProducts.length > 1 && !reducedMotion && !isUserPaused && !isInteracting && !isTabHidden;

  useEffect(() => {
    if (!shouldAutoplay) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % railProducts.length;
        impulseGarment(next, next > prev ? -14 : 14);
        return next;
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [shouldAutoplay, railProducts.length, impulseGarment]);

  const selectGarment = useCallback(
    (index: number, pauseAutoplay = true) => {
      if (dragStateRef.current.didDrag) {
        dragStateRef.current.didDrag = false;
        return;
      }
      if (railProducts.length === 0) return;
      const normalized =
        ((index % railProducts.length) + railProducts.length) % railProducts.length;
      if (normalized !== activeIndex) {
        const dir = normalized > activeIndex ? -1 : 1;
        impulseGarment(normalized, dir * 18);
        impulseGarment(activeIndex, -dir * 9);
      } else {
        impulseGarment(normalized, 10);
      }
      setActiveIndex(normalized);
      if (pauseAutoplay) {
        setIsUserPaused(true);
      }
    },
    [activeIndex, impulseGarment, railProducts.length]
  );

  const handlePrev = useCallback(() => {
    const next = (activeIndex - 1 + railProducts.length) % railProducts.length;
    impulseGarment(next, 18);
    setActiveIndex(next);
    setIsUserPaused(true);
  }, [activeIndex, impulseGarment, railProducts.length]);

  const handleNext = useCallback(() => {
    const next = (activeIndex + 1) % railProducts.length;
    impulseGarment(next, -18);
    setActiveIndex(next);
    setIsUserPaused(true);
  }, [activeIndex, impulseGarment, railProducts.length]);

  const handleHoverStart = useCallback(
    (idx: number) => {
      setHoveredIndex(idx);
      if (idx !== activeIndex) {
        const dir = idx < activeIndex ? 1 : -1;
        impulseGarment(idx, dir * 8);
      }
    },
    [activeIndex, impulseGarment]
  );

  const handleHoverEnd = useCallback(() => {
    setHoveredIndex(null);
  }, []);

  // Grab & horizontal drag scrubbing across the clothing rail
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      stepAccum: 0,
      didDrag: false,
      axisLocked: null,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active) return;

    const totalDx = e.clientX - st.startX;
    const totalDy = e.clientY - st.startY;

    if (!st.axisLocked) {
      if (Math.abs(totalDx) < 7 && Math.abs(totalDy) < 7) return;
      if (Math.abs(totalDy) > Math.abs(totalDx) * 1.15) {
        // Vertical scroll intent: release drag immediately
        st.active = false;
        st.axisLocked = 'y';
        return;
      }
      st.axisLocked = 'x';
      st.didDrag = true;
      setIsUserPaused(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures on synthetic events
      }
    }

    if (st.axisLocked !== 'x') return;

    const now = performance.now();
    const dt = Math.max(8, now - st.lastTime);
    const dx = e.clientX - st.lastX;
    st.lastX = e.clientX;
    st.lastTime = now;
    st.stepAccum += dx;

    // Velocity-coupled swing physics on active + neighboring garments
    const vx = (dx / dt) * 16;
    impulseGarment(activeIndexRef.current, clamp(-vx * 1.3, -16, 16));

    // Elastic visual nudge along the rail while grabbing
    setDragNudgeX(clamp(st.stepAccum * 0.35, -32, 32));

    const stepThreshold = isDesktop ? 62 : 50;
    if (st.stepAccum <= -stepThreshold) {
      st.stepAccum += stepThreshold;
      setActiveIndex((prev) => {
        const next = Math.min(railProducts.length - 1, prev + 1);
        if (next !== prev) impulseGarment(next, -20);
        return next;
      });
    } else if (st.stepAccum >= stepThreshold) {
      st.stepAccum -= stepThreshold;
      setActiveIndex((prev) => {
        const next = Math.max(0, prev - 1);
        if (next !== prev) impulseGarment(next, 20);
        return next;
      });
    }
  };

  const endPointerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active) return;
    st.active = false;
    setDragNudgeX(0);
    if (st.pointerId !== null) {
      try {
        if (e.currentTarget.hasPointerCapture(st.pointerId)) {
          e.currentTarget.releasePointerCapture(st.pointerId);
        }
      } catch {
        // Ignore
      }
    }
    // Reset didDrag slightly after click phase so normal clicks still work
    if (st.didDrag) {
      window.setTimeout(() => {
        dragStateRef.current.didDrag = false;
      }, 40);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  // Compute responsive garment dimensions & x-positions along the rack
  const garmentWidth = isDesktop ? 228 : isTablet ? 190 : 182;
  const garmentHeight = isDesktop ? 308 : isTablet ? 264 : 254;
  const gapStep = isDesktop ? 92 : isTablet ? 68 : 70;
  const openClearance = isDesktop ? 138 : isTablet ? 108 : 132;

  const rackPositions = useMemo(() => {
    const n = railProducts.length;
    if (n === 0) return [];

    if (!isTablet) {
      // Mobile: center active garment at x=0 so flanking outfits peek cleanly on left & right
      return railProducts.map((_, i) => {
        const diff = i - activeIndex;
        if (diff === 0) return dragNudgeX;
        const sign = diff > 0 ? 1 : -1;
        return sign * (openClearance + (Math.abs(diff) - 1) * gapStep) + dragNudgeX;
      });
    }

    // Desktop & Tablet: fixed rack between wall end-caps; neighbors slide & part in place
    const raw: number[] = [0];
    for (let i = 1; i < n; i++) {
      const touchesActive = i - 1 === activeIndex || i === activeIndex;
      const touchesHover =
        hoveredIndex !== null &&
        hoveredIndex !== activeIndex &&
        (i - 1 === hoveredIndex || i === hoveredIndex);
      const step = touchesActive
        ? openClearance
        : touchesHover
          ? gapStep + 18
          : gapStep;
      raw.push(raw[i - 1] + step);
    }
    const mid = (raw[0] + raw[n - 1]) / 2;
    return raw.map((p) => p - mid + dragNudgeX * 0.45);
  }, [railProducts, activeIndex, hoveredIndex, isTablet, openClearance, gapStep, dragNudgeX]);

  if (railProducts.length === 0) {
    return null;
  }

  const activeProduct = railProducts[activeIndex] ?? railProducts[0];
  const activeColorIdx = selectedColors[activeProduct.id] ?? 0;
  const activeColor = activeProduct.colors[activeColorIdx] ?? activeProduct.colors[0];
  const isWishlisted = wishlistIds.includes(activeProduct.id);
  const discountPercent = activeProduct.originalPrice
    ? calculateDiscountPercent(activeProduct.originalPrice, activeProduct.price)
    : 0;

  return (
    <section
      aria-label="Interactive Ethnic Wear Boutique Rail"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => {
        setIsInteracting(false);
        setHoveredIndex(null);
      }}
      onFocus={() => setIsInteracting(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsInteracting(false);
        }
      }}
      onKeyDown={handleKeyDown}
      className="relative overflow-hidden bg-ivory border-b border-border"
    >
      {/* Warm atelier ambient backdrop & subtle central spotlight behind active ensemble */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_46%,rgba(255,255,255,0.72)_0%,rgba(250,249,240,0)_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#F1EFE2]/65 to-transparent"
      />

      <div className="relative mx-auto max-w-container px-4 sm:px-6 lg:px-8 pt-4 pb-6 sm:pt-6 sm:pb-8 lg:pt-7 lg:pb-9">
        {/* A. Editorial Introductory Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3.5 lg:gap-8">
          <div className="max-w-2xl min-w-0">
            <p className="font-sans text-[11px] sm:text-xs font-medium uppercase tracking-[0.22em] text-brand-secondary">
              {eyebrow}
            </p>
            <h1 className="mt-1.5 font-serif text-[28px] sm:text-[40px] lg:text-[44px] font-medium leading-[1.06] tracking-[-0.015em] text-ink">
              {headline}
            </h1>
            <p className="mt-2 font-sans text-[13px] sm:text-[15px] leading-relaxed text-ink-secondary max-w-xl">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            <Button asChild variant="primary" size="md">
              <Link to={ctaTo}>
                <span>{ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="md">
              <Link to={secondaryCtaTo}>{secondaryCtaLabel}</Link>
            </Button>
          </div>
        </div>

        {/* B. Physical Boutique Clothing Rail Stage */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Interactive boutique clothing rail"
          className="relative mt-4 sm:mt-6"
        >
          {/* Subtle drag hint above rail on desktop */}
          <div className="mb-2.5 flex items-center justify-between text-[11px] font-sans text-ink-secondary/85 px-1">
            <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.16em]">
              <MoveHorizontal className="w-3.5 h-3.5 text-brand-secondary" aria-hidden="true" />
              <span>Drag rail or select an ensemble</span>
            </span>
            <span className="hidden sm:inline font-sans text-[11px] tracking-[0.12em] text-ink-secondary">
              {railProducts.length} Curated Silhouettes
            </span>
          </div>

          {/* Interactive Grab/Drag Stage */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endPointerDrag}
            onPointerCancel={endPointerDrag}
            style={{ height: garmentHeight + 58 }}
            className="relative w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing"
          >
            {/* Physical Cylindrical Brushed Antique-Gold Rail Bar & Forest-Green End Caps */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1 sm:inset-x-4 lg:inset-x-8 top-[6px] z-10 flex items-center"
            >
              {/* Left architectural end-cap */}
              <div className="relative h-6 w-3.5 sm:w-4 rounded-l-[4px] rounded-r-[2px] bg-gradient-to-b from-[#3A5922] via-brand-green to-[#192B0B] border border-[#C59E54]/70 shadow-[0_3px_6px_rgba(38,53,31,0.28)] shrink-0">
                <div className="absolute inset-y-1 right-0 w-[2px] bg-[#D9BA7A]/70" />
              </div>

              {/* Cylindrical Antique-Gold Metallic Rod */}
              <div className="relative h-[10px] sm:h-[12px] flex-1 bg-gradient-to-b from-[#EFE0BD] via-[#B8924C] via-45% to-[#694E22] shadow-[0_5px_12px_rgba(38,53,31,0.22)]">
                {/* Specular highlight ridge */}
                <div className="absolute inset-x-0 top-[2px] h-[2px] bg-white/45" />
              </div>

              {/* Right architectural end-cap */}
              <div className="relative h-6 w-3.5 sm:w-4 rounded-r-[4px] rounded-l-[2px] bg-gradient-to-b from-[#3A5922] via-brand-green to-[#192B0B] border border-[#C59E54]/70 shadow-[0_3px_6px_rgba(38,53,31,0.28)] shrink-0">
                <div className="absolute inset-y-1 left-0 w-[2px] bg-[#D9BA7A]/70" />
              </div>
            </div>

            {/* Soft edge fades on mobile so peeking side garments blend gracefully */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:hidden bg-gradient-to-r from-ivory to-transparent z-40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:hidden bg-gradient-to-l from-ivory to-transparent z-40"
            />

            {/* Hanging Garments Layer */}
            <div className="relative h-full w-full">
              {railProducts.map((product, idx) => {
                const isThisActive = idx === activeIndex;
                const prodColorIdx = selectedColors[product.id] ?? 0;
                const prodColor = product.colors[prodColorIdx] ?? product.colors[0];
                const garmentSrc =
                  prodColor?.railImage ||
                  product.railImage ||
                  prodColor?.image ||
                  product.images[0];

                return (
                  <RailGarmentHanger
                    key={product.id}
                    product={product}
                    imageSrc={garmentSrc}
                    index={idx}
                    xPosition={rackPositions[idx] ?? 0}
                    offset={idx - activeIndex}
                    isActive={isThisActive}
                    isHovered={hoveredIndex === idx}
                    garmentWidth={garmentWidth}
                    garmentHeight={garmentHeight}
                    reducedMotion={reducedMotion}
                    swingRef={(el) => {
                      swingRefs.current[idx] = el;
                    }}
                    onSelect={(selectedIdx) => selectGarment(selectedIdx, true)}
                    onHoverStart={handleHoverStart}
                    onHoverEnd={handleHoverEnd}
                  />
                );
              })}
            </div>

            {/* Subtle Left / Right Rail Navigation Buttons */}
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous garment on rail"
              className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 z-50 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-ivory/90 border border-border text-ink shadow-sm hover:bg-brand-green hover:text-white hover:border-brand-green flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next garment on rail"
              className="absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 z-50 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-ivory/90 border border-border text-ink shadow-sm hover:bg-brand-green hover:text-white hover:border-brand-green flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Rail Indicators & Showcase Autoplay Bar */}
          <div className="mt-1 flex items-center justify-between gap-4 px-1">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Select garment">
              {railProducts.map((product, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={product.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Select ${product.name}`}
                    onClick={() => selectGarment(idx, true)}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-300',
                      isSelected
                        ? 'w-8 bg-brand-green'
                        : 'w-2.5 bg-brand-muted/45 hover:bg-brand-muted'
                    )}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="font-sans text-[11px] font-medium tracking-[0.16em] text-ink-secondary tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(railProducts.length).padStart(2, '0')}
              </span>
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={() => setIsUserPaused((prev) => !prev)}
                  aria-label={isUserPaused ? 'Resume rail showcase' : 'Pause rail showcase'}
                  title={isUserPaused ? 'Resume showcase' : 'Pause showcase'}
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-border bg-white/85 px-2.5 py-1 font-sans text-[11px] font-medium text-ink-secondary hover:border-brand-green hover:text-brand-green transition-colors"
                >
                  {isUserPaused ? (
                    <>
                      <Play className="w-3 h-3" aria-hidden="true" />
                      <span className="hidden sm:inline">Play</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3" aria-hidden="true" />
                      <span className="hidden sm:inline">Pause</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* C. Selected Garment Editorial Information Dock */}
        <div className="mt-4 pt-4 border-t border-border/80">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeProduct.id}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.24, ease: 'easeOut' }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center"
            >
              {/* Craft & Silhouette Info */}
              <div className="lg:col-span-7 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <Link
                    to={`/category/${activeProduct.categorySlug}`}
                    className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-brand-secondary hover:text-brand-green transition-colors"
                  >
                    {activeProduct.category}
                  </Link>
                  <span className="text-border" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-sans text-xs text-ink-secondary">
                    {activeProduct.fabric}
                  </span>
                  {activeProduct.badge && (
                    <span className="px-2 py-0.5 rounded-[2px] bg-white border border-border font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-brand-green">
                      {activeProduct.badge}
                    </span>
                  )}
                </div>

                <h2 className="font-serif text-[24px] sm:text-[28px] font-medium leading-[1.15] text-ink">
                  <Link
                    to={`/product/${activeProduct.slug}`}
                    className="hover:text-brand-green transition-colors"
                  >
                    {activeProduct.name}
                  </Link>
                </h2>

                <p className="font-sans text-xs sm:text-[14px] leading-relaxed text-ink-secondary line-clamp-2 max-w-2xl">
                  {activeProduct.description}
                </p>

                {activeProduct.colors.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-2.5">
                    <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-ink-secondary">
                      Available Shades:
                    </span>
                    <div className="flex items-center gap-2">
                      {activeProduct.colors.map((color, cIdx) => {
                        const isColorActive = cIdx === activeColorIdx;
                        return (
                          <button
                            key={color.name}
                            type="button"
                            onClick={() => {
                              setSelectedColors((prev) => ({
                                ...prev,
                                [activeProduct.id]: cIdx,
                              }));
                              impulseGarment(activeIndex, 10);
                              setIsUserPaused(true);
                            }}
                            aria-label={`Preview color ${color.name}`}
                            aria-pressed={isColorActive}
                            title={color.name}
                            className={cn(
                              'h-4 w-4 rounded-full border border-black/15 transition-all',
                              isColorActive
                                ? 'ring-1 ring-brand-green ring-offset-2 ring-offset-ivory'
                                : 'opacity-75 hover:opacity-100'
                            )}
                            style={{ backgroundColor: color.hex }}
                          />
                        );
                      })}
                    </div>
                    <span className="font-sans text-xs font-medium text-ink">
                      {activeColor?.name}
                    </span>
                  </div>
                )}
              </div>

              {/* Price & Actions */}
              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-end xl:items-center justify-between lg:justify-end gap-3.5">
                <div className="flex flex-wrap items-baseline gap-2 lg:text-right">
                  <span className="font-sans text-[22px] sm:text-2xl font-semibold text-ink tabular-nums">
                    {formatPrice(activeProduct.price)}
                  </span>
                  {activeProduct.originalPrice &&
                    activeProduct.originalPrice > activeProduct.price && (
                      <>
                        <span className="font-sans text-xs sm:text-sm text-ink-secondary line-through tabular-nums">
                          {formatPrice(activeProduct.originalPrice)}
                        </span>
                        <span className="font-sans text-xs font-medium text-brand-secondary">
                          {discountPercent}% off
                        </span>
                      </>
                    )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button asChild variant="primary" size="md">
                    <Link to={`/product/${activeProduct.slug}`}>View Product</Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => openQuickShop(activeProduct)}
                    aria-label={`Quick shop ${activeProduct.name}`}
                    className="px-3.5"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Quick Shop</span>
                  </Button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(activeProduct.id)}
                    aria-label={
                      isWishlisted
                        ? `Remove ${activeProduct.name} from wishlist`
                        : `Save ${activeProduct.name} to wishlist`
                    }
                    aria-pressed={isWishlisted}
                    className={cn(
                      'h-11 w-11 shrink-0 rounded-[4px] border flex items-center justify-center transition-colors',
                      isWishlisted
                        ? 'bg-brand-green border-brand-green text-white'
                        : 'bg-white border-border text-ink hover:border-brand-green hover:text-brand-green'
                    )}
                  >
                    <Heart
                      className={cn('w-4 h-4', isWishlisted && 'fill-current')}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
