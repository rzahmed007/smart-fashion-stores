import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];
const LOGO_SRC = '/images/logo/S&P.svg';

/**
 * Stage 1 (0–280ms): Converging trajectories entering simultaneously from both
 * the left and right edges of the screen toward the centered 1280x1156 logo box.
 * overflow-visible on the SVG lets coordinates outside 0..1280 span full viewport width.
 */
const INCOMING_RIBBONS = [
  // Left edge horizontal/curved into top circular arc
  {
    id: 'l-top-arc',
    d: 'M -2600 120 C -1450 95, -520 55, 392 108 Q 680 18, 1020 180',
    stroke: '#263F19',
    width: 8,
    delay: 0,
    duration: 0.44,
  },
  // Left edge horizontal into S upper curve
  {
    id: 'l-s-curve',
    d: 'M -2550 320 C -1380 305, -500 265, 290 295 C 440 420, 610 470, 725 600',
    stroke: '#263F19',
    width: 8,
    delay: 0.02,
    duration: 0.45,
  },
  // Left edge ascending diagonal into botanical stem & leaf branch
  {
    id: 'l-botanical',
    d: 'M -2500 660 C -1350 700, -480 820, 244 912 Q 125 640, 175 240',
    stroke: '#263F19',
    width: 9,
    delay: 0.04,
    duration: 0.46,
  },
  // Left edge fine antique gold accent
  {
    id: 'l-gold-diag',
    d: 'M -2400 880 C -1260 830, -420 620, 282 708 Q 480 865, 690 800',
    stroke: '#B49A62',
    width: 5.5,
    delay: 0.05,
    duration: 0.44,
  },
  // Right edge sweeping into upper circular arc & F top serif
  {
    id: 'r-top-f',
    d: 'M 3880 180 C 2660 175, 1760 285, 1098 322 L 624 322',
    stroke: '#263F19',
    width: 8.5,
    delay: 0.01,
    duration: 0.44,
  },
  // Right edge sweeping across F wave bar into center S-F interlock
  {
    id: 'r-crossbar',
    d: 'M 3920 535 C 2680 560, 1780 650, 1040 598 C 940 665, 845 590, 792 595',
    stroke: '#263F19',
    width: 8,
    delay: 0.03,
    duration: 0.46,
  },
  // Right edge curving into lower right circular dots & arc
  {
    id: 'r-lower-arc',
    d: 'M 3840 890 C 2620 970, 1740 940, 1158 832 Q 700 1180, 244 912',
    stroke: '#263F19',
    width: 8,
    delay: 0.04,
    duration: 0.47,
  },
  // Right edge fine antique gold accent
  {
    id: 'r-gold-diag',
    d: 'M 3780 390 C 2540 410, 1680 480, 1190 510 Q 980 660, 712 995',
    stroke: '#B49A62',
    width: 5,
    delay: 0.06,
    duration: 0.45,
  },
];

/**
 * Stage 2 (190–560ms): Geometric stroke trace aligned to S&P.svg (1280 x 1156)
 * so the circular outline, botanical leaves, and S & F letterforms assemble cleanly.
 */
const EMBLEM_STROKES = [
  // Outer ring: top arc -> right upper arc -> lower arc
  {
    id: 'ring-top',
    d: 'M 392 108 A 562 544 0 0 1 1130 272',
    stroke: '#263F19',
    width: 10,
    delay: 0.18,
    duration: 0.34,
  },
  {
    id: 'ring-right-upper',
    d: 'M 1146 296 A 562 544 0 0 1 1212 464',
    stroke: '#263F19',
    width: 10,
    delay: 0.23,
    duration: 0.24,
  },
  {
    id: 'ring-bottom',
    d: 'M 1158 832 A 562 544 0 0 1 244 912',
    stroke: '#263F19',
    width: 10,
    delay: 0.2,
    duration: 0.36,
  },
  // Botanical branch & leaves on left side
  {
    id: 'leaf-stem',
    d: 'M 244 912 C 135 720, 118 470, 248 232',
    stroke: '#263F19',
    width: 9,
    delay: 0.22,
    duration: 0.34,
  },
  {
    id: 'leaf-1',
    d: 'M 218 872 C 140 835, 76 792, 42 772 C 95 776, 165 812, 218 872',
    stroke: '#263F19',
    width: 6.5,
    delay: 0.28,
    duration: 0.25,
  },
  {
    id: 'leaf-2',
    d: 'M 164 744 C 102 690, 58 632, 38 594 C 82 622, 134 676, 164 744',
    stroke: '#263F19',
    width: 6.5,
    delay: 0.3,
    duration: 0.25,
  },
  {
    id: 'leaf-3',
    d: 'M 134 576 C 82 518, 42 464, 16 426 C 62 454, 112 510, 134 576',
    stroke: '#263F19',
    width: 6.5,
    delay: 0.32,
    duration: 0.25,
  },
  {
    id: 'leaf-4',
    d: 'M 236 862 C 234 785, 240 692, 206 648 C 194 696, 198 784, 236 862',
    stroke: '#263F19',
    width: 6.5,
    delay: 0.34,
    duration: 0.24,
  },
  {
    id: 'leaf-5',
    d: 'M 150 648 C 166 575, 192 505, 212 462 C 176 492, 146 565, 150 648',
    stroke: '#263F19',
    width: 6.5,
    delay: 0.36,
    duration: 0.24,
  },
  {
    id: 'leaf-6',
    d: 'M 132 450 C 122 368, 138 282, 160 214 C 176 264, 174 356, 132 450',
    stroke: '#263F19',
    width: 6.5,
    delay: 0.38,
    duration: 0.24,
  },
  // Interlocking Letter S curves
  {
    id: 'letter-s-main',
    d: 'M 712 200 C 650 132, 518 118, 405 148 C 292 178, 258 264, 295 344 C 338 432, 478 468, 608 518 C 728 564, 765 655, 725 745 C 680 835, 520 865, 392 830 C 318 808, 282 764, 276 704',
    stroke: '#263F19',
    width: 24,
    delay: 0.22,
    duration: 0.38,
  },
  // Letter F vertical stem & base serif
  {
    id: 'letter-f-stem',
    d: 'M 712 320 L 712 995 M 632 995 L 792 995',
    stroke: '#263F19',
    width: 22,
    delay: 0.26,
    duration: 0.34,
  },
  // Letter F top crossbar & right serif
  {
    id: 'letter-f-top',
    d: 'M 624 322 L 1098 322 L 1098 394',
    stroke: '#263F19',
    width: 20,
    delay: 0.29,
    duration: 0.3,
  },
  // Letter F sculptural wave crossbar
  {
    id: 'letter-f-wave',
    d: 'M 792 595 C 858 588, 912 652, 976 648 C 1015 644, 1036 622, 1040 598',
    stroke: '#263F19',
    width: 22,
    delay: 0.32,
    duration: 0.28,
  },
];

const RING_DOTS = [
  { cx: 1218, cy: 510, r: 12, delay: 0.35 },
  { cx: 1220, cy: 605, r: 12, delay: 0.38 },
  { cx: 1209, cy: 700, r: 12, delay: 0.41 },
  { cx: 1179, cy: 790, r: 12, delay: 0.44 },
];

interface IntroLogoRevealProps {
  onComplete: () => void;
}

/**
 * Replaces the static full-screen ivory intro screen ("Smart Fashion Stores...")
 * with a crisp 4-stage (~1.2s) architectural stroke convergence that reveals
 * the exact /images/logo/S&P.svg monogram and smoothly uncovers the site.
 */
export function IntroLogoReveal({ onComplete }: IntroLogoRevealProps) {
  const [prefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [svgLoadFailed, setSvgLoadFailed] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Wait briefly on completed logo (~760ms..1000ms), then fade cleanly by 1230ms (<1.3s)
    const fadeStartMs = prefersReducedMotion ? 160 : 1000;
    const finishMs = prefersReducedMotion ? 320 : 1230;

    const fadeTimer = window.setTimeout(() => {
      setIsFadingOut(true);
    }, fadeStartMs);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, finishMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete, prefersReducedMotion]);

  return (
    <motion.div
      data-testid="intro-logo-screen"
      role="status"
      aria-label="Loading Smart Fashion Stores"
      initial={{ opacity: 1 }}
      animate={{ opacity: isFadingOut ? 0 : 1 }}
      transition={{ duration: prefersReducedMotion ? 0.14 : 0.22, ease: EASE_LUXURY }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#F8F7EE] overflow-hidden select-none pointer-events-auto"
    >
      {/* Centered emblem box (~180px mobile -> 244px desktop) */}
      <div className="relative w-[180px] sm:w-[216px] md:w-[244px] aspect-[1280/1156] flex items-center justify-center">
        {/* Stage 3 -> 4: Exact /images/logo/S&P.svg blended invisibly onto #F8F7EE */}
        {!svgLoadFailed && (
          <motion.img
            src={LOGO_SRC}
            alt="Smart Fashion Stores"
            decoding="sync"
            loading="eager"
            onError={() => setSvgLoadFailed(true)}
            initial={
              prefersReducedMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.99 }
            }
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: prefersReducedMotion ? 0 : 0.5,
              duration: prefersReducedMotion ? 0 : 0.28,
              ease: EASE_LUXURY,
            }}
            style={{ filter: 'brightness(1.02) contrast(1.03)' }}
            className="w-full h-full object-contain mix-blend-multiply pointer-events-none"
          />
        )}

        {/* Stage 1 -> 3: Animated converging calligraphic vector strokes */}
        {(!prefersReducedMotion || svgLoadFailed) && (
          <motion.svg
            viewBox="0 0 1280 1156"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            initial={{ opacity: 1 }}
            animate={svgLoadFailed ? { opacity: 1 } : { opacity: 0 }}
            transition={{
              delay: svgLoadFailed ? 0 : 0.56,
              duration: svgLoadFailed ? 0 : 0.22,
              ease: 'easeOut',
            }}
            className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
          >
            {/* Stage 1 (0–280ms): Incoming threads sweeping from left & right screen edges */}
            {!prefersReducedMotion &&
              INCOMING_RIBBONS.map((ribbon) => (
                <motion.path
                  key={ribbon.id}
                  d={ribbon.d}
                  stroke={ribbon.stroke}
                  strokeWidth={ribbon.width}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="0.26 1"
                  initial={{ strokeDashoffset: 0.26, opacity: 1 }}
                  animate={{ strokeDashoffset: -0.78, opacity: 0 }}
                  transition={{
                    strokeDashoffset: {
                      delay: ribbon.delay,
                      duration: ribbon.duration,
                      ease: EASE_LUXURY,
                    },
                    opacity: {
                      delay: ribbon.delay + 0.16,
                      duration: ribbon.duration - 0.12,
                      ease: 'easeOut',
                    },
                  }}
                />
              ))}

            {/* Stage 2 (180–560ms): Monogram, circular ring & botanical assembly */}
            {EMBLEM_STROKES.map((item) => (
              <motion.path
                key={item.id}
                d={item.d}
                stroke={item.stroke}
                strokeWidth={item.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1 1"
                initial={
                  prefersReducedMotion
                    ? { strokeDashoffset: 0, opacity: 1 }
                    : { strokeDashoffset: 1, opacity: 0 }
                }
                animate={{ strokeDashoffset: 0, opacity: 1 }}
                transition={{
                  strokeDashoffset: {
                    delay: prefersReducedMotion ? 0 : item.delay,
                    duration: prefersReducedMotion ? 0 : item.duration,
                    ease: EASE_LUXURY,
                  },
                  opacity: {
                    delay: prefersReducedMotion ? 0 : item.delay,
                    duration: prefersReducedMotion ? 0 : 0.08,
                    ease: 'linear',
                  },
                }}
              />
            ))}

            {/* Right circular accent dots */}
            {RING_DOTS.map((dot, idx) => (
              <motion.circle
                key={`ring-dot-${idx}`}
                cx={dot.cx}
                cy={dot.cy}
                r={dot.r}
                fill={idx % 2 === 1 ? '#B49A62' : '#263F19'}
                initial={
                  prefersReducedMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
                }
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  delay: prefersReducedMotion ? 0 : dot.delay,
                  duration: prefersReducedMotion ? 0 : 0.16,
                  ease: EASE_LUXURY,
                }}
              />
            ))}
          </motion.svg>
        )}
      </div>
    </motion.div>
  );
}

/**
 * Static fallback emblem used for subsequent lazy-route Suspense loads
 * after the once-per-session intro reveal has already completed.
 */
export function StaticLogoFallback() {
  const [failed, setFailed] = useState(false);

  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-[60vh] flex items-center justify-center bg-[#F8F7EE]"
    >
      <div className="w-[140px] sm:w-[172px] aspect-[1280/1156] flex items-center justify-center">
        {!failed ? (
          <img
            src={LOGO_SRC}
            alt="Smart Fashion Stores"
            decoding="sync"
            onError={() => setFailed(true)}
            style={{ filter: 'brightness(1.02) contrast(1.03)' }}
            className="w-full h-full object-contain mix-blend-multiply"
          />
        ) : (
          <svg
            viewBox="0 0 1280 1156"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-full h-full"
          >
            {EMBLEM_STROKES.map((item) => (
              <path
                key={item.id}
                d={item.d}
                stroke={item.stroke}
                strokeWidth={item.width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        )}
      </div>
    </div>
  );
}
