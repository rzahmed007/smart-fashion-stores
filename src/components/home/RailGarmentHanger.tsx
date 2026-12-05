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
  onSelect: (index: number) => void;
  onHoverStart: (index: number) => void;
  onHoverEnd: () => void;
}

/**
 * Isolated Indian ethnic garment suspended from a sculpted teak & antique-gold hanger.
 * Unselected items turn into slender side-profile silhouettes along the boutique rail,
 * while the selected garment rotates forward into full view with natural hanging depth.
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
  onSelect,
  onHoverStart,
  onHoverEnd,
}: RailGarmentHangerProps) {
  const gradientId = useId();
  const absOffset = Math.abs(offset);

  // Side-profile 3D rotation & compression for unselected garments on the rack
  const sideSign = offset < 0 ? 1 : -1;
  const targetRotateY = isActive ? 0 : isHovered ? sideSign * 34 : sideSign * 60;
  const targetScaleX = isActive ? 1 : isHovered ? 0.58 : 0.42;
  const targetScale = isActive ? 1.05 : isHovered ? 0.94 : 0.89 - Math.min(absOffset, 3) * 0.02;
  const targetOpacity = isActive ? 1 : isHovered ? 0.98 : Math.max(0.78, 0.94 - absOffset * 0.04);
  const zIndex = isActive ? 50 : isHovered ? 45 : 35 - absOffset * 4;

  // Tag stays tilted like a physical boutique tag, straightening slightly on focus
  const tagRotate = isActive ? -7 : isHovered ? -9 : -12;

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
              stiffness: 210,
              damping: 26,
              mass: 0.95,
            }
      }
      style={{
        width: garmentWidth,
        left: '50%',
        marginLeft: -garmentWidth / 2,
        zIndex,
        perspective: 1200,
      }}
      className="absolute top-0 select-none"
    >
      {/* 60fps Physics Pendulum Wrapper (rotated directly via rAF around rail hook) */}
      <div
        ref={swingRef}
        style={{ transformOrigin: '50% 6px', willChange: 'transform' }}
        className="relative flex flex-col items-center"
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
          {/* Steel/Gold Hook wrapping cleanly over the horizontal cylindrical rail */}
          <div className="relative z-20 flex flex-col items-center pointer-events-none" aria-hidden="true">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_1px_2px_rgba(38,53,31,0.28)]"
            >
              {/* Hook arch wrapping over rail bar */}
              <path
                d="M12 2.5C15.2 2.5 17 4.6 17 7.2C17 9.6 15.1 11.1 13.1 12.2C12.3 12.6 12 13.3 12 14.3V22"
                stroke={isActive ? '#C59E54' : '#9B7D44'}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Specular highlight on hook */}
              <path
                d="M10.2 3.1C8.6 3.7 7.6 5.1 7.6 6.8"
                stroke="#F2DFB6"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Un-compressed Boutique Price Tag anchored at hanger neck */}
          <motion.div
            initial={false}
            animate={{
              rotate: tagRotate,
              scale: isActive ? 1 : 0.88,
              x: isActive ? 20 : 12,
              y: isActive ? 14 : 15,
            }}
            transition={reducedMotion ? { duration: 0.01 } : { duration: 0.25, ease: 'easeOut' }}
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-0 left-1/2 z-30 origin-top-left rounded-[3px] px-2 py-0.5 shadow-[0_4px_10px_rgba(38,53,31,0.28)] border transition-colors duration-200',
              isActive
                ? 'bg-brand-green text-ivory border-[#C59E54]/80'
                : 'bg-[#1F2C18] text-ivory border-[#9B7D44]/60 group-hover:bg-brand-green'
            )}
          >
            {/* Gold eyelet hole */}
            <span className="inline-flex items-center gap-1 font-sans text-[10px] sm:text-[10.5px] font-medium tracking-[0.04em] tabular-nums whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D9BA7A] inline-block shrink-0" />
              {formatPrice(product.price)}
            </span>
          </motion.div>

          {/* 3D Side-Profile Turning Body (Hanger Shoulders + Transparent Garment Cutout) */}
          <motion.div
            initial={false}
            animate={{
              rotateY: targetRotateY,
              scaleX: targetScaleX,
              scale: targetScale,
            }}
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : {
                    type: 'spring',
                    stiffness: 200,
                    damping: 25,
                    mass: 0.9,
                  }
            }
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: '50% 0%',
            }}
            className="relative -mt-1.5 flex flex-col items-center w-full"
          >
            {/* Sculpted Dark Teak & Brass Wooden Hanger */}
            <svg
              viewBox="0 0 180 42"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="w-[48%] -mb-4 z-0 pointer-events-none drop-shadow-[0_3px_4px_rgba(38,53,31,0.2)]"
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="180" y2="42" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#5C3D24" />
                  <stop offset="50%" stopColor="#3E2816" />
                  <stop offset="100%" stopColor="#2A1B0E" />
                </linearGradient>
              </defs>
              {/* Brass collar ferrule */}
              <rect x="86" y="0" width="8" height="7" rx="2" fill="#B6914A" />
              {/* Wooden contoured shoulders */}
              <path
                d="M90 6C81 6 73 10.5 50 20.5C30 29.2 12 33.8 7 35.8C4.8 36.7 5.4 40 8 40H172C174.6 40 175.2 36.7 173 35.8C168 33.8 150 29.2 130 20.5C107 10.5 99 6 90 6Z"
                fill={`url(#${gradientId})`}
                stroke="#7A5635"
                strokeWidth="1"
              />
              {/* Subtle warm wood highlight */}
              <path
                d="M44 25C65 16 78 10 90 10C102 10 115 16 136 25"
                stroke="#9E7349"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>

            {/* Transparent Isolated Indian Ethnic Garment Cutout (No Box, No Frame) */}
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
                initial={isActive && !reducedMotion ? { opacity: 0.6 } : false}
                animate={{ opacity: 1 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.25, ease: 'easeOut' }}
                className={cn(
                  'h-full w-full object-contain object-top transition-[filter] duration-300',
                  isActive
                    ? 'drop-shadow-[0_18px_22px_rgba(38,53,31,0.22)] brightness-[1.01]'
                    : isHovered
                      ? 'drop-shadow-[0_12px_14px_rgba(38,53,31,0.18)] brightness-[0.97]'
                      : 'drop-shadow-[0_8px_10px_rgba(38,53,31,0.15)] brightness-[0.91]'
                )}
              />
            </div>

            {/* Ground Contact Shadow beneath the hanging hem */}
            <div
              aria-hidden="true"
              className={cn(
                'mt-1 rounded-full transition-all duration-300 pointer-events-none',
                isActive
                  ? 'h-3 w-[68%] bg-ink/15 blur-[6px]'
                  : 'h-2 w-[48%] bg-ink/12 blur-[4px]'
              )}
            />
          </motion.div>
        </button>
      </div>
    </motion.div>
  );
}
