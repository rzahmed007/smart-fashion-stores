import { useEffect, useId, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useAuthMuse } from '@/components/auth/FashionMuseController';
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface FashionMuseProps {
  compact?: boolean;
  caption?: string;
}

const MUSE_ASSETS = [
  '/images/auth/muse-head.png',
  '/images/auth/muse-body-idle.png',
  '/images/auth/muse-body-cover.png',
  '/images/auth/muse-hand-left.png',
  '/images/auth/muse-hand-right.png',
  '/images/auth/muse-iris-left.png',
  '/images/auth/muse-iris-right.png',
  '/images/auth/muse-expr-welcoming.png',
  '/images/auth/muse-expr-concerned.png',
];

const LUXURY_SPRING = { type: 'spring' as const, stiffness: 195, damping: 24, mass: 0.85 };
const EYE_SPRING = { stiffness: 260, damping: 24, mass: 0.55 };
const HEAD_SPRING = { stiffness: 120, damping: 22, mass: 0.9 };

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function FashionMuse({ compact = false, caption }: FashionMuseProps) {
  const { pose, lookProgress } = useAuthMuse();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const supportsHover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '');
  const stageRef = useRef<HTMLDivElement>(null);

  const [isBlinking, setIsBlinking] = useState(false);

  // Target normalized gaze [-1..1] driven by real pointer tracking OR form typing focus
  const targetNormX = useMotionValue(0);
  const targetNormY = useMotionValue(0);
  const targetHeadNormX = useMotionValue(0);
  const targetHeadNormY = useMotionValue(0);

  // Smooth spring-damped motion values
  const smoothEyeX = useSpring(targetNormX, EYE_SPRING);
  const smoothEyeY = useSpring(targetNormY, EYE_SPRING);
  const smoothHeadX = useSpring(targetHeadNormX, HEAD_SPRING);
  const smoothHeadY = useSpring(targetHeadNormY, HEAD_SPRING);

  // Map normalized [-1..1] cleanly to natural SVG aperture bounds inside viewBox (896x1200)
  // Clamping ±4.8px X & ±2.0px Y keeps natural dark brown irises soulful and 100% bounded inside lashlines
  const pupilDx = useTransform(smoothEyeX, [-1, 1], [-4.8, 4.8]);
  const pupilDy = useTransform(smoothEyeY, [-1, 1], [-2.0, 2.0]);

  // Subtle natural head micro-turn toward cursor (±2.2deg rotation, ±3.5px X, ±2px Y)
  const headCursorRotate = useTransform(smoothHeadX, [-1, 1], [-2.1, 2.1]);
  const headCursorShiftX = useTransform(smoothHeadX, [-1, 1], [-3.5, 3.5]);
  const headCursorShiftY = useTransform(smoothHeadY, [-1, 1], [-2.2, 2.2]);

  const isCovering = pose === 'coveringEyes';
  const isPeeking = pose === 'peeking';
  const isWelcoming = pose === 'welcoming';
  const isConcerned = pose === 'concerned';
  const isLookingAtForm = pose === 'looking';
  const isHandsActive = isCovering || isPeeking;

  // Preload layered PNG assets on mount so pose switches are instantaneous with zero flash
  useEffect(() => {
    MUSE_ASSETS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Irregular natural human blinking timer
  useEffect(() => {
    if (reducedMotion || isCovering) {
      queueMicrotask(() => setIsBlinking(false));
      return;
    }

    let timeoutId = 0;
    let blinkCloseId = 0;
    let cancelled = false;

    const scheduleNextBlink = () => {
      const delay = 2900 + Math.random() * 2900; // irregular 2.9s - 5.8s interval
      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        setIsBlinking(true);
        blinkCloseId = window.setTimeout(() => {
          if (cancelled) return;
          setIsBlinking(false);
          scheduleNextBlink();
        }, 165);
      }, delay);
    };

    scheduleNextBlink();
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      window.clearTimeout(blinkCloseId);
    };
  }, [reducedMotion, isCovering]);

  // Sync gaze & pose fallback when pose changes (e.g., typing in Email glides gaze left toward form)
  useEffect(() => {
    if (reducedMotion) {
      targetNormX.set(0);
      targetNormY.set(0);
      targetHeadNormX.set(0);
      targetHeadNormY.set(0);
      return;
    }

    if (isWelcoming) {
      targetNormX.set(0);
      targetNormY.set(-0.08);
      targetHeadNormX.set(0);
      targetHeadNormY.set(-0.15);
    } else if (isLookingAtForm) {
      // Look gently left toward the active form input as user types
      const formGazeX = clamp(-0.78 + lookProgress * 0.42, -0.88, -0.15);
      targetNormX.set(formGazeX);
      targetNormY.set(0.24);
      targetHeadNormX.set(-0.55 + lookProgress * 0.25);
      targetHeadNormY.set(0.18);
    } else if (isConcerned) {
      targetNormX.set(-0.45);
      targetNormY.set(0.18);
      targetHeadNormX.set(-0.85);
      targetHeadNormY.set(0.15);
    } else if (pose === 'idle' || pose === 'reassuring') {
      targetNormX.set(0);
      targetNormY.set(0);
      targetHeadNormX.set(0);
      targetHeadNormY.set(0);
    }
  }, [
    pose,
    lookProgress,
    reducedMotion,
    isWelcoming,
    isLookingAtForm,
    isConcerned,
    targetNormX,
    targetNormY,
    targetHeadNormX,
    targetHeadNormY,
  ]);

  // Real-time mouse/cursor tracking across desktop illustration panel and surrounding workspace
  useEffect(() => {
    if (reducedMotion || compact || !supportsHover) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (isWelcoming || isCovering) return;
      const el = stageRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      // Exact screen coordinates of the muse's eyes inside viewBox="70 40 756 1080":
      // Eyes sit centered horizontally at ~x=448 (50%) and vertically at y=263 (~20.6% from top of viewBox)
      const eyeCenterX = rect.left + rect.width * 0.5;
      const eyeCenterY = rect.top + rect.height * 0.21;

      const normX = clamp((e.clientX - eyeCenterX) / Math.max(rect.width * 0.65, 280), -1, 1);
      const normY = clamp((e.clientY - eyeCenterY) / Math.max(rect.height * 0.52, 220), -1, 1);

      targetNormX.set(normX);
      targetNormY.set(normY);
      targetHeadNormX.set(normX * 0.85);
      targetHeadNormY.set(normY * 0.7);
    };

    const handleWindowLeave = () => {
      if (!isLookingAtForm && !isConcerned) {
        targetNormX.set(0);
        targetNormY.set(0);
        targetHeadNormX.set(0);
        targetHeadNormY.set(0);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleWindowLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleWindowLeave);
    };
  }, [
    reducedMotion,
    compact,
    supportsHover,
    isWelcoming,
    isCovering,
    isLookingAtForm,
    isConcerned,
    targetNormX,
    targetNormY,
    targetHeadNormX,
    targetHeadNormY,
  ]);

  // Pose-specific subtle gesture overrides
  const poseHeadTilt = isConcerned ? -2.4 : isLookingAtForm ? -1.4 : isWelcoming ? 0.6 : 0;
  const poseHeadLift = isWelcoming ? -3.5 : isConcerned ? 1.5 : 0;

  const statusLabel = isCovering
    ? 'PRIVACY KEPT · EYES VEILED'
    : isPeeking
    ? 'PEEKING AT DETAILS'
    : isWelcoming
    ? 'WELCOME TO SMART FASHION'
    : isConcerned
    ? 'PLEASE VERIFY DETAILS'
    : 'HERITAGE CHANDERI ANARKALI';

  return (
    <div
      className={
        compact
          ? 'relative w-full flex flex-col items-center justify-center pt-1 pb-2 select-none'
          : 'relative w-full h-full flex flex-col justify-between select-none'
      }
    >
      {/* Top editorial bar on Desktop */}
      {!compact && (
        <div className="relative z-10 flex items-center justify-between px-2 pt-1 pb-3">
          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-brand-secondary">
            The Art of Indian Craftsmanship
          </span>
          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-brand-green/80 transition-colors">
            {statusLabel}
          </span>
        </div>
      )}

      {/* Character Stage Frame (~68-75% panel occupancy on desktop) */}
      <div
        ref={stageRef}
        className={
          compact
            ? 'relative w-[205px] sm:w-[235px] aspect-[756/1080] mx-auto flex items-center justify-center'
            : 'relative w-full flex-1 flex items-center justify-center min-h-[420px] xl:min-h-[465px]'
        }
      >
        {/* Subtle Heritage Arch & Floating Botanical Sprigs Behind Cutout */}
        {!compact && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 inset-y-1 flex items-center justify-center"
          >
            <div className="relative w-[84%] max-w-[440px] h-[94%] rounded-t-[240px] rounded-b-[12px] border border-[#D4CCB5]/75 bg-gradient-to-b from-[#FAF8EE]/90 via-[#F8F5E7]/70 to-[#F2EDDA]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
              <div className="absolute inset-3 rounded-t-[228px] rounded-b-[8px] border border-[#DDD6C0]/55" />

              {/* Soft ambient radial warmth behind character silhouette */}
              <motion.div
                animate={
                  isWelcoming
                    ? { scale: [1, 1.07, 1], opacity: [0.6, 0.9, 0.6] }
                    : { scale: 1, opacity: 0.55 }
                }
                transition={{ duration: 2.2, repeat: isWelcoming && !reducedMotion ? Infinity : 0 }}
                className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-[radial-gradient(circle,rgba(197,172,116,0.22)_0%,rgba(32,63,19,0.06)_50%,transparent_75%)] blur-xl"
              />

              {/* Subtle floating left botanical sprig */}
              <motion.svg
                viewBox="0 0 80 140"
                className="absolute left-5 top-[22%] w-12 h-24 text-[#203F13] opacity-20"
                animate={reducedMotion ? undefined : { y: [0, -5, 0], rotate: [0, 1.8, 0] }}
                transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <path
                  d="M42 128 C38 92 34 52 24 14"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M36 94 C20 88 12 74 20 66 C28 72 34 82 36 94 Z"
                  fill="currentColor"
                />
                <path
                  d="M31 62 C18 55 14 40 24 35 C30 43 32 53 31 62 Z"
                  fill="currentColor"
                />
                <path
                  d="M33 74 C48 64 56 50 48 42 C39 50 34 62 33 74 Z"
                  fill="currentColor"
                />
              </motion.svg>

              {/* Subtle floating right botanical sprig */}
              <motion.svg
                viewBox="0 0 80 140"
                className="absolute right-5 top-[26%] w-12 h-24 text-[#9B8550] opacity-25"
                animate={reducedMotion ? undefined : { y: [0, 5, 0], rotate: [0, -1.6, 0] }}
                transition={{ duration: 7.1, repeat: Infinity, ease: 'easeInOut' }}
              >
                <path
                  d="M38 128 C42 92 46 52 56 16"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M44 92 C60 86 68 72 60 64 C52 70 46 80 44 92 Z"
                  fill="currentColor"
                />
                <path
                  d="M49 60 C62 52 65 38 55 33 C50 41 48 51 49 60 Z"
                  fill="currentColor"
                />
                <path
                  d="M45 72 C31 62 24 48 32 40 C40 48 45 60 45 72 Z"
                  fill="currentColor"
                />
              </motion.svg>
            </div>
          </div>
        )}

        {/* Layered 3D / Semi-Realistic Interactive Fashion Muse Canvas */}
        <svg
          viewBox="70 40 756 1080"
          role="img"
          aria-label="Smart Fashion Stores Indian Fashion Muse wearing Deep Forest-Green Chanderi Anarkali"
          className={
            compact
              ? 'relative z-10 w-full h-full drop-shadow-[0_10px_22px_rgba(32,63,19,0.1)]'
              : 'relative z-10 h-[420px] xl:h-[465px] w-auto max-w-[94%] drop-shadow-[0_18px_38px_rgba(32,63,19,0.12)]'
          }
          style={{ overflow: compact ? 'hidden' : 'visible' }}
        >
          <defs>
            {/* Outer safety clipPaths slightly LARGER than muse-head eye apertures so muse-head's real lashes mask edges cleanly with ZERO background bleed */}
            <clipPath id={`eye-clip-l-${uid}`}>
              <ellipse cx="401" cy="264" rx="24" ry="11.5" />
            </clipPath>
            <clipPath id={`eye-clip-r-${uid}`}>
              <ellipse cx="495" cy="264" rx="24" ry="11.5" />
            </clipPath>

            {/* Calibrated warm 3D eyeball sclera matching original studio lighting */}
            <radialGradient id={`sclera-grad-${uid}`} cx="50%" cy="58%" r="58%">
              <stop offset="0%" stopColor="#D6CBC3" />
              <stop offset="65%" stopColor="#BCACA0" />
              <stop offset="100%" stopColor="#8E7566" />
            </radialGradient>

            {/* Soft upper-lash shadow over sclera + top of iris */}
            <linearGradient id={`lash-shadow-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(26, 14, 9, 0.30)" />
              <stop offset="45%" stopColor="rgba(38, 22, 14, 0.08)" />
              <stop offset="100%" stopColor="rgba(38, 22, 14, 0)" />
            </linearGradient>

            {/* Upper eyelid skin tone for smooth organic blink */}
            <linearGradient id={`lid-skin-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9C6A4A" />
              <stop offset="55%" stopColor="#BA8865" />
              <stop offset="88%" stopColor="#9C6C4D" />
              <stop offset="100%" stopColor="#261812" />
            </linearGradient>
          </defs>

          {/* Grounded subtle shadow ellipse at base */}
          <ellipse cx="448" cy="1108" rx="220" ry="22" fill="rgba(32,63,19,0.06)" />

          {/* Gentle Breathing Wrapper (torso + head breathe together seamlessly) */}
          <motion.g
            animate={
              reducedMotion
                ? undefined
                : {
                    scaleY: [1, 1.0065, 1],
                    y: [0, -1.6, 0],
                  }
            }
            transition={{
              duration: 4.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ transformOrigin: '448px 1110px' }}
          >
            {/* LAYER A: TORSO & SLEEVES (Crossfade seamlessly between idle arms & raised sleeves) */}
            <motion.image
              href="/images/auth/muse-body-idle.png"
              x="0"
              y="0"
              width="896"
              height="1200"
              initial={false}
              animate={{ opacity: isHandsActive ? 0 : 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.24, ease: 'easeInOut' }}
            />
            <motion.image
              href="/images/auth/muse-body-cover.png"
              x="0"
              y="0"
              width="896"
              height="1200"
              initial={false}
              animate={{ opacity: isHandsActive ? 1 : 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.24, ease: 'easeInOut' }}
            />

            {/* LAYER B: HEAD, REAL TRACKING PUPILS, BLINK LIDS & FACIAL EXPRESSIONS */}
            <motion.g
              style={{
                transformOrigin: '448px 418px',
                x: reducedMotion ? 0 : headCursorShiftX,
                y: reducedMotion ? 0 : headCursorShiftY,
                rotate: reducedMotion ? 0 : headCursorRotate,
              }}
            >
              <motion.g
                initial={false}
                animate={{
                  rotate: reducedMotion ? 0 : poseHeadTilt,
                  y: reducedMotion ? 0 : poseHeadLift,
                }}
                transition={LUXURY_SPRING}
                style={{ transformOrigin: '448px 418px' }}
              >
                {/* 1. Sclera whites behind eyes (fills slightly past muse-head eye holes so zero ivory background ever bleeds through) */}
                <g clipPath={`url(#eye-clip-l-${uid})`}>
                  <rect x="375" y="252" width="52" height="24" fill={`url(#sclera-grad-${uid})`} />
                  {/* Spring-tracked high-res left iris & pupil (naturally full scale inside almond lid) */}
                  <motion.image
                    href="/images/auth/muse-iris-left.png"
                    x={399 - 15.5}
                    y={263 - 15.5}
                    width="31"
                    height="31"
                    style={{
                      x: pupilDx,
                      y: pupilDy,
                    }}
                  />
                  {/* Upper lash ambient shadow */}
                  <rect x="375" y="252" width="52" height="17" fill={`url(#lash-shadow-${uid})`} />
                  {/* Natural Blink Upper Eyelid */}
                  <motion.rect
                    x="375"
                    y="251"
                    width="52"
                    height="26"
                    fill={`url(#lid-skin-${uid})`}
                    initial={false}
                    animate={{ y: isBlinking ? 0 : -26 }}
                    transition={{ duration: reducedMotion ? 0 : 0.085, ease: 'easeInOut' }}
                  />
                </g>

                <g clipPath={`url(#eye-clip-r-${uid})`}>
                  <rect x="469" y="252" width="52" height="24" fill={`url(#sclera-grad-${uid})`} />
                  {/* Spring-tracked high-res right iris & pupil */}
                  <motion.image
                    href="/images/auth/muse-iris-right.png"
                    x={496 - 15.5}
                    y={263 - 15.5}
                    width="31"
                    height="31"
                    style={{
                      x: pupilDx,
                      y: pupilDy,
                    }}
                  />
                  {/* Upper lash ambient shadow */}
                  <rect x="469" y="252" width="52" height="17" fill={`url(#lash-shadow-${uid})`} />
                  {/* Natural Blink Upper Eyelid */}
                  <motion.rect
                    x="469"
                    y="251"
                    width="52"
                    height="26"
                    fill={`url(#lid-skin-${uid})`}
                    initial={false}
                    animate={{ y: isBlinking ? 0 : -26 }}
                    transition={{ duration: reducedMotion ? 0 : 0.085, ease: 'easeInOut' }}
                  />
                </g>

                {/* 2. High-res cut-out Head (eyelashes, skin, bindi, hair, jhumkas) */}
                <image
                  href="/images/auth/muse-head.png"
                  x="0"
                  y="0"
                  width="896"
                  height="1200"
                />

                {/* 3. Subtle Facial Expression Crossfades (Concerned on Invalid Login / Smiling on Welcome) */}
                <motion.image
                  href="/images/auth/muse-expr-concerned.png"
                  x="0"
                  y="0"
                  width="896"
                  height="1200"
                  initial={false}
                  animate={{ opacity: isConcerned ? 1 : 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
                />
                <motion.image
                  href="/images/auth/muse-expr-welcoming.png"
                  x="0"
                  y="0"
                  width="896"
                  height="1200"
                  initial={false}
                  animate={{ opacity: isWelcoming ? 1 : 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.28, ease: 'easeOut' }}
                />
              </motion.g>
            </motion.g>

            {/* LAYER C: ANIMATED DUAL HANDS FOR PASSWORD COVERING & PEEKING */}
            {/* Pivoted cleanly around wrist cuffs (328, 566) & (568, 566) so hands cover 100% of BOTH eyes */}
            <AnimatePresence>
              {isHandsActive && (
                <>
                  <motion.image
                    key="muse-hand-left"
                    href="/images/auth/muse-hand-left.png"
                    x="0"
                    y="0"
                    width="896"
                    height="1200"
                    initial={
                      reducedMotion
                        ? { opacity: 1, y: 0, rotate: 2.7 }
                        : { opacity: 0, y: 128, rotate: -7 }
                    }
                    animate={
                      isPeeking
                        ? { opacity: 1, y: 44, rotate: -4 }
                        : { opacity: 1, y: 0, rotate: 2.7 }
                    }
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 120, rotate: -6, transition: { duration: 0.22 } }
                    }
                    transition={LUXURY_SPRING}
                    style={{ transformOrigin: '328px 566px' }}
                  />
                  <motion.image
                    key="muse-hand-right"
                    href="/images/auth/muse-hand-right.png"
                    x="0"
                    y="0"
                    width="896"
                    height="1200"
                    initial={
                      reducedMotion
                        ? { opacity: 1, y: 0, rotate: -2.7 }
                        : { opacity: 0, y: 128, rotate: 7 }
                    }
                    animate={
                      isPeeking
                        ? { opacity: 1, y: 58, rotate: 7 }
                        : { opacity: 1, y: 0, rotate: -2.7 }
                    }
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 120, rotate: 6, transition: { duration: 0.22 } }
                    }
                    transition={LUXURY_SPRING}
                    style={{ transformOrigin: '568px 566px' }}
                  />
                </>
              )}
            </AnimatePresence>
          </motion.g>
        </svg>
      </div>

      {/* Bottom editorial serif quote on desktop */}
      {!compact && (
        <div className="relative z-10 flex items-center justify-between px-2 pt-3">
          <p className="font-serif italic text-[13px] tracking-wide text-brand-green/90">
            {caption || 'Tradition, woven into every detail.'}
          </p>
          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-brand-secondary">
            Smart Fashion Muse
          </span>
        </div>
      )}
    </div>
  );
}
