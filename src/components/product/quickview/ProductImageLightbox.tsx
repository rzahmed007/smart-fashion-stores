import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

const LIGHTBOX_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ProductImageLightboxProps {
  open: boolean;
  onClose: () => void;
  productName: string;
  images: string[];
  activeIndex: number;
  onChangeIndex: (index: number) => void;
}

/**
 * Near-fullscreen heritage lightbox viewer opened from Quick View gallery.
 * Captures Escape cleanly before underlying modal listeners so only lightbox closes.
 */
export function ProductImageLightbox({
  open,
  onClose,
  productName,
  images,
  activeIndex,
  onChangeIndex,
}: ProductImageLightboxProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [isZoomed, setIsZoomed] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const safeImages = images.length > 0 ? images : ['/images/hero-1.jpg'];
  const clampedIdx = Math.min(Math.max(0, activeIndex), safeImages.length - 1);
  const currentImage = safeImages[clampedIdx];

  useEffect(() => {
    queueMicrotask(() => setIsZoomed(false));
  }, [clampedIdx, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight' && safeImages.length > 1) {
        e.preventDefault();
        onChangeIndex((clampedIdx + 1) % safeImages.length);
      } else if (e.key === 'ArrowLeft' && safeImages.length > 1) {
        e.preventDefault();
        onChangeIndex((clampedIdx - 1 + safeImages.length) % safeImages.length);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, clampedIdx, safeImages.length, onChangeIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged gallery view for ${productName}`}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.22, ease: 'easeOut' }}
          className="fixed inset-0 z-[80] flex flex-col bg-ink/95 backdrop-blur-md select-none"
          onClick={onClose}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between px-4 sm:px-8 py-4 text-ivory border-b border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0 pr-4">
              <p className="font-serif text-lg sm:text-xl text-ivory truncate">{productName}</p>
              {safeImages.length > 1 && (
                <p className="font-sans text-[11px] uppercase tracking-[0.14em] text-ivory/65">
                  Image {clampedIdx + 1} of {safeImages.length}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsZoomed((z) => !z)}
                aria-label={isZoomed ? 'Reset zoom' : 'Zoom in image'}
                className="h-9 px-3 rounded-[4px] border border-white/20 bg-white/10 text-ivory hover:bg-white/20 inline-flex items-center gap-1.5 font-sans text-xs transition-colors"
              >
                {isZoomed ? (
                  <>
                    <ZoomOut className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Fit</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Zoom</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close enlarged gallery"
                className="h-9 w-9 rounded-full border border-white/25 bg-white/10 text-ivory hover:bg-white/25 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Center Canvas */}
          <div
            className="relative flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden"
            onTouchStart={(e) => {
              if (isZoomed) return;
              const t = e.touches[0];
              if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              if (isZoomed || !touchStartRef.current || safeImages.length <= 1) return;
              const t = e.changedTouches[0];
              if (!t) return;
              const dx = t.clientX - touchStartRef.current.x;
              const dy = t.clientY - touchStartRef.current.y;
              touchStartRef.current = null;
              if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
                if (dx < 0) onChangeIndex((clampedIdx + 1) % safeImages.length);
                else onChangeIndex((clampedIdx - 1 + safeImages.length) % safeImages.length);
              }
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
          >
            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((clampedIdx - 1 + safeImages.length) % safeImages.length);
                }}
                aria-label="Previous gallery image"
                className="absolute left-3 sm:left-6 z-10 h-10 w-10 rounded-full border border-white/25 bg-ink/70 text-ivory hover:bg-brand-green hover:border-brand-green flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
            )}

            <motion.div
              initial={reducedMotion ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reducedMotion ? undefined : { scale: 0.97, opacity: 0, transition: { duration: 0.18, ease: 'easeOut' } }}
              transition={{ duration: reducedMotion ? 0 : 0.26, ease: LIGHTBOX_EASE }}
              className="relative max-h-full max-w-4xl flex items-center justify-center"
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomed((z) => !z);
              }}
            >
              <img
                src={currentImage}
                alt={`${productName} fullscreen view`}
                className={cn(
                  'max-h-[72vh] sm:max-h-[76vh] w-auto max-w-full rounded-[4px] object-contain shadow-2xl transition-transform duration-300 ease-out',
                  isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                )}
              />
            </motion.div>

            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((clampedIdx + 1) % safeImages.length);
                }}
                aria-label="Next gallery image"
                className="absolute right-3 sm:right-6 z-10 h-10 w-10 rounded-full border border-white/25 bg-ink/70 text-ivory hover:bg-brand-green hover:border-brand-green flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnail Switcher */}
          {safeImages.length > 1 && (
            <div
              className="flex items-center justify-center gap-2.5 px-4 py-3 border-t border-white/10 bg-ink/80 overflow-x-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {safeImages.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => onChangeIndex(idx)}
                  aria-label={`Select enlarged image ${idx + 1}`}
                  className={cn(
                    'h-14 w-11 shrink-0 overflow-hidden rounded-[3px] border transition-all',
                    idx === clampedIdx
                      ? 'border-ivory ring-1 ring-ivory opacity-100 scale-105'
                      : 'border-white/20 opacity-55 hover:opacity-90'
                  )}
                >
                  <img src={imgUrl} alt="" className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
