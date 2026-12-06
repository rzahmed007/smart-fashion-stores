import { useId } from 'react';
import { motion } from 'framer-motion';
import type { Product } from '@/types';
import { formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';

interface RailGarmentHangerProps {
  product: Product;
  imageSrc: string;
  index: number;
  xPosition: number;
  offset: number;
  isActive: boolean;
  isHovered: boolean;
  garmentWidth: number;
  garmentHeight: number;
  reducedMotion: boolean;
  swingRef: (el: HTMLDivElement | null) => void;
  floatRef: (el: HTMLDivElement | null) => void;
  onSelect: (index: number) => void;
  onHoverStart: (index: number) => void;
  onHoverEnd: () => void;
}

/**
 * Suspended luxury editorial print frame displaying an authentic Indian ethnic
 * fashion campaign photograph hung from the antique-gold rail rod via a brass
 * & dark-teak print bar clasp.
 * Derives artwork and metadata dynamically from the Product object so any
 * catalog or WordPress item renders with consistent 3:4 editorial framing.
 */
export function RailGarmentHanger({
  product,
  imageSrc,
  index,
  xPosition,
  offset,
  isActive,
  isHovered,
  garmentWidth,
  garmentHeight,
  reducedMotion,
  swingRef,
  floatRef,
  onSelect,
  onHoverStart,
  onHoverEnd,
}: RailGarmentHangerProps) {
  const claspGradientId = useId();
  const absOffset = Math.abs(offset);

  // Editorial depth hierarchy: spotlight centerpiece, crisp hover preview, recessed gallery flanking prints
  const sideSign = offset < 0 ? 1 : -1;
  const targetScale = isActive
    ? 1.07
    : isHovered
      ? 0.96
      : absOffset === 1
        ? 0.86
        : absOffset === 2
          ? 0.78
          : 0.72;

  // Gentle editorial 3D perspective angle (flattens to 0deg on active spotlight or hover focus)
  const targetRotateY = isActive ? 0 : isHovered ? 0 : sideSign * Math.min(11, 4 + absOffset * 2.5);
  const targetOpacity = isActive ? 1 : isHovered ? 0.99 : Math.max(0.84, 0.94 - absOffset * 0.035);
  const zIndex = isActive ? 50 : isHovered ? 46 : 36 - absOffset * 5;

  // Refined angled forest-green price plaque suspended near the brass print clasp
  const tagRotate = isActive ? -5 : isHovered ? -7 : -9;

  return (
    <motion.div
      initial={false}
      animate={{
        x: xPosition,
        opacity: targetOpacity,
      }}
      transition={
        reducedMotion
          ? { duration: 0.01 }
          : {
              type: 'spring',
              stiffness: 135,
              damping: 22,
              mass: 1.05,
            }
      }
      style={{
        width: garmentWidth,
        left: '50%',
        marginLeft: -garmentWidth / 2,
        zIndex,
        perspective: 1400,
      }}
      className="absolute top-0 select-none"
    >
      {/* Unified Suspension Pivot right at the rail bar hook contact point */}
      <div
        ref={swingRef}
        style={{ transformOrigin: '50% 6px', willChange: 'transform' }}
        className="relative flex flex-col items-center"
      >
        {/* Subtle rAF vertical float + cursor/wave lift wrapper */}
        <div
          ref={floatRef}
          style={{ willChange: 'transform' }}
          className="relative w-full flex flex-col items-center"
        >
          <button
            type="button"
            onClick={() => onSelect(index)}
            onMouseEnter={() => onHoverStart(index)}
            onMouseLeave={onHoverEnd}
            onFocus={() => onHoverStart(index)}
            onBlur={onHoverEnd}
            aria-label={`${product.name}, ${product.category}, ${formatPrice(product.price)}`}
            aria-pressed={isActive}
            className={cn(
              'group relative flex w-full flex-col items-center focus-visible:outline-none',
              isActive ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
            )}
          >
            {/* Unified Scale & Depth Wrapper anchored cleanly to rail suspension */}
            <motion.div
              initial={false}
              animate={{
                scale: targetScale,
                rotateY: targetRotateY,
                y: isActive ? -3 : isHovered ? -2 : 0,
              }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : {
                      type: 'spring',
                      stiffness: 150,
                      damping: 22,
                      mass: 1.0,
                    }
              }
              style={{
                transformStyle: 'preserve-3d',
                transformOrigin: '50% 6px',
              }}
              className="relative flex flex-col items-center w-full"
            >
              {/* Soft warm halo behind active spotlight photograph */}
              {(isActive || isHovered) && (
                <div
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute -inset-x-2 top-8 bottom-4 rounded-lg transition-opacity duration-500',
                    isActive
                      ? 'bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.88)_0%,rgba(197,158,84,0.14)_48%,transparent_76%)] opacity-100'
                      : 'bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.55)_0%,transparent_72%)] opacity-80'
                  )}
                />
              )}

              {/* Antique-Gold Suspension Hook & Fine Twin Brass Print Leads */}
              <div
                className="relative z-20 flex flex-col items-center pointer-events-none"
                aria-hidden="true"
              >
                <svg
                  width="24"
                  height="22"
                  viewBox="0 0 24 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="drop-shadow-[0_1px_2px_rgba(38,53,31,0.28)]"
                >
                  <path
                    d="M12 2.2C15.2 2.2 17 4.2 17 6.7C17 9 15.1 10.4 13.1 11.4C12.3 11.8 12 12.5 12 13.4V20.5"
                    stroke={isActive ? '#C59E54' : '#9B7D44'}
                    strokeWidth="2.3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10.2 2.8C8.6 3.4 7.6 4.7 7.6 6.4"
                    stroke="#F2DFB6"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Refined Floating Forest-Green Price Plaque anchored neatly below rail onto print mat corner */}
              <motion.div
                initial={false}
                animate={{
                  rotate: tagRotate,
                  scale: isActive ? 1 : 0.9,
                  x: isActive ? 34 : 26,
                  y: isActive ? 22 : 20,
                }}
                transition={
                  reducedMotion ? { duration: 0.01 } : { duration: 0.3, ease: 'easeOut' }
                }
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute top-0 left-1/2 z-30 origin-top-left rounded-[3px] px-2 py-0.5 border transition-colors duration-200',
                  isActive
                    ? 'bg-brand-green text-ivory border-[#D9BA7A]/85 shadow-[0_6px_14px_rgba(32,63,19,0.28)]'
                    : 'bg-[#1F2C18]/95 text-ivory/95 border-[#9B7D44]/65 shadow-[0_4px_10px_rgba(32,63,19,0.2)] group-hover:bg-brand-green'
                )}
              >
                <span className="inline-flex items-center gap-1 font-sans text-[10px] font-medium tracking-[0.04em] tabular-nums whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D9BA7A] inline-block shrink-0" />
                  {formatPrice(product.price)}
                </span>
              </motion.div>

              {/* Sculpted Dark Teak & Antique-Brass Print Bar Clasp */}
              <div
                aria-hidden="true"
                className="relative z-20 -mt-1 -mb-[2px] w-[54%] pointer-events-none"
              >
                <svg viewBox="0 0 140 12" fill="none" className="w-full h-auto drop-shadow-sm">
                  <defs>
                    <linearGradient
                      id={claspGradientId}
                      x1="0"
                      y1="0"
                      x2="140"
                      y2="0"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#3B2716" />
                      <stop offset="50%" stopColor="#583A22" />
                      <stop offset="100%" stopColor="#2B1C0F" />
                    </linearGradient>
                  </defs>
                  <rect x="65" y="0" width="10" height="4" rx="1.5" fill="#B8924C" />
                  <rect
                    x="4"
                    y="3"
                    width="132"
                    height="7"
                    rx="2"
                    fill={`url(#${claspGradientId})`}
                    stroke="#8C6743"
                    strokeWidth="0.75"
                  />
                  <circle cx="16" cy="6.5" r="1.4" fill="#D9BA7A" />
                  <circle cx="124" cy="6.5" r="1.4" fill="#D9BA7A" />
                </svg>
              </div>

              {/* Floating Editorial Photograph Frame (3:4 Luxury Ivory Print Mat) */}
              <div
                style={{ height: garmentHeight - 24 }}
                className={cn(
                  'relative z-10 w-full rounded-[4px] p-[5px] sm:p-[6px] border transition-all duration-300 pointer-events-none',
                  isActive
                    ? 'bg-[#FCFBF4] border-[#C59E54]/80 shadow-[0_24px_44px_-10px_rgba(32,63,19,0.28),0_8px_18px_-4px_rgba(197,158,84,0.16)]'
                    : isHovered
                      ? 'bg-[#FAF8EE] border-[#BFA87A]/70 shadow-[0_18px_30px_-8px_rgba(32,63,19,0.22)]'
                      : 'bg-[#F5F2E4] border-[#D8D1BD] shadow-[0_10px_20px_-6px_rgba(32,63,19,0.14)]'
                )}
              >
                <div className="relative w-full h-full overflow-hidden rounded-[2px] bg-[#EFECE0]">
                  <motion.img
                    key={isActive ? imageSrc : product.id}
                    src={imageSrc}
                    alt={`${product.name} — ${product.shortSubtitle}`}
                    loading={absOffset <= 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    draggable={false}
                    initial={isActive && !reducedMotion ? { opacity: 0.72 } : false}
                    animate={{ opacity: 1 }}
                    transition={{ duration: reducedMotion ? 0.01 : 0.32, ease: 'easeOut' }}
                    className={cn(
                      'h-full w-full object-cover object-top transition-[filter,transform] duration-500 ease-out',
                      isActive
                        ? 'brightness-[1.02] contrast-[1.01] saturate-[1.03] scale-[1.015]'
                        : isHovered
                          ? 'brightness-100 saturate-100 scale-[1.01]'
                          : 'brightness-[0.94] saturate-[0.9] scale-100'
                    )}
                  />

                  {/* Subtle warm shadow scrim on non-spotlight frames to heighten central clarity */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute inset-0 transition-opacity duration-300',
                      isActive || isHovered
                        ? 'opacity-0'
                        : 'bg-gradient-to-t from-[#1F2C18]/20 via-transparent to-[#FAF9F0]/10 opacity-100'
                    )}
                  />
                </div>
              </div>

              {/* Soft Grounded Atelier Shadow Beneath Editorial Print */}
              <div
                aria-hidden="true"
                className={cn(
                  'mt-1.5 rounded-full transition-all duration-300 pointer-events-none',
                  isActive
                    ? 'h-2.5 w-[72%] bg-ink/18 blur-[6px]'
                    : isHovered
                      ? 'h-2 w-[62%] bg-ink/14 blur-[5px]'
                      : 'h-1.5 w-[52%] bg-ink/10 blur-[4px]'
                )}
              />
            </motion.div>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
