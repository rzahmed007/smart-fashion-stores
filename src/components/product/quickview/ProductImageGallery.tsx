import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

const GALLERY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ProductImageGalleryProps {
  productId: string;
  productName: string;
  images: string[];
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onOpenLightbox: () => void;
}

/**
 * Luxury left-column gallery for Quick View:
 * - Masked entrance reveal on modal mount (650ms editorial ease)
 * - Flicker-free preloaded crossfade + subtle scale when switching images
 * - Pointer-tracked desktop hover zoom & click-to-lightbox
 * - Horizontal mobile swipe without blocking vertical scroll
 * - Keyboard Left/Right thumbnail navigation
 */
export function ProductImageGallery({
  productId,
  productName,
  images,
  activeIndex,
  onChangeIndex,
  onOpenLightbox,
}: ProductImageGalleryProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const [isHovering, setIsHovering] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [wideImages, setWideImages] = useState<Record<string, boolean>>({});
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const safeImages = useMemo(
    () => (images.length > 0 ? images : ['/images/hero-1.jpg']),
    [images]
  );
  const clampedIdx = Math.min(Math.max(0, activeIndex), safeImages.length - 1);
  const activeSrc = safeImages[clampedIdx];
  const isActiveWide = Boolean(wideImages[activeSrc]);

  // Preload adjacent gallery images to prevent flicker during transitions
  useEffect(() => {
    const preloaded: HTMLImageElement[] = [];
    safeImages.forEach((src) => {
      const img = new Image();
      img.src = src;
      preloaded.push(img);
    });
    return () => {
      preloaded.length = 0;
    };
  }, [safeImages]);

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHover || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || safeImages.length <= 1) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) {
        onChangeIndex((clampedIdx + 1) % safeImages.length);
      } else {
        onChangeIndex((clampedIdx - 1 + safeImages.length) % safeImages.length);
      }
    }
  };

  const handleThumbKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (safeImages.length <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onChangeIndex((clampedIdx + 1) % safeImages.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onChangeIndex((clampedIdx - 1 + safeImages.length) % safeImages.length);
    }
  };

  return (
    <div className="flex flex-col bg-[#F4F1EA] md:h-full">
      {/* Main Image Stage with Masked Reveal + Hover Zoom + Lightbox Trigger */}
      <motion.div
        key={`gallery-reveal-${productId}`}
        initial={
          reducedMotion
            ? { opacity: 1 }
            : { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.65 }
        }
        animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
        transition={{
          duration: reducedMotion ? 0 : 0.65,
          delay: reducedMotion ? 0 : 0.08,
          ease: GALLERY_EASE,
        }}
        className="relative aspect-[4/5] max-h-[46dvh] md:aspect-[3/4] md:max-h-none w-full overflow-hidden md:flex-1 md:min-h-[420px] select-none bg-[#F4F1EA]"
        onMouseEnter={() => canHover && setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onMouseMove={handlePointerMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          style={
            isHovering && canHover && !reducedMotion
              ? {
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: 'scale(1.16)',
                }
              : { transform: 'scale(1)' }
          }
          className="relative h-full w-full transition-transform duration-300 ease-out will-change-transform"
        >
          <AnimatePresence mode="sync" initial={false}>
            <motion.img
              key={activeSrc}
              src={activeSrc}
              alt={`${productName} — view ${clampedIdx + 1}`}
              loading={clampedIdx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              onLoad={(e) => {
                const { naturalWidth, naturalHeight } = e.currentTarget;
                if (naturalWidth > 0 && naturalHeight > 0) {
                  const isWide = naturalWidth / naturalHeight > 0.88;
                  setWideImages((prev) =>
                    prev[activeSrc] === isWide ? prev : { ...prev, [activeSrc]: isWide }
                  );
                }
              }}
              initial={reducedMotion ? false : { opacity: 0, scale: 1.035 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.3, ease: GALLERY_EASE }}
              className={cn(
                'absolute inset-0 h-full w-full',
                isActiveWide ? 'object-contain p-1.5' : 'object-cover object-top',
                canHover ? 'cursor-zoom-in' : 'cursor-pointer'
              )}
              onClick={onOpenLightbox}
            />
          </AnimatePresence>
        </div>

        {/* Fullscreen Lightbox Trigger Pill */}
        <button
          type="button"
          onClick={onOpenLightbox}
          aria-label={`Open enlarged image viewer for ${productName}`}
          className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-[3px] border border-border/80 bg-ivory/95 px-2.5 py-1.5 font-sans text-[11px] font-medium tracking-[0.08em] text-ink shadow-sm backdrop-blur-sm transition-all hover:border-brand-green hover:bg-white hover:text-brand-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
        >
          <ZoomIn className="h-3.5 w-3.5 text-brand-green" aria-hidden="true" />
          <span className="hidden sm:inline">Enlarge</span>
        </button>

        {/* Subtle Gallery Index Pill & Mobile Prev/Next Arrows when multiple images */}
        {safeImages.length > 1 && (
          <>
            <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-[2px] border border-border/70 bg-ivory/90 px-2 py-0.5 font-sans text-[10px] font-medium tracking-[0.12em] text-ink">
              {clampedIdx + 1} / {safeImages.length}
            </div>

            <button
              type="button"
              onClick={() =>
                onChangeIndex((clampedIdx - 1 + safeImages.length) % safeImages.length)
              }
              aria-label="Previous image"
              className="md:hidden absolute left-2.5 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full border border-border/80 bg-ivory/90 flex items-center justify-center text-ink shadow-sm"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((clampedIdx + 1) % safeImages.length)}
              aria-label="Next image"
              className="md:hidden absolute right-2.5 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full border border-border/80 bg-ivory/90 flex items-center justify-center text-ink shadow-sm"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
      </motion.div>

      {/* Portrait Thumbnails Bar */}
      {safeImages.length > 1 && (
        <div
          role="listbox"
          aria-label="Product gallery thumbnails"
          onKeyDown={handleThumbKeyDown}
          className="flex items-center gap-2.5 px-3.5 py-3 border-t border-border/70 bg-ivory/90 overflow-x-auto"
        >
          {safeImages.map((imgUrl, idx) => {
            const isActive = idx === clampedIdx;
            return (
              <motion.button
                key={imgUrl}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => onChangeIndex(idx)}
                aria-label={`View image ${idx + 1} of ${productName}`}
                whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                animate={reducedMotion ? undefined : { scale: isActive ? 1.04 : 1 }}
                transition={{ duration: 0.2, ease: GALLERY_EASE }}
                className={cn(
                  'relative h-14 w-11 sm:h-16 sm:w-12 shrink-0 overflow-hidden rounded-[3px] border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green',
                  isActive
                    ? 'border-brand-green ring-1 ring-brand-green shadow-sm opacity-100'
                    : 'border-border opacity-70 hover:opacity-100 hover:border-brand-secondary'
                )}
              >
                <img
                  src={imgUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
