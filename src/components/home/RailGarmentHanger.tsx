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
 * Isolated Indian ethnic garment suspended as a unified physical object with its
 * antique-gold hook and sculpted dark teak wooden hanger.
 * Preserves full aspect ratio across all garments (no horizontal squish) while
 * emphasizing the active piece through natural scale, elevation, and lighting.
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
  const gradientId = useId();
  const absOffset = Math.abs(offset);

  // Natural uniform scale hierarchy (never compresses X-axis disproportionately)
  const sideSign = offset < 0 ? 1 : -1;
  const targetScale = isActive
    ? 1.06
    : isHovered
      ? 0.94
      : absOffset === 1
        ? 0.85
        : absOffset === 2
          ? 0.77
          : 0.72;

  // Ultra-subtle depth angle (max ±12deg so full sleeves, dupatta & hem stay completely clear)
  const targetRotateY = isActive ? 0 : isHovered ? 0 : sideSign * Math.min(12, 4 + absOffset * 3);
  const targetOpacity = isActive ? 1 : isHovered ? 0.99 : Math.max(0.84, 0.95 - absOffset * 0.035);
  const zIndex = isActive ? 50 : isHovered ? 46 : 36 - absOffset * 5;

  // Boutique price tag tilt
  const tagRotate = isActive ? -6 : isHovered ? -8 : -11;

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
        {/* Subtle rAF vertical float + cursor/wave lift wrapper (connected to hanger & garment) */}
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
            {/* Unified Scale & Depth Wrapper anchored at hook suspension point */}
            <motion.div
              initial={false}
              animate={{
                scale: targetScale,
                rotateY: targetRotateY,
                y: isActive ? -2 : isHovered ? -1 : 0,
              }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : {
                      type: 'spring',
                      stiffness: 145,
                      damping: 21,
                      mass: 1.0,
                    }
              }
              style={{
                transformStyle: 'preserve-3d',
                transformOrigin: '50% 6px',
              }}
              className="relative flex flex-col items-center w-full"
            >
              {/* Soft subtle warm highlight halo behind active/hovered garment */}
              {(isActive || isHovered) && (
                <div
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-x-3 top-10 bottom-8 rounded-full transition-opacity duration-500',
                    isActive
                      ? 'bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.85)_0%,rgba(217,186,122,0.12)_48%,transparent_75%)] opacity-100'
                      : 'bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.55)_0%,transparent_72%)] opacity-80'
                  )}
                />
              )}

              {/* Antique-Gold Hook wrapping snugly over the cylindrical rail */}
              <div
                className="relative z-20 flex flex-col items-center pointer-events-none"
                aria-hidden="true"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="drop-shadow-[0_1px_2px_rgba(38,53,31,0.28)]"
                >
                  <path
                    d="M12 2.5C15.2 2.5 17 4.6 17 7.2C17 9.6 15.1 11.1 13.1 12.2C12.3 12.6 12 13.3 12 14.3V22"
                    stroke={isActive ? '#C59E54' : '#9B7D44'}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10.2 3.1C8.6 3.7 7.6 5.1 7.6 6.8"
                    stroke="#F2DFB6"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Boutique Price Hang-Tag anchored to the hanger collar */}
              <motion.div
                initial={false}
                animate={{
                  rotate: tagRotate,
                  scale: isActive ? 1 : 0.9,
                  x: isActive ? 22 : 16,
                  y: isActive ? 14 : 15,
                }}
                transition={
                  reducedMotion ? { duration: 0.01 } : { duration: 0.3, ease: 'easeOut' }
                }
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute top-0 left-1/2 z-30 origin-top-left rounded-[3px] px-2 py-0.5 shadow-[0_4px_10px_rgba(38,53,31,0.26)] border transition-colors duration-200',
                  isActive
                    ? 'bg-brand-green text-ivory border-[#C59E54]/85'
                    : 'bg-[#1F2C18] text-ivory border-[#9B7D44]/65 group-hover:bg-brand-green'
                )}
              >
                <span className="inline-flex items-center gap-1 font-sans text-[10px] font-medium tracking-[0.04em] tabular-nums whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D9BA7A] inline-block shrink-0" />
                  {formatPrice(product.price)}
                </span>
              </motion.div>

              {/* Sculpted Dark Teak & Brass Wooden Hanger tucked inside garment collar */}
              <svg
                viewBox="0 0 180 42"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="w-[46%] -mt-1.5 -mb-4 z-0 pointer-events-none drop-shadow-[0_3px_4px_rgba(38,53,31,0.2)]"
              >
                <defs>
                  <linearGradient
                    id={gradientId}
                    x1="0"
                    y1="0"
                    x2="180"
                    y2="42"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#5C3D24" />
                    <stop offset="50%" stopColor="#3E2816" />
                    <stop offset="100%" stopColor="#2A1B0E" />
                  </linearGradient>
                </defs>
                <rect x="86" y="0" width="8" height="7" rx="2" fill="#B6914A" />
                <path
                  d="M90 6C81 6 73 10.5 50 20.5C30 29.2 12 33.8 7 35.8C4.8 36.7 5.4 40 8 40H172C174.6 40 175.2 36.7 173 35.8C168 33.8 150 29.2 130 20.5C107 10.5 99 6 90 6Z"
                  fill={`url(#${gradientId})`}
                  stroke="#7A5635"
                  strokeWidth="1"
                />
                <path
                  d="M44 25C65 16 78 10 90 10C102 10 115 16 136 25"
                  stroke="#9E7349"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>

              {/* Full-Proportion Isolated Indian Ethnic Garment Cutout */}
              <div
                style={{ height: garmentHeight }}
                className="relative z-10 w-full flex items-start justify-center pointer-events-none"
              >
                <motion.img
                  key={isActive ? imageSrc : product.id}
                  src={imageSrc}
                  alt={`${product.name} — ${product.shortSubtitle}`}
                  loading={absOffset <= 3 ? 'eager' : 'lazy'}
                  draggable={false}
                  initial={isActive && !reducedMotion ? { opacity: 0.65 } : false}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reducedMotion ? 0.01 : 0.3, ease: 'easeOut' }}
                  className={cn(
                    'h-full w-full object-contain object-top transition-[filter] duration-300',
                    isActive
                      ? 'drop-shadow-[0_20px_24px_rgba(38,53,31,0.22)] brightness-[1.02]'
                      : isHovered
                        ? 'drop-shadow-[0_14px_18px_rgba(38,53,31,0.18)] brightness-[0.99]'
                        : 'drop-shadow-[0_10px_14px_rgba(38,53,31,0.14)] brightness-[0.94]'
                  )}
                />
              </div>

              {/* Realistic Floor Contact Shadow beneath the hanging outfit */}
              <div
                aria-hidden="true"
                className={cn(
                  'mt-1 rounded-full transition-all duration-300 pointer-events-none',
                  isActive
                    ? 'h-3 w-[66%] bg-ink/16 blur-[6px]'
                    : isHovered
                      ? 'h-2.5 w-[56%] bg-ink/12 blur-[5px]'
                      : 'h-2 w-[48%] bg-ink/10 blur-[4px]'
                )}
              />
            </motion.div>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
