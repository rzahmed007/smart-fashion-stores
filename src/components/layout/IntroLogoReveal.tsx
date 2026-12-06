import { useEffect, useState } from 'react';
import { SP_LOGO_PATHS } from './spLogoPaths';
import './IntroLogoReveal.css';

/**
 * Phase A (0–250ms arrival): Thin #263F19 and #B49A62 strokes entering from both
 * left and right edges toward the central 1280x1156 logo geometry.
 * Normalized to pathLength=1000 so stroke-dasharray moves cleanly across 100vw.
 */
const INCOMING_RIBBONS = [
  // Left edge -> top circular arc
  {
    id: 'rib-l-top-arc',
    d: 'M -2200 115 C -1250 90, -450 55, 392 108 Q 680 18, 980 165',
    stroke: '#263F19',
    width: 9,
    delay: '0ms',
    duration: '420ms',
  },
  // Left edge -> upper S curve
  {
    id: 'rib-l-s-curve',
    d: 'M -2300 310 C -1300 295, -480 250, 290 290 C 440 415, 595 470, 725 595',
    stroke: '#263F19',
    width: 8,
    delay: '25ms',
    duration: '440ms',
  },
  // Left edge diagonal -> botanical stem & lower ring junction
  {
    id: 'rib-l-botanical',
    d: 'M -2150 680 C -1180 715, -420 825, 244 912 Q 130 650, 175 245',
    stroke: '#263F19',
    width: 9,
    delay: '35ms',
    duration: '450ms',
  },
  // Left edge -> lower S bowl antique gold accent
  {
    id: 'rib-l-gold',
    d: 'M -2050 910 C -1120 855, -360 650, 282 708 Q 480 865, 690 800',
    stroke: '#B49A62',
    width: 6,
    delay: '55ms',
    duration: '430ms',
  },
  // Right edge horizontal -> F top serif bar
  {
    id: 'rib-r-f-top',
    d: 'M 3480 185 C 2420 185, 1680 285, 1098 322 L 624 322',
    stroke: '#263F19',
    width: 9,
    delay: '10ms',
    duration: '430ms',
  },
  // Right edge horizontal -> F wave crossbar
  {
    id: 'rib-r-f-wave',
    d: 'M 3560 540 C 2480 560, 1700 650, 1040 598 C 940 665, 845 590, 792 595',
    stroke: '#263F19',
    width: 8.5,
    delay: '30ms',
    duration: '445ms',
  },
  // Right edge curved -> lower circular arc
  {
    id: 'rib-r-bot-arc',
    d: 'M 3440 885 C 2400 965, 1660 935, 1158 832 Q 700 1180, 244 912',
    stroke: '#263F19',
    width: 8.5,
    delay: '40ms',
    duration: '460ms',
  },
  // Right edge antique gold diagonal -> right dots & vertical F stem
  {
    id: 'rib-r-gold',
    d: 'M 3400 395 C 2360 415, 1620 480, 1190 510 Q 980 660, 712 995',
    stroke: '#B49A62',
    width: 5.5,
    delay: '60ms',
    duration: '440ms',
  },
];

/**
 * Fine botanical & structural construction strokes drawn along exact emblem paths
 * ahead of / synchronized with the SVG mask reveal (Phase B, 150–650ms).
 */
const CONSTRUCTION_STROKES = [
  {
    id: 'c-ring-top',
    d: 'M 392 108 A 562 544 0 0 1 1130 272',
    stroke: '#263F19',
    width: 8,
    delay: '160ms',
    duration: '620ms',
  },
  {
    id: 'c-ring-right',
    d: 'M 1146 296 A 562 544 0 0 1 1212 464',
    stroke: '#263F19',
    width: 8,
    delay: '210ms',
    duration: '560ms',
  },
  {
    id: 'c-ring-bot',
    d: 'M 1158 832 A 562 544 0 0 1 244 912',
    stroke: '#263F19',
    width: 8,
    delay: '180ms',
    duration: '620ms',
  },
  {
    id: 'c-stem',
    d: 'M 244 912 C 135 720, 118 470, 248 232',
    stroke: '#263F19',
    width: 7.5,
    delay: '185ms',
    duration: '580ms',
  },
  {
    id: 'c-leaf-1',
    d: 'M 218 872 C 140 835, 76 792, 42 772 C 95 776, 165 812, 218 872',
    stroke: '#263F19',
    width: 6,
    delay: '220ms',
    duration: '540ms',
  },
  {
    id: 'c-leaf-2',
    d: 'M 164 744 C 102 690, 58 632, 38 594 C 82 622, 134 676, 164 744',
    stroke: '#263F19',
    width: 6,
    delay: '245ms',
    duration: '520ms',
  },
  {
    id: 'c-leaf-3',
    d: 'M 134 576 C 82 518, 42 464, 16 426 C 62 454, 112 510, 134 576',
    stroke: '#263F19',
    width: 6,
    delay: '270ms',
    duration: '510ms',
  },
  {
    id: 'c-leaf-4',
    d: 'M 236 862 C 234 785, 240 692, 206 648 C 194 696, 198 784, 236 862',
    stroke: '#263F19',
    width: 6,
    delay: '260ms',
    duration: '520ms',
  },
  {
    id: 'c-leaf-5',
    d: 'M 150 648 C 166 575, 192 505, 212 462 C 176 492, 146 565, 150 648',
    stroke: '#263F19',
    width: 6,
    delay: '290ms',
    duration: '500ms',
  },
  {
    id: 'c-leaf-6',
    d: 'M 132 450 C 122 368, 138 282, 160 214 C 176 264, 174 356, 132 450',
    stroke: '#263F19',
    width: 6,
    delay: '315ms',
    duration: '490ms',
  },
  {
    id: 'c-letter-s',
    d: 'M 712 200 C 650 132, 518 118, 405 148 C 292 178, 258 264, 295 344 C 338 432, 478 468, 608 518 C 728 564, 765 655, 725 745 C 680 835, 520 865, 392 830 C 318 808, 282 764, 276 704',
    stroke: '#263F19',
    width: 14,
    delay: '200ms',
    duration: '600ms',
  },
  {
    id: 'c-letter-f-stem',
    d: 'M 712 320 L 712 995 M 632 995 L 792 995',
    stroke: '#263F19',
    width: 14,
    delay: '240ms',
    duration: '560ms',
  },
  {
    id: 'c-letter-f-top',
    d: 'M 624 322 L 1098 322 L 1098 394',
    stroke: '#263F19',
    width: 12,
    delay: '260ms',
    duration: '520ms',
  },
  {
    id: 'c-letter-f-wave',
    d: 'M 792 595 C 858 588, 912 652, 976 648 C 1015 644, 1036 622, 1040 598',
    stroke: '#263F19',
    width: 13,
    delay: '290ms',
    duration: '500ms',
  },
];

interface IntroLogoRevealProps {
  onComplete: () => void;
}

/**
 * Full-viewport (100vw x 100dvh) true-center inline SVG logo reveal built
 * directly from S&P.svg vector paths with SVG stroke-dasharray / stroke-dashoffset
 * animations and synchronized SVG masks (~1.2s total).
 */
export function IntroLogoReveal({ onComplete }: IntroLogoRevealProps) {
  const [prefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    const fadeStartMs = prefersReducedMotion ? 160 : 960;
    const finishMs = prefersReducedMotion ? 320 : 1200;

    const fadeTimer = window.setTimeout(() => {
      setIsFinishing(true);
    }, fadeStartMs);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, finishMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete, prefersReducedMotion]);

  return (
    <div
      data-testid="intro-logo-screen"
      role="status"
      aria-label="Loading Smart Fashion Stores"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8F7EE',
        opacity: isFinishing ? 0 : 1,
        transform: isFinishing ? 'scale(1.02)' : 'scale(1)',
        transition: prefersReducedMotion
          ? 'opacity 160ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'opacity 240ms cubic-bezier(0.22, 1, 0.36, 1), transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="z-[100] overflow-hidden select-none pointer-events-auto"
    >
      {/* Sized cleanly: 170px mobile, 200px tablet, 240px desktop, centered in 100vw x 100dvh */}
      <div className="w-[170px] sm:w-[200px] lg:w-[240px] aspect-[1280/1156] flex items-center justify-center shrink-0">
        <svg
          data-testid="intro-logo-svg"
          viewBox="0 0 1280 1156"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full overflow-visible"
        >
          <defs>
            {/* Original extracted S&P.svg vector artwork (sans rectangular #FDFDF6 backdrop) */}
            <g id="sfs-artwork-all">
              {SP_LOGO_PATHS.map((p, idx) => (
                <path key={idx} d={p.d} fill={p.fill} />
              ))}
            </g>

            {/* Primary S contour isolated for stroke-by-stroke cursive mask reveal */}
            <g id="sfs-artwork-letter-s">
              {SP_LOGO_PATHS.filter((p) => p.isS).map((p, idx) => (
                <path key={`s-${idx}`} d={p.d} fill={p.fill} />
              ))}
            </g>

            {/* Everything except primary S so S and F animate cleanly without colliding */}
            <g id="sfs-artwork-non-s">
              {SP_LOGO_PATHS.filter((p) => !p.isS).map((p, idx) => (
                <path key={`ns-${idx}`} d={p.d} fill={p.fill} />
              ))}
            </g>

            {/* Clip boundaries for Botanical, Ring, and F regions */}
            <clipPath id="sfs-clip-botanical" clipPathUnits="userSpaceOnUse">
              <rect x="0" y="170" width="270" height="755" />
            </clipPath>

            <clipPath id="sfs-clip-ring" clipPathUnits="userSpaceOnUse">
              <path
                clipRule="evenodd"
                d="M 0 0 H 1280 V 1156 H 0 Z M 685 78 A 502 490 0 1 0 684.9 78 Z M 0 170 H 268 V 905 H 0 Z"
              />
            </clipPath>

            <clipPath id="sfs-clip-f" clipPathUnits="userSpaceOnUse">
              <rect x="595" y="295" width="525" height="725" />
            </clipPath>

            {/* Mask 1: Botanical leaves sweep upward and outward leaf-by-leaf */}
            <mask id="sfs-mask-botanical" maskUnits="userSpaceOnUse">
              <path
                pathLength={1000}
                d="M 248 920 C 145 720, 120 470, 200 200"
                stroke="#ffffff"
                strokeWidth={220}
                strokeLinecap="round"
                fill="none"
                className="sfs-mask-stroke"
                style={{ animationDelay: '180ms', animationDuration: '440ms' }}
              />
            </mask>

            {/* Mask 2: Circular ring & 4 dots sweep smoothly along top and bottom arcs */}
            <mask id="sfs-mask-ring" maskUnits="userSpaceOnUse">
              <path
                pathLength={1000}
                d="M 380 110 A 562 544 0 0 1 1225 510 A 562 544 0 0 1 1160 835"
                stroke="#ffffff"
                strokeWidth={140}
                strokeLinecap="round"
                fill="none"
                className="sfs-mask-stroke"
                style={{ animationDelay: '165ms', animationDuration: '470ms' }}
              />
              <path
                pathLength={1000}
                d="M 1160 835 A 562 544 0 0 1 240 915"
                stroke="#ffffff"
                strokeWidth={140}
                strokeLinecap="round"
                fill="none"
                className="sfs-mask-stroke"
                style={{ animationDelay: '215ms', animationDuration: '430ms' }}
              />
            </mask>

            {/* Mask 3: Serif S calligraphic spine reveal */}
            <mask id="sfs-mask-s" maskUnits="userSpaceOnUse">
              <path
                pathLength={1000}
                d="M 745 220 C 685 125, 515 112, 392 146 C 275 180, 255 278, 305 356 C 355 436, 498 472, 622 522 C 742 570, 770 668, 720 755 C 668 842, 498 866, 365 824 C 292 800, 262 745, 270 675"
                stroke="#ffffff"
                strokeWidth={155}
                strokeLinecap="round"
                fill="none"
                className="sfs-mask-stroke"
                style={{ animationDelay: '210ms', animationDuration: '480ms' }}
              />
            </mask>

            {/* Mask 4: Serif F top bar, stem & sculptural wave bar reveal */}
            <mask id="sfs-mask-f" maskUnits="userSpaceOnUse">
              <path
                pathLength={1000}
                d="M 1118 355 L 605 355"
                stroke="#ffffff"
                strokeWidth={140}
                strokeLinecap="round"
                fill="none"
                className="sfs-mask-stroke"
                style={{ animationDelay: '230ms', animationDuration: '380ms' }}
              />
              <path
                pathLength={1000}
                d="M 712 295 L 712 1020 M 610 995 L 810 995"
                stroke="#ffffff"
                strokeWidth={155}
                strokeLinecap="round"
                fill="none"
                className="sfs-mask-stroke"
                style={{ animationDelay: '260ms', animationDuration: '430ms' }}
              />
              <path
                pathLength={1000}
                d="M 780 612 C 858 585, 912 652, 976 648 C 1020 644, 1045 615, 1055 595"
                stroke="#ffffff"
                strokeWidth={130}
                strokeLinecap="round"
                fill="none"
                className="sfs-mask-stroke"
                style={{ animationDelay: '300ms', animationDuration: '390ms' }}
              />
            </mask>
          </defs>

          {/* Phase B/C Animated Masked Reveals of Actual Inline S&P.svg Paths */}
          {!prefersReducedMotion && (
            <g>
              <g clipPath="url(#sfs-clip-botanical)">
                <use href="#sfs-artwork-non-s" mask="url(#sfs-mask-botanical)" />
              </g>
              <g clipPath="url(#sfs-clip-ring)">
                <use href="#sfs-artwork-non-s" mask="url(#sfs-mask-ring)" />
              </g>
              <g clipPath="url(#sfs-clip-f)">
                <use href="#sfs-artwork-non-s" mask="url(#sfs-mask-f)" />
              </g>
              <use href="#sfs-artwork-letter-s" mask="url(#sfs-mask-s)" />
            </g>
          )}

          {/* Phase C/D Unified Solid Artwork (zero seam, zero pop; immediate under reduced-motion) */}
          <use
            href="#sfs-artwork-all"
            className="sfs-final-solid"
            style={prefersReducedMotion ? { opacity: 1 } : undefined}
          />

          {/* Phase A (0–250ms arrival): Left & Right Edge Converging Strokes + Phase B Guide Lines */}
          {!prefersReducedMotion && (
            <g aria-hidden="true">
              {INCOMING_RIBBONS.map((r) => (
                <path
                  key={r.id}
                  pathLength={1000}
                  d={r.d}
                  stroke={r.stroke}
                  strokeWidth={r.width}
                  strokeLinecap="round"
                  fill="none"
                  className="sfs-ribbon"
                  style={{
                    animationDelay: r.delay,
                    animationDuration: r.duration,
                  }}
                />
              ))}

              {CONSTRUCTION_STROKES.map((s) => (
                <path
                  key={s.id}
                  pathLength={1000}
                  d={s.d}
                  stroke={s.stroke}
                  strokeWidth={s.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  className="sfs-guide-stroke"
                  style={{
                    animationDelay: s.delay,
                    animationDuration: s.duration,
                  }}
                />
              ))}
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

/**
 * Full-viewport centered static emblem used by React Router Suspense fallback
 * after the once-per-session intro reveal has already completed.
 */
export function StaticLogoFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8F7EE',
      }}
      className="z-[90] overflow-hidden"
    >
      <div className="w-[170px] sm:w-[200px] lg:w-[240px] aspect-[1280/1156] flex items-center justify-center shrink-0">
        <svg
          viewBox="0 0 1280 1156"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="w-full h-full"
        >
          {SP_LOGO_PATHS.map((p, idx) => (
            <path key={idx} d={p.d} fill={p.fill} />
          ))}
        </svg>
      </div>
    </div>
  );
}
