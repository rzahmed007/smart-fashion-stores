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
import { useCatalogStore } from '@/store/useCatalogStore';
import { CatalogEmptyState, CatalogErrorState } from '@/components/ui/CatalogStates';
import type { Product } from '@/types';
import { useUIStore } from '@/store/useUIStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useIntroSequence } from '@/context/IntroSequenceContext';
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

const AUTOPLAY_INTERVAL_MS = 4200;
const IDLE_RESUME_MS = 10000;
const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function splitHeadlineLines(headline: string): [string, string] | [string] {
  const words = headline.trim().split(/\s+/);
  if (words.length < 3) return [headline];
  const cut = Math.ceil(words.length / 2.2);
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}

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
  const storeProducts = useCatalogStore((s) => s.products);
  const catalogLoading = useCatalogStore((s) => s.isLoading);
  const hasLoadedCatalog = useCatalogStore((s) => s.hasLoaded);
  const catalogError = useCatalogStore((s) => s.error);
  const fetchCatalog = useCatalogStore((s) => s.fetchCatalog);

  const railProducts = useMemo(() => {
    if (propProducts && propProducts.length > 0) return propProducts;
    if (storeProducts.length > 0) {
      return catalogService.getHeroRailProducts(7);
    }
    return [];
  }, [propProducts, storeProducts]);

  // Start centered on Maharani Emerald Chanderi Anarkali Set (index 3)
  const initialIndex = useMemo(
    () => Math.min(Math.floor(railProducts.length / 2), Math.max(0, railProducts.length - 1)),
    [railProducts.length]
  );

  const [activeIndex, setActiveIndex] = useState<number>(initialIndex);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedColors, setSelectedColors] = useState<Record<string, number>>({});
  const [dragNudgeX, setDragNudgeX] = useState<number>(0);

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const { introPhase, shouldChoreographEntrance } = useIntroSequence();
  const animateHero = shouldChoreographEntrance && !reducedMotion;
  const heroRevealed = !animateHero || introPhase !== 'playing';
  const headlineLines = useMemo(() => splitHeadlineLines(headline), [headline]);

  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 640px)');
  const isFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)');

  const [isExplicitlyPaused, setIsExplicitlyPaused] = useState<boolean>(false);
  const [isIdlePaused, setIsIdlePaused] = useState<boolean>(false);
  const [isInteracting, setIsInteracting] = useState<boolean>(false);
  const [isInView, setIsInView] = useState<boolean>(true);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );

  const openQuickShop = useUIStore((s) => s.openQuickShop);
  const { productIds: wishlistIds, toggleWishlist } = useWishlistStore();

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cursorPillRef = useRef<HTMLDivElement | null>(null);
  const idleResumeTimerRef = useRef<number | null>(null);

  // 60fps unified physics refs (zero React re-renders per frame)
  const swingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const floatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const anglesRef = useRef<number[]>([]);
  const velocitiesRef = useRef<number[]>([]);
  const activeIndexRef = useRef<number>(activeIndex);
  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Cursor proximity & velocity state updated outside React render cycle
  const cursorRef = useRef<{
    inside: boolean;
    relX: number;
    stageWidth: number;
    lastClientX: number;
    lastMoveTs: number;
    vxSmooth: number;
    showPill: boolean;
  }>({
    inside: false,
    relX: 0,
    stageWidth: 1000,
    lastClientX: 0,
    lastMoveTs: 0,
    vxSmooth: 0,
    showPill: false,
  });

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

  // Pause autoplay temporarily on manual interaction, then auto-resume after idle cooldown
  const triggerManualPause = useCallback(() => {
    setIsIdlePaused(true);
    if (idleResumeTimerRef.current !== null) {
      window.clearTimeout(idleResumeTimerRef.current);
    }
    idleResumeTimerRef.current = window.setTimeout(() => {
      setIsIdlePaused(false);
      idleResumeTimerRef.current = null;
    }, IDLE_RESUME_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (idleResumeTimerRef.current !== null) {
        window.clearTimeout(idleResumeTimerRef.current);
      }
    };
  }, []);

  // Sync physics array lengths if product count changes dynamically
  useEffect(() => {
    const len = railProducts.length;
    anglesRef.current = Array.from({ length: len }, (_, i) => anglesRef.current[i] ?? 0);
    velocitiesRef.current = Array.from({ length: len }, (_, i) => velocitiesRef.current[i] ?? 0);
  }, [railProducts.length]);

  useEffect(() => {
    queueMicrotask(() => {
      setActiveIndex((prev) => {
        if (railProducts.length === 0) return 0;
        return prev >= railProducts.length ? initialIndex : prev;
      });
    });
  }, [railProducts.length, initialIndex]);

  // IntersectionObserver for visibility-aware animation & autoplay pausing
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Tab visibility listener
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Compute natural transparent garment dimensions & non-compressed spacing along the rack
  const garmentWidth = isDesktop ? 216 : isTablet ? 164 : 184;
  const garmentHeight = isDesktop ? 302 : isTablet ? 230 : 258;
  const gapStep = isDesktop ? 148 : isTablet ? 90 : 130;
  const openClearance = isDesktop ? 188 : isTablet ? 124 : 148;

  const rackPositions = useMemo(() => {
    const n = railProducts.length;
    if (n === 0) return [];

    if (!isTablet) {
      // Mobile: center active garment at x=0 with natural-proportion neighbors flanking
      return railProducts.map((_, i) => {
        const diff = i - activeIndex;
        if (diff === 0) return dragNudgeX;
        const sign = diff > 0 ? 1 : -1;
        return sign * (openClearance + (Math.abs(diff) - 1) * gapStep) + dragNudgeX;
      });
    }

    // Desktop & Tablet: fixed boutique rack between end brackets; garments shift naturally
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
          ? gapStep + 16
          : gapStep;
      raw.push(raw[i - 1] + step);
    }
    const mid = (raw[0] + raw[n - 1]) / 2;
    return raw.map((p) => p - mid + dragNudgeX * 0.45);
  }, [railProducts, activeIndex, hoveredIndex, isTablet, openClearance, gapStep, dragNudgeX]);

  const rackPositionsRef = useRef<number[]>(rackPositions);
  useEffect(() => {
    rackPositionsRef.current = rackPositions;
  }, [rackPositions]);

  // Impart realistic spring impulse to a garment + gentle neighbor cascade
  const impulseGarment = useCallback(
    (index: number, strength: number) => {
      if (reducedMotion) return;
      const len = railProducts.length;
      if (index < 0 || index >= len) return;
      velocitiesRef.current[index] = (velocitiesRef.current[index] ?? 0) + strength;
      if (index - 1 >= 0) {
        velocitiesRef.current[index - 1] =
          (velocitiesRef.current[index - 1] ?? 0) + strength * 0.36;
      }
      if (index + 1 < len) {
        velocitiesRef.current[index + 1] =
          (velocitiesRef.current[index + 1] ?? 0) + strength * 0.36;
      }
    },
    [railProducts.length, reducedMotion]
  );

  // Preload active garment image and immediate adjacent neighbors smoothly
  useEffect(() => {
    if (railProducts.length === 0) return;
    [activeIndex - 1, activeIndex, activeIndex + 1].forEach((rawIdx) => {
      const idx = ((rawIdx % railProducts.length) + railProducts.length) % railProducts.length;
      const item = railProducts[idx];
      if (!item) return;
      const colorIdx = selectedColors[item.id] ?? 0;
      const colorObj = item.colors[colorIdx] ?? item.colors[0];
      const src =
        colorObj?.railImage ||
        item.railImage ||
        '/images/rail/salwar-suit-emerald.png';
      if (src) {
        const img = new Image();
        img.src = src;
      }
    });
  }, [activeIndex, railProducts, selectedColors]);

  // Unified 60fps spring-impulse animation loop: calm rest with gentle active micro-breathe and cursor/click impulses
  useEffect(() => {
    const holdForIntro = shouldChoreographEntrance && introPhase === 'playing';
    if (reducedMotion || holdForIntro || isTabHidden || !isInView || railProducts.length === 0) {
      swingRefs.current.forEach((el) => {
        if (el) el.style.transform = 'rotateZ(0deg)';
      });
      floatRefs.current.forEach((el) => {
        if (el) el.style.transform = 'translate3d(0, 0, 0)';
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
      const damping = 4.4;
      const n = railProducts.length;

      // Smoothly decay cursor horizontal velocity when pointer pauses
      const cursor = cursorRef.current;
      if (now - cursor.lastMoveTs > 45) {
        cursor.vxSmooth *= Math.pow(0.86, dt * 60);
      }
      const cursorOffsetX = cursor.relX - cursor.stageWidth / 2;

      for (let i = 0; i < n; i++) {
        const swingEl = swingRefs.current[i];
        const floatEl = floatRefs.current[i];
        if (!swingEl || !floatEl) continue;

        const angle = anglesRef.current[i] ?? 0;
        const vel = velocitiesRef.current[i] ?? 0;

        // Spring restoring torque
        const accel = -stiffness * angle - damping * vel;
        const nextVel = vel + accel * dt;
        const nextAngle = clamp(angle + nextVel * dt, -14, 14);

        anglesRef.current[i] = nextAngle;
        velocitiesRef.current[i] = nextVel;

        // Subtle calm settling: ultra-gentle breath on the active centerpiece only (avoid continuous swinging)
        const isCurrent = i === activeIndexRef.current;
        const ambientRot = isCurrent ? Math.sin(t * 0.95) * 0.22 : 0;
        const ambientFloat = isCurrent ? Math.sin(t * 1.15) * 1.1 : 0;

        // Cursor proximity & movement reaction (fine pointer only)
        let cursorRot = 0;
        let cursorFloat = 0;
        if (cursor.inside && isFinePointer) {
          const gx = rackPositionsRef.current[i] ?? 0;
          const dx = cursorOffsetX - gx;
          const prox = Math.exp(-(dx * dx) / (2 * 145 * 145));
          cursorFloat = -3.2 * prox;
          cursorRot = clamp(-cursor.vxSmooth * 0.14, -4.0, 4.0) * prox;
        }

        const totalRot = nextAngle + ambientRot + cursorRot;
        const totalFloat = ambientFloat + cursorFloat;

        swingEl.style.transform = `rotateZ(${totalRot.toFixed(3)}deg)`;
        floatEl.style.transform = `translate3d(0, ${totalFloat.toFixed(2)}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    reducedMotion,
    shouldChoreographEntrance,
    introPhase,
    isTabHidden,
    isInView,
    railProducts.length,
    isFinePointer,
  ]);

  // Automatic showcase sliding (4.2s cadence, pauses on interaction, resumes after idle)
  const isAutoplayPaused = isExplicitlyPaused || isIdlePaused;
  const shouldAutoplay =
    railProducts.length > 1 &&
    !reducedMotion &&
    !isAutoplayPaused &&
    !isInteracting &&
    isInView &&
    !isTabHidden;

  useEffect(() => {
    if (!shouldAutoplay) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % railProducts.length;
        impulseGarment(next, next > prev ? -11 : 11);
        impulseGarment(prev, next > prev ? 6 : -6);
        return next;
      });
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [shouldAutoplay, railProducts.length, impulseGarment]);

  const selectGarment = useCallback(
    (index: number, isManual = true) => {
      if (dragStateRef.current.didDrag) {
        dragStateRef.current.didDrag = false;
        return;
      }
      if (railProducts.length === 0) return;
      const normalized =
        ((index % railProducts.length) + railProducts.length) % railProducts.length;
      if (normalized !== activeIndex) {
        const dir = normalized > activeIndex ? -1 : 1;
        impulseGarment(normalized, dir * 15);
        impulseGarment(activeIndex, -dir * 8);
      } else {
        impulseGarment(normalized, 8);
      }
      setActiveIndex(normalized);
      if (isManual) {
        triggerManualPause();
      }
    },
    [activeIndex, impulseGarment, railProducts.length, triggerManualPause]
  );

  const handlePrev = useCallback(() => {
    const next = (activeIndex - 1 + railProducts.length) % railProducts.length;
    impulseGarment(next, 14);
    impulseGarment(activeIndex, -7);
    setActiveIndex(next);
    triggerManualPause();
  }, [activeIndex, impulseGarment, railProducts.length, triggerManualPause]);

  const handleNext = useCallback(() => {
    const next = (activeIndex + 1) % railProducts.length;
    impulseGarment(next, -14);
    impulseGarment(activeIndex, 7);
    setActiveIndex(next);
    triggerManualPause();
  }, [activeIndex, impulseGarment, railProducts.length, triggerManualPause]);

  const handleHoverStart = useCallback(
    (idx: number) => {
      setHoveredIndex(idx);
      if (idx !== activeIndex) {
        const dir = idx < activeIndex ? 1 : -1;
        impulseGarment(idx, dir * 6);
      }
    },
    [activeIndex, impulseGarment]
  );

  const handleHoverEnd = useCallback(() => {
    setHoveredIndex(null);
  }, []);

  // Pointer tracking for drag scrubbing + cursor proximity/pill (no React setState on move)
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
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

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // 1. Update cursor proximity & floating "DRAG TO EXPLORE" pill on fine-pointer desktop
    if (isFinePointer && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      const now = performance.now();
      const dt = Math.max(8, now - cursorRef.current.lastMoveTs);
      const rawVx =
        cursorRef.current.lastMoveTs > 0
          ? ((e.clientX - cursorRef.current.lastClientX) / dt) * 16
          : 0;

      cursorRef.current.inside = true;
      cursorRef.current.relX = relX;
      cursorRef.current.stageWidth = rect.width;
      cursorRef.current.lastClientX = e.clientX;
      cursorRef.current.lastMoveTs = now;
      cursorRef.current.vxSmooth = clamp(
        cursorRef.current.vxSmooth * 0.6 + rawVx * 0.4,
        -24,
        24
      );

      if (cursorPillRef.current && !reducedMotion) {
        const targetEl = e.target as HTMLElement | null;
        const overControl = Boolean(targetEl?.closest('button[data-rail-control], a'));
        if (overControl) {
          cursorPillRef.current.style.opacity = '0';
        } else {
          cursorPillRef.current.style.opacity = '1';
          cursorPillRef.current.style.transform = `translate3d(${(relX + 14).toFixed(1)}px, ${(relY + 18).toFixed(1)}px, 0)`;
        }
      }
    }

    // 2. Handle active grab/drag gesture
    const st = dragStateRef.current;
    if (!st.active) return;

    const totalDx = e.clientX - st.startX;
    const totalDy = e.clientY - st.startY;

    if (!st.axisLocked) {
      if (Math.abs(totalDx) < 7 && Math.abs(totalDy) < 7) return;
      if (Math.abs(totalDy) > Math.abs(totalDx) * 1.15) {
        st.active = false;
        st.axisLocked = 'y';
        return;
      }
      st.axisLocked = 'x';
      st.didDrag = true;
      triggerManualPause();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures
      }
    }

    if (st.axisLocked !== 'x') return;

    const now = performance.now();
    const dt = Math.max(8, now - st.lastTime);
    const dx = e.clientX - st.lastX;
    st.lastX = e.clientX;
    st.lastTime = now;
    st.stepAccum += dx;

    const vx = (dx / dt) * 16;
    impulseGarment(activeIndexRef.current, clamp(-vx * 1.1, -14, 14));
    setDragNudgeX(clamp(st.stepAccum * 0.35, -30, 30));

    const stepThreshold = isDesktop ? 76 : 56;
    if (st.stepAccum <= -stepThreshold) {
      st.stepAccum += stepThreshold;
      setActiveIndex((prev) => {
        const next = Math.min(railProducts.length - 1, prev + 1);
        if (next !== prev) impulseGarment(next, -16);
        return next;
      });
    } else if (st.stepAccum >= stepThreshold) {
      st.stepAccum -= stepThreshold;
      setActiveIndex((prev) => {
        const next = Math.max(0, prev - 1);
        if (next !== prev) impulseGarment(next, 16);
        return next;
      });
    }
  };

  const handleStagePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    cursorRef.current.inside = false;
    cursorRef.current.vxSmooth = 0;
    if (cursorPillRef.current) {
      cursorPillRef.current.style.opacity = '0';
    }
    endPointerDrag(e);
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

  if (railProducts.length === 0) {
    return (
      <section
        ref={sectionRef}
        aria-label="Interactive Ethnic Wear Boutique Rail"
        className="relative overflow-hidden bg-ivory pt-8 pb-12 sm:pt-12 sm:pb-16"
      >
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8 text-center">
          <p className="typo-label text-[11px] tracking-[0.22em] text-brand-secondary uppercase mb-3">
            {eyebrow}
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-ink tracking-tight mb-4">
            {headlineLines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-ink-secondary mb-8">
            {description}
          </p>

          {catalogLoading && !hasLoadedCatalog ? (
            <div
              role="status"
              aria-label="Loading boutique collection"
              className="mx-auto max-w-4xl h-[320px] sm:h-[380px] rounded-[8px] border border-border bg-[#EFECE0]/70 animate-pulse flex items-center justify-center"
            >
              <span className="typo-label text-xs tracking-[0.18em] text-ink-secondary uppercase">
                Curating Collection…
              </span>
            </div>
          ) : catalogError ? (
            <div className="mx-auto max-w-lg">
              <CatalogErrorState
                message={catalogError}
                onRetry={() => void fetchCatalog(true)}
              />
            </div>
          ) : (
            <div className="mx-auto max-w-lg">
              <CatalogEmptyState
                title="Collection Launching Soon"
                description="Our curated ensembles are currently being updated. Please check back shortly."
              />
            </div>
          )}
        </div>
      </section>
    );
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
      ref={sectionRef}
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
      {/* Subtle atelier ambient spotlight & soft floor gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_55%_at_50%_46%,rgba(255,255,255,0.75)_0%,rgba(250,249,240,0)_74%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#F1EFE2]/65 to-transparent"
      />

      <div className="relative mx-auto max-w-container px-4 sm:px-6 lg:px-8 pt-4 pb-6 sm:pt-6 sm:pb-8 lg:pt-7 lg:pb-9">
        {/* A. Editorial Introductory Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3.5 lg:gap-8">
          <div className="max-w-2xl min-w-0">
            <motion.p
              initial={animateHero ? { opacity: 0, y: 8 } : false}
              animate={heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: animateHero ? 0.38 : 0, delay: animateHero ? 0.06 : 0, ease: HERO_EASE }}
              className="typo-label text-[11px] sm:text-xs text-brand-secondary"
            >
              {eyebrow}
            </motion.p>
            <h1 className="mt-1.5 typo-hero text-[30px] sm:text-[42px] lg:text-[48px] text-ink">
              {headlineLines.map((line, lineIdx) => (
                <span key={lineIdx} className="block overflow-hidden">
                  <motion.span
                    className="block"
                    initial={animateHero ? { y: '108%', opacity: 0.01 } : false}
                    animate={heroRevealed ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0.01 }}
                    transition={{
                      duration: animateHero ? 0.5 : 0,
                      delay: animateHero ? 0.12 + lineIdx * 0.09 : 0,
                      ease: HERO_EASE,
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p
              initial={animateHero ? { opacity: 0, y: 12 } : false}
              animate={heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: animateHero ? 0.44 : 0, delay: animateHero ? 0.28 : 0, ease: HERO_EASE }}
              className="mt-2 typo-body text-[13.5px] sm:text-[15px] text-ink-secondary max-w-xl"
            >
              {description}
            </motion.p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            <motion.div
              initial={animateHero ? { opacity: 0, y: 10 } : false}
              animate={heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: animateHero ? 0.4 : 0, delay: animateHero ? 0.34 : 0, ease: HERO_EASE }}
            >
              <Button asChild variant="primary" size="md">
                <Link to={ctaTo}>
                  <span>{ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Button>
            </motion.div>
            <motion.div
              initial={animateHero ? { opacity: 0, y: 10 } : false}
              animate={heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: animateHero ? 0.4 : 0, delay: animateHero ? 0.41 : 0, ease: HERO_EASE }}
            >
              <Button asChild variant="outline" size="md">
                <Link to={secondaryCtaTo}>{secondaryCtaLabel}</Link>
              </Button>
            </motion.div>
          </div>
        </div>

        {/* B. Physical Boutique Clothing Rail Stage */}
        <motion.div
          role="region"
          aria-roledescription="carousel"
          aria-label="Interactive boutique clothing rail"
          initial={
            animateHero
              ? { clipPath: 'inset(7% 0% 14% 0%)', scale: 1.04, opacity: 0.01 }
              : false
          }
          animate={
            heroRevealed
              ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 }
              : { clipPath: 'inset(7% 0% 14% 0%)', scale: 1.04, opacity: 0.01 }
          }
          transition={{ duration: animateHero ? 0.6 : 0, delay: animateHero ? 0.16 : 0, ease: HERO_EASE }}
          className="relative mt-4 sm:mt-6"
        >
          {/* Subtle boutique guidance bar */}
          <div className="mb-2.5 flex items-center justify-between text-[10.5px] text-ink-secondary/90 px-1">
            <span className="inline-flex items-center gap-1.5 typo-label tracking-[0.14em]">
              <MoveHorizontal className="w-3.5 h-3.5 text-brand-secondary" aria-hidden="true" />
              <span>Drag rail or select an ensemble</span>
            </span>
            <span className="hidden sm:inline typo-label text-[10.5px] tracking-[0.12em] text-ink-secondary">
              {railProducts.length} Curated Silhouettes
            </span>
          </div>

          {/* Interactive Grab/Drag & Cursor Proximity Stage */}
          <div
            ref={stageRef}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={endPointerDrag}
            onPointerCancel={endPointerDrag}
            onPointerLeave={handleStagePointerLeave}
            style={{ height: garmentHeight + 58 }}
            className="relative w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing"
          >
            {/* Refined Floating Cursor Indicator (Desktop fine-pointer only, non-blocking) */}
            {isFinePointer && !reducedMotion && (
              <div
                ref={cursorPillRef}
                aria-hidden="true"
                style={{ opacity: 0, willChange: 'transform, opacity' }}
                className="pointer-events-none absolute top-0 left-0 z-[60] rounded-full bg-brand-green/92 px-2.5 py-1 text-[9.5px] typo-label tracking-[0.14em] text-ivory shadow-[0_6px_16px_rgba(38,53,31,0.22)] border border-[#C59E54]/60 transition-opacity duration-200 whitespace-nowrap"
              >
                Drag to Explore
              </div>
            )}

            {/* Physical Cylindrical Brushed Antique-Gold Rail Bar & Forest-Green End Caps (horizontal reveal) */}
            <motion.div
              aria-hidden="true"
              initial={animateHero ? { scaleX: 0.15, opacity: 0.2 } : false}
              animate={heroRevealed ? { scaleX: 1, opacity: 1 } : { scaleX: 0.15, opacity: 0.2 }}
              transition={{ duration: animateHero ? 0.55 : 0, ease: HERO_EASE }}
              style={{ transformOrigin: '50% 50%' }}
              className="pointer-events-none absolute inset-x-1 sm:inset-x-2 lg:inset-x-6 top-[6px] z-10 flex items-center"
            >
              {/* Left architectural end-cap */}
              <div className="relative h-6 w-3.5 sm:w-4 rounded-l-[4px] rounded-r-[2px] bg-gradient-to-b from-[#3A5922] via-brand-green to-[#192B0B] border border-[#C59E54]/70 shadow-[0_3px_6px_rgba(38,53,31,0.28)] shrink-0">
                <div className="absolute inset-y-1 right-0 w-[2px] bg-[#D9BA7A]/70" />
              </div>

              {/* Cylindrical Antique-Gold Metallic Rod with gentle traveling light sheen */}
              <div className="relative h-[10px] sm:h-[12px] flex-1 overflow-hidden bg-gradient-to-b from-[#EFE0BD] via-[#B8924C] via-45% to-[#694E22] shadow-[0_5px_12px_rgba(38,53,31,0.22)]">
                <div className="absolute inset-x-0 top-[2px] h-[2px] bg-white/45" />
                {!reducedMotion && isInView && !isTabHidden && (
                  <motion.div
                    initial={{ x: '-30%' }}
                    animate={{ x: '130%' }}
                    transition={{
                      duration: 5.2,
                      repeat: Infinity,
                      repeatDelay: 2.8,
                      ease: 'easeInOut',
                    }}
                    className="absolute inset-y-0 w-36 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                  />
                )}
              </div>

              {/* Right architectural end-cap */}
              <div className="relative h-6 w-3.5 sm:w-4 rounded-r-[4px] rounded-l-[2px] bg-gradient-to-b from-[#3A5922] via-brand-green to-[#192B0B] border border-[#C59E54]/70 shadow-[0_3px_6px_rgba(38,53,31,0.28)] shrink-0">
                <div className="absolute inset-y-1 left-0 w-[2px] bg-[#D9BA7A]/70" />
              </div>
            </motion.div>

            {/* Soft edge fades on mobile/tablet */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-12 lg:hidden bg-gradient-to-r from-ivory to-transparent z-40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-12 lg:hidden bg-gradient-to-l from-ivory to-transparent z-40"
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
                  '/images/rail/salwar-suit-emerald.png';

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
                    heroRevealed={heroRevealed}
                    swingRef={(el) => {
                      swingRefs.current[idx] = el;
                    }}
                    floatRef={(el) => {
                      floatRefs.current[idx] = el;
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
              data-rail-control="true"
              onClick={handlePrev}
              aria-label="Previous garment on rail"
              className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 z-50 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-ivory/95 border border-border text-ink shadow-sm hover:bg-brand-green hover:text-white hover:border-brand-green flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              data-rail-control="true"
              onClick={handleNext}
              aria-label="Next garment on rail"
              className="absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 z-50 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-ivory/95 border border-border text-ink shadow-sm hover:bg-brand-green hover:text-white hover:border-brand-green flex items-center justify-center transition-colors"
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
                  onClick={() => {
                    setIsExplicitlyPaused((prev) => !prev);
                    setIsIdlePaused(false);
                  }}
                  aria-label={isExplicitlyPaused ? 'Resume rail showcase' : 'Pause rail showcase'}
                  title={isExplicitlyPaused ? 'Resume showcase' : 'Pause showcase'}
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-border bg-white/85 px-2.5 py-1 font-sans text-[11px] font-medium text-ink-secondary hover:border-brand-green hover:text-brand-green transition-colors"
                >
                  {isExplicitlyPaused ? (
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
        </motion.div>

        {/* C. Selected Garment Editorial Information Dock */}
        <motion.div
          initial={animateHero ? { opacity: 0, y: 14 } : false}
          animate={heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: animateHero ? 0.46 : 0, delay: animateHero ? 0.44 : 0, ease: HERO_EASE }}
          className="mt-4 pt-4 border-t border-border/80"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeProduct.id}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.26, ease: 'easeOut' }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center"
            >
              {/* Craft & Silhouette Info */}
              <div className="lg:col-span-7 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <Link
                    to={`/category/${activeProduct.categorySlug}`}
                    className="typo-label text-[11px] tracking-[0.16em] text-brand-secondary hover:text-brand-green transition-colors"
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
                    <span className="px-2 py-0.5 rounded-[2px] bg-white border border-border typo-label text-[9.5px] tracking-[0.12em] text-brand-green">
                      {activeProduct.badge}
                    </span>
                  )}
                </div>

                <h2 className="typo-product-title text-[24px] sm:text-[28px] text-ink">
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
                              impulseGarment(activeIndex, 9);
                              triggerManualPause();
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
        </motion.div>
      </div>
    </section>
  );
}
