import { useIntroSequence } from '@/context/IntroSequenceContext';
import { SP_LOGO_PATHS } from './spLogoPaths';
import './IntroLogoReveal.css';

/**
 * Stage 1 (0–450ms): Multiple bold forest-green and antique-gold strokes enter
 * simultaneously from both left and right edges with horizontal, curved, and
 * diagonal botanical trajectories that converge onto the emblem center.
 */
const INCOMING_RIBBONS = [
  // Left horizontal-curved sweep -> upper circular ring
  {
    id: 'rib-l-top-arc',
    d: 'M -2450 110 C -1320 90, -460 50, 392 108 Q 680 18, 960 155',
    stroke: '#263F19',
    width: 12,
    delay: '0ms',
    duration: '440ms',
  },
  // Left horizontal sweep -> top terminal of S
  {
    id: 'rib-l-s-top',
    d: 'M -2350 220 C -1260 215, -420 180, 415 152 Q 560 135, 705 215',
    stroke: '#263F19',
    width: 11,
    delay: '35ms',
    duration: '430ms',
  },
  // Left diagonal sweep -> S middle curve
  {
    id: 'rib-l-s-spine',
    d: 'M -2400 440 C -1320 400, -460 300, 295 344 C 440 455, 595 495, 725 605',
    stroke: '#263F19',
    width: 12,
    delay: '65ms',
    duration: '450ms',
  },
  // Left diagonal botanical sweep -> stem base & lower ring junction
  {
    id: 'rib-l-botanical',
    d: 'M -2280 960 C -1240 940, -430 925, 244 912 Q 130 660, 175 245',
    stroke: '#263F19',
    width: 13,
    delay: '25ms',
    duration: '460ms',
  },
  // Left antique-gold hairline sweep -> lower S curve
  {
    id: 'rib-l-gold',
    d: 'M -2150 740 C -1140 735, -360 725, 282 708 Q 480 865, 690 800',
    stroke: '#B49A62',
    width: 7,
    delay: '90ms',
    duration: '420ms',
  },
  // Right horizontal sweep -> F top serif bar
  {
    id: 'rib-r-f-top',
    d: 'M 3680 322 C 2540 322, 1740 322, 1098 322 L 624 322',
    stroke: '#263F19',
    width: 13,
    delay: '15ms',
    duration: '440ms',
  },
  // Right horizontal-wave sweep -> F sculptural crossbar
  {
    id: 'rib-r-f-wave',
    d: 'M 3740 605 C 2600 610, 1720 655, 1040 598 C 940 665, 845 590, 792 595',
    stroke: '#263F19',
    width: 12,
    delay: '45ms',
    duration: '455ms',
  },
  // Right curved sweep -> top-right arc & dots perimeter
  {
    id: 'rib-r-upper-arc',
    d: 'M 3580 140 C 2440 165, 1660 220, 1130 272 A 562 544 0 0 1 1212 464',
    stroke: '#263F19',
    width: 11,
    delay: '75ms',
    duration: '440ms',
  },
  // Right lower curved sweep -> bottom circular arc
  {
    id: 'rib-r-bot-arc',
    d: 'M 3620 960 C 2480 980, 1680 940, 1158 832 Q 700 1180, 244 912',
    stroke: '#263F19',
    width: 12,
    delay: '55ms',
    duration: '465ms',
  },
  // Right antique-gold diagonal -> F vertical stem anchor
  {
    id: 'rib-r-gold',
    d: 'M 3500 760 C 2420 790, 1600 890, 712 995 L 712 320',
    stroke: '#B49A62',
    width: 7,
    delay: '105ms',
    duration: '430ms',
  },
];

/**
 * Stage 2 (350–1180ms): Progressive stroke-by-stroke heritage drawing along
 * the emblem paths, synchronizing directly with the directional SVG masks.
 */
const CONSTRUCTION_STROKES = [
  // Circular outline arcs
  {
    id: 'c-ring-top',
    d: 'M 392 108 A 562 544 0 0 1 1130 272',
    stroke: '#263F19',
    width: 9,
    delay: '340ms',
    duration: '620ms',
  },
  {
    id: 'c-ring-right',
    d: 'M 1146 296 A 562 544 0 0 1 1212 464',
    stroke: '#263F19',
    width: 9,
    delay: '420ms',
    duration: '520ms',
  },
  {
    id: 'c-ring-bot',
    d: 'M 1158 832 A 562 544 0 0 1 244 912',
    stroke: '#263F19',
    width: 9,
    delay: '380ms',
    duration: '640ms',
  },
  // Botanical branch: main stem first, followed leaf by leaf upward
  {
    id: 'c-stem',
    d: 'M 244 912 C 135 720, 118 470, 248 232',
    stroke: '#263F19',
    width: 8,
    delay: '420ms',
    duration: '520ms',
  },
  {
    id: 'c-leaf-1',
    d: 'M 218 872 C 140 835, 76 792, 42 772 C 95 776, 165 812, 218 872',
    stroke: '#263F19',
    width: 6.5,
    delay: '500ms',
    duration: '460ms',
  },
  {
    id: 'c-leaf-2',
    d: 'M 164 744 C 102 690, 58 632, 38 594 C 82 622, 134 676, 164 744',
    stroke: '#263F19',
    width: 6.5,
    delay: '545ms',
    duration: '450ms',
  },
  {
    id: 'c-leaf-3',
    d: 'M 134 576 C 82 518, 42 464, 16 426 C 62 454, 112 510, 134 576',
    stroke: '#263F19',
    width: 6.5,
    delay: '590ms',
    duration: '450ms',
  },
  {
    id: 'c-leaf-4',
    d: 'M 236 862 C 234 785, 240 692, 206 648 C 194 696, 198 784, 236 862',
    stroke: '#263F19',
    width: 6.5,
    delay: '560ms',
    duration: '450ms',
  },
  {
    id: 'c-leaf-5',
    d: 'M 150 648 C 166 575, 192 505, 212 462 C 176 492, 146 565, 150 648',
    stroke: '#263F19',
    width: 6.5,
    delay: '620ms',
    duration: '440ms',
  },
  {
    id: 'c-leaf-6',
    d: 'M 132 450 C 122 368, 138 282, 160 214 C 176 264, 174 356, 132 450',
    stroke: '#263F19',
    width: 6.5,
    delay: '670ms',
    duration: '430ms',
  },
  // S & F monogram guiding contours
  {
    id: 'c-letter-s',
    d: 'M 712 200 C 650 132, 518 118, 405 148 C 292 178, 258 264, 295 344 C 338 432, 478 468, 608 518 C 728 564, 765 655, 725 745 C 680 835, 520 865, 392 830 C 318 808, 282 764, 276 704',
    stroke: '#263F19',
    width: 14,
    delay: '490ms',
    duration: '620ms',
  },
  {
    id: 'c-letter-f-top',
    d: 'M 1098 322 L 624 322',
    stroke: '#263F19',
    width: 12,
    delay: '580ms',
    duration: '460ms',
  },
  {
    id: 'c-letter-f-stem',
    d: 'M 712 320 L 712 995 M 632 995 L 792 995',
    stroke: '#263F19',
    width: 14,
    delay: '640ms',
    duration: '520ms',
  },
  {
    id: 'c-letter-f-wave',
    d: 'M 792 595 C 858 588, 912 652, 976 648 C 1015 644, 1036 622, 1040 598',
    stroke: '#263F19',
    width: 13,
    delay: '730ms',
    duration: '450ms',
  },
];

const RIGHT_DOTS_MASK_CIRCLES = [
  { cx: 1218, cy: 510, r: 28, delay: '880ms' },
  { cx: 1220, cy: 605, r: 28, delay: '945ms' },
  { cx: 1209, cy: 700, r: 28, delay: '1010ms' },
  { cx: 1179, cy: 790, r: 28, delay: '1075ms' },
];

/**
 * Full-viewport (100vw x 100dvh) luxury brand logo reveal curtain synchronized
 * with IntroSequenceContext:
 * 0–450ms   : Incoming left/right strokes converge to center
 * 350–1250ms: Real-time circular outline, botanical leaves, S, F, & dot assembly
 * 1200–1550ms: Final solid settlement (scale 0.96 -> 1) & brief editorial hold
 * 1550–1960ms: Coordinated vertical curtain lift revealing live homepage beneath
 */
export function IntroLogoReveal() {
  const { introPhase, animationsReady, prefersReducedMotion } = useIntroSequence();

  if (introPhase === 'done') {
    return null;
  }

  const isExiting = introPhase === 'exiting';

  return (
    <div
      data-testid="intro-logo-screen"
      data-phase={introPhase}
      data-ready={animationsReady ? '1' : '0'}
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
        zIndex: 9999,
        transform: isExiting
          ? prefersReducedMotion
            ? 'translate3d(0, 0, 0)'
            : 'translate3d(0, -100%, 0)'
          : 'translate3d(0, 0, 0)',
        opacity: isExiting && prefersReducedMotion ? 0 : 1,
        transition: prefersReducedMotion
          ? 'opacity 240ms ease-out'
          : 'transform 420ms cubic-bezier(0.76, 0, 0.24, 1)',
        willChange: 'transform, opacity',
      }}
      className="overflow-hidden select-none pointer-events-auto border-b border-[#DDDCCF]/65 shadow-[0_24px_48px_rgba(38,63,25,0.08)]"
    >
      {/* Sized proportionally: 170px mobile, 200px tablet, 240px desktop */}
      <div
        style={{
          opacity: isExiting ? 0 : 1,
          transform: isExiting ? 'scale(0.94) translateY(-10px)' : 'scale(1) translateY(0)',
          transition: prefersReducedMotion
            ? 'opacity 180ms ease-out'
            : 'opacity 220ms ease-out, transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="w-[170px] sm:w-[200px] lg:w-[240px] aspect-[1280/1156] flex items-center justify-center shrink-0"
      >
        <div className={`w-full h-full ${animationsReady ? 'sfs-svg-active' : 'sfs-svg-idle'}`}>
          <div className="sfs-emblem-stage w-full h-full">
          <svg
            data-testid="intro-logo-svg"
            viewBox="0 0 1280 1156"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full overflow-visible"
          >
            <defs>
              {/* Extracted S&P.svg compound vector paths */}
              <g id="sfs-artwork-all">
                {SP_LOGO_PATHS.map((p, idx) => (
                  <path key={idx} d={p.d} fill={p.fill} />
                ))}
              </g>

              {/* Isolated serif S contour for independent stroke wipe */}
              <g id="sfs-artwork-letter-s">
                {SP_LOGO_PATHS.filter((p) => p.isS).map((p, idx) => (
                  <path key={`s-${idx}`} d={p.d} fill={p.fill} />
                ))}
              </g>

              {/* Remaining botanical + ring + F + dots */}
              <g id="sfs-artwork-non-s">
                {SP_LOGO_PATHS.filter((p) => !p.isS).map((p, idx) => (
                  <path key={`ns-${idx}`} d={p.d} fill={p.fill} />
                ))}
              </g>

              {/* Clip boundaries */}
              <clipPath id="sfs-clip-botanical" clipPathUnits="userSpaceOnUse">
                <rect x="0" y="170" width="270" height="755" />
              </clipPath>

              {/* Perimeter ring arcs (excluding inner S/F monogram, left leaves, and right 4 dots) */}
              <clipPath id="sfs-clip-ring" clipPathUnits="userSpaceOnUse">
                <path
                  clipRule="evenodd"
                  d="M 0 0 H 1280 V 1156 H 0 Z M 685 78 A 502 490 0 1 0 684.9 78 Z M 0 170 H 268 V 905 H 0 Z M 1152 480 H 1255 V 818 H 1152 Z"
                />
              </clipPath>

              <clipPath id="sfs-clip-dots" clipPathUnits="userSpaceOnUse">
                <rect x="1152" y="480" width="103" height="338" />
              </clipPath>

              <clipPath id="sfs-clip-f" clipPathUnits="userSpaceOnUse">
                <rect x="595" y="295" width="525" height="725" />
              </clipPath>

              {/* Mask 1: Botanical stem bottom->top, then individual leaves */}
              <mask id="sfs-mask-botanical" maskUnits="userSpaceOnUse">
                <path
                  pathLength={1000}
                  d="M 248 920 C 145 720, 120 470, 200 200"
                  stroke="#ffffff"
                  strokeWidth={225}
                  strokeLinecap="round"
                  fill="none"
                  className="sfs-mask-stroke"
                  style={{ animationDelay: '460ms', animationDuration: '580ms' }}
                />
              </mask>

              {/* Mask 2: Circular outline progressive draw */}
              <mask id="sfs-mask-ring" maskUnits="userSpaceOnUse">
                <path
                  pathLength={1000}
                  d="M 380 110 A 562 544 0 0 1 1215 470"
                  stroke="#ffffff"
                  strokeWidth={145}
                  strokeLinecap="round"
                  fill="none"
                  className="sfs-mask-stroke"
                  style={{ animationDelay: '350ms', animationDuration: '510ms' }}
                />
                <path
                  pathLength={1000}
                  d="M 1165 825 A 562 544 0 0 1 240 915"
                  stroke="#ffffff"
                  strokeWidth={145}
                  strokeLinecap="round"
                  fill="none"
                  className="sfs-mask-stroke"
                  style={{ animationDelay: '410ms', animationDuration: '520ms' }}
                />
              </mask>

              {/* Mask 3: Right decorative circular dots */}
              <mask id="sfs-mask-dots" maskUnits="userSpaceOnUse">
                {RIGHT_DOTS_MASK_CIRCLES.map((dot, idx) => (
                  <circle
                    key={idx}
                    cx={dot.cx}
                    cy={dot.cy}
                    r={dot.r}
                    fill="#ffffff"
                    className="sfs-dot-mask-reveal"
                    style={{ animationDelay: dot.delay }}
                  />
                ))}
              </mask>

              {/* Mask 4: S monogram calligraphic directional sweep */}
              <mask id="sfs-mask-s" maskUnits="userSpaceOnUse">
                <path
                  pathLength={1000}
                  d="M 745 220 C 685 125, 515 112, 392 146 C 275 180, 255 278, 305 356 C 355 436, 498 472, 622 522 C 742 570, 770 668, 720 755 C 668 842, 498 866, 365 824 C 292 800, 262 745, 270 675"
                  stroke="#ffffff"
                  strokeWidth={155}
                  strokeLinecap="round"
                  fill="none"
                  className="sfs-mask-stroke"
                  style={{ animationDelay: '520ms', animationDuration: '580ms' }}
                />
              </mask>

              {/* Mask 5: F monogram top bar, stem & sculptural wave crossbar */}
              <mask id="sfs-mask-f" maskUnits="userSpaceOnUse">
                <path
                  pathLength={1000}
                  d="M 1118 355 L 605 355"
                  stroke="#ffffff"
                  strokeWidth={140}
                  strokeLinecap="round"
                  fill="none"
                  className="sfs-mask-stroke"
                  style={{ animationDelay: '610ms', animationDuration: '380ms' }}
                />
                <path
                  pathLength={1000}
                  d="M 712 295 L 712 1020 M 610 995 L 810 995"
                  stroke="#ffffff"
                  strokeWidth={155}
                  strokeLinecap="round"
                  fill="none"
                  className="sfs-mask-stroke"
                  style={{ animationDelay: '680ms', animationDuration: '430ms' }}
                />
                <path
                  pathLength={1000}
                  d="M 780 612 C 858 585, 912 652, 976 648 C 1020 644, 1045 615, 1055 595"
                  stroke="#ffffff"
                  strokeWidth={130}
                  strokeLinecap="round"
                  fill="none"
                  className="sfs-mask-stroke"
                  style={{ animationDelay: '780ms', animationDuration: '400ms' }}
                />
              </mask>
            </defs>

            {/* Stage 2: Masked real-time element assembly */}
            {!prefersReducedMotion && (
              <g>
                <g clipPath="url(#sfs-clip-botanical)">
                  <use href="#sfs-artwork-non-s" mask="url(#sfs-mask-botanical)" />
                </g>
                <g clipPath="url(#sfs-clip-ring)">
                  <use href="#sfs-artwork-non-s" mask="url(#sfs-mask-ring)" />
                </g>
                <g clipPath="url(#sfs-clip-dots)">
                  <use href="#sfs-artwork-non-s" mask="url(#sfs-mask-dots)" />
                </g>
                <g clipPath="url(#sfs-clip-f)">
                  <use href="#sfs-artwork-non-s" mask="url(#sfs-mask-f)" />
                </g>
                <use href="#sfs-artwork-letter-s" mask="url(#sfs-mask-s)" />
              </g>
            )}

            {/* Stage 3: Unified crisp original vector artwork lock */}
            <use
              href="#sfs-artwork-all"
              className="sfs-final-solid"
              style={prefersReducedMotion ? { opacity: 1 } : undefined}
            />

            {/* Stage 1 & 2: Left/right converging trajectories & guide contours */}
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
      </div>
    </div>
  );
}

/**
 * Centered static vector fallback for slow React Router lazy chunk loads.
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
