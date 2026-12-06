import { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuthMuse } from '@/components/auth/FashionMuseController';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

const MUSE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FashionMuseProps {
  compact?: boolean;
  caption?: string;
  subcaption?: string;
  className?: string;
}

/**
 * Interactive 3D-shaded Luxury Indian Fashion Muse:
 * - Same consistent editorial model across Login (Forest-Green Chanderi Anarkali)
 *   and Signup (Ivory & Muted-Sage Embroidered Kurti) with crossfaded ensemble changes.
 * - Responds smoothly to form interactions: idle breathing/blink, email pupil focus tracking,
 *   delicate hands covering eyes during password entry, lowering on visibility reveal,
 *   reassuring poise on Forgot Password, and welcoming gesture on auth confirmation.
 */
export function FashionMuse({
  compact = false,
  caption = 'TRADITION, WOVEN INTO EVERY DETAIL.',
  subcaption = 'THE ART OF INDIAN CRAFTSMANSHIP',
  className,
}: FashionMuseProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const { pose, lookProgress, outfit } = useAuthMuse();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [isBlinking, setIsBlinking] = useState(false);

  // Periodic restrained natural eye blink (disabled under prefers-reduced-motion or when eyes covered)
  useEffect(() => {
    if (reducedMotion || pose === 'coveringEyes') {
      setIsBlinking(false);
      return;
    }

    let timeoutId: number;
    const scheduleBlink = () => {
      const waitMs = 3600 + Math.floor(Math.random() * 2200);
      timeoutId = window.setTimeout(() => {
        setIsBlinking(true);
        window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 145);
      }, waitMs);
    };
    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, [reducedMotion, pose]);

  // Compute eye gaze & head posture cleanly
  const isLookingAtForm = pose === 'looking' || pose === 'peeking';
  const pupilShiftX = isLookingAtForm ? -3.4 + lookProgress * 1.4 : pose === 'reassuring' ? -1.4 : 0;
  const pupilShiftY = isLookingAtForm ? 0.9 : pose === 'welcoming' ? -0.4 : 0;

  const headTransform =
    reducedMotion
      ? { rotate: 0, x: 0, y: 0 }
      : pose === 'looking'
      ? { rotate: -2.4, x: -3, y: 1.5 }
      : pose === 'coveringEyes'
      ? { rotate: 1.2, x: 0, y: 2 }
      : pose === 'peeking'
      ? { rotate: -1.6, x: -2, y: 0.5 }
      : pose === 'reassuring'
      ? { rotate: 2.2, x: 1, y: 0 }
      : pose === 'welcoming'
      ? { rotate: -1.2, x: 0, y: 3 }
      : { rotate: 0, x: 0, y: 0 };

  // Natural elbow-wrist kinematic targets matched to shoulder anchor L:(148,246) R:(272,246):
  const leftSleeveD =
    pose === 'coveringEyes'
      ? 'M 148 246 Q 128 212 185 150'
      : pose === 'peeking'
      ? 'M 148 246 Q 126 266 168 226'
      : pose === 'welcoming'
      ? 'M 148 246 Q 130 282 195 252'
      : 'M 148 246 Q 124 292 152 332';

  const rightSleeveD =
    pose === 'coveringEyes'
      ? 'M 272 246 Q 292 212 235 150'
      : pose === 'peeking'
      ? 'M 272 246 Q 294 266 252 226'
      : pose === 'welcoming'
      ? 'M 272 246 Q 290 282 225 252'
      : 'M 272 246 Q 296 292 268 332';

  // Exact wrist anchor points (palms modeled cleanly around local 0,0 -> fingers extend to -42px)
  const leftHandTransform =
    pose === 'coveringEyes'
      ? { x: 185, y: 152, rotate: 6 }
      : pose === 'peeking'
      ? { x: 168, y: 226, rotate: 20 }
      : pose === 'welcoming'
      ? { x: 195, y: 252, rotate: 26 }
      : { x: 152, y: 332, rotate: 152 };

  const rightHandTransform =
    pose === 'coveringEyes'
      ? { x: 235, y: 152, rotate: -6 }
      : pose === 'peeking'
      ? { x: 252, y: 226, rotate: -20 }
      : pose === 'welcoming'
      ? { x: 225, y: 252, rotate: -26 }
      : { x: 268, y: 332, rotate: -152 };

  const mouthPath =
    pose === 'welcoming'
      ? 'M 199 160 Q 210 168 221 160'
      : pose === 'coveringEyes'
      ? 'M 201 161 Q 210 166 219 161'
      : 'M 200 161 Q 210 165.5 220 161';

  const statusWhisper =
    pose === 'coveringEyes'
      ? 'Privacy kept · Eyes veiled'
      : pose === 'peeking'
      ? 'Attentive glance'
      : pose === 'welcoming'
      ? 'Welcome to Smart Fashion Stores'
      : outfit === 'kurti'
      ? 'Ivory & Sage Botanical Kurti'
      : 'Heritage Chanderi Anarkali';

  return (
    <div
      data-testid="fashion-muse"
      data-muse-pose={pose}
      data-muse-outfit={outfit}
      className={cn(
        'relative flex flex-col items-center justify-between w-full h-full select-none',
        className
      )}
    >
      {/* Top Editorial Micro-Header (Desktop / Tablet) */}
      {!compact && (
        <div className="w-full flex items-center justify-between gap-4 px-2 pt-1">
          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-brand-secondary">
            {subcaption}
          </span>
          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-ink-secondary">
            {statusWhisper}
          </span>
        </div>
      )}

      {/* Architectural Portrait Showcase Stage */}
      <div
        className={cn(
          'relative w-full flex items-center justify-center overflow-hidden',
          compact ? 'h-[236px] sm:h-[270px]' : 'flex-1 min-h-[400px] lg:min-h-[470px]'
        )}
      >
        {/* Soft Sunlit Mihrab Halo Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 inset-y-3 rounded-t-full border border-[#D9D4C3]/70 bg-gradient-to-b from-[#FAF8ED] via-[#F5F2E4] to-[#ECE7D5]/60"
        />

        {/* Subtle Botanical Filigree & Floating Dust Mote Accents */}
        {!compact && !reducedMotion && (
          <>
            <motion.span
              aria-hidden="true"
              animate={{ y: [-4, 4, -4], opacity: [0.35, 0.7, 0.35] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute top-14 left-12 h-1.5 w-1.5 rounded-full bg-[#B49A62]"
            />
            <motion.span
              aria-hidden="true"
              animate={{ y: [5, -5, 5], opacity: [0.25, 0.55, 0.25] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute bottom-20 right-14 h-2 w-2 rounded-full bg-brand-secondary/45"
            />
          </>
        )}

        {/* Interactive Volumetric SVG Fashion Muse */}
        <svg
          viewBox="0 0 420 470"
          role="img"
          aria-label={
            outfit === 'kurti'
              ? 'Smart Fashion Stores fashion muse wearing an ivory and sage embroidered kurti'
              : 'Smart Fashion Stores fashion muse wearing a forest-green Chanderi anarkali'
          }
          className={cn(
            'relative z-10 w-auto drop-shadow-[0_18px_28px_rgba(35,63,18,0.10)]',
            compact ? 'h-[232px] sm:h-[264px]' : 'h-[410px] lg:h-[468px] max-w-full'
          )}
        >
          <defs>
            {/* Soft Studio Warm Skin Shading */}
            <radialGradient id={`${uid}-skin-face`} cx="46%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#F5D3BA" />
              <stop offset="68%" stopColor="#E6B291" />
              <stop offset="100%" stopColor="#D39674" />
            </radialGradient>
            <linearGradient id={`${uid}-skin-neck`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#CE9170" />
              <stop offset="45%" stopColor="#E6B291" />
              <stop offset="100%" stopColor="#EAC0A2" />
            </linearGradient>
            <linearGradient id={`${uid}-hand-shade`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F3CCB1" />
              <stop offset="100%" stopColor="#DBA07E" />
            </linearGradient>

            {/* Hair Volumetric Gradient */}
            <linearGradient id={`${uid}-hair-grad`} x1="25%" y1="0%" x2="75%" y2="100%">
              <stop offset="0%" stopColor="#352D28" />
              <stop offset="45%" stopColor="#1E1916" />
              <stop offset="100%" stopColor="#13100E" />
            </linearGradient>

            {/* Forest Green Chanderi Anarkali Shading */}
            <linearGradient id={`${uid}-anarkali-silk`} x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#32551C" />
              <stop offset="50%" stopColor="#233F12" />
              <stop offset="100%" stopColor="#15280A" />
            </linearGradient>
            <linearGradient id={`${uid}-anarkali-dupatta`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#466B2B" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#1E350F" stopOpacity="0.86" />
            </linearGradient>

            {/* Ivory & Sage Kurti Shading */}
            <linearGradient id={`${uid}-kurti-ivory`} x1="20%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#FCFBF3" />
              <stop offset="55%" stopColor="#F1EDDC" />
              <stop offset="100%" stopColor="#E1DBC4" />
            </linearGradient>
            <linearGradient id={`${uid}-kurti-dupatta`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#869D73" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#5D7849" stopOpacity="0.88" />
            </linearGradient>

            {/* Antique Zari Gold Accent */}
            <linearGradient id={`${uid}-gold-zari`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ECD79E" />
              <stop offset="50%" stopColor="#C4A662" />
              <stop offset="100%" stopColor="#8F733B" />
            </linearGradient>

            {/* Almond Eye Clip Paths */}
            <clipPath id={`${uid}-eye-left-clip`}>
              <path d="M 176 130 Q 189 122.5 201 130 Q 189 136 176 130 Z" />
            </clipPath>
            <clipPath id={`${uid}-eye-right-clip`}>
              <path d="M 219 130 Q 231 122.5 244 130 Q 231 136 219 130 Z" />
            </clipPath>
          </defs>

          {/* Subtle Decorative Botanical Branch Motifs Behind Silhouette */}
          <g aria-hidden="true" opacity="0.28" stroke="#5D852D" fill="none" strokeWidth="1.2">
            <path d="M 52 210 C 68 175 74 138 66 95" />
            <path d="M 67 162 Q 52 152 46 138 Q 62 142 68 158 Z" fill="#97A38A" opacity="0.45" />
            <path d="M 69 130 Q 84 120 90 106 Q 76 112 69 128 Z" fill="#97A38A" opacity="0.45" />

            <path d="M 366 260 C 350 220 344 176 355 130" />
            <path d="M 350 205 Q 368 194 374 178 Q 357 185 350 202 Z" fill="#97A38A" opacity="0.45" />
          </g>

          {/* Subtle Welcome Warm Aura Glow on Auth Success */}
          <motion.circle
            cx="210"
            cy="210"
            r="165"
            fill="none"
            stroke={`url(#${uid}-gold-zari)`}
            strokeWidth="1.2"
            initial={false}
            animate={
              pose === 'welcoming' && !reducedMotion
                ? { opacity: [0, 0.55, 0.35], scale: [0.95, 1.03, 1] }
                : { opacity: 0.14, scale: 1 }
            }
            transition={{ duration: 0.6, ease: MUSE_EASE }}
          />

          {/* 1. Back Long Wavy Dark Hair Layer */}
          <motion.g
            animate={
              reducedMotion
                ? undefined
                : {
                    y: pose === 'idle' ? [0, -1.5, 0] : 0,
                  }
            }
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M 155 110 C 138 150 132 212 140 278 C 144 300 164 316 175 292 L 178 210 L 242 210 L 245 292 C 256 316 276 300 280 278 C 288 212 282 150 265 110 Z"
              fill={`url(#${uid}-hair-grad)`}
            />
          </motion.g>

          {/* Main Breathing Torso + Outfit + Arms Container */}
          <motion.g
            animate={
              reducedMotion
                ? undefined
                : {
                    y: [0, -2, 0],
                  }
            }
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {/* 2. Graceful Neck & Sunlit Collarbone Base */}
            <path
              d="M 192 172 L 191 214 C 175 224 148 232 132 246 L 288 246 C 272 232 245 224 229 214 L 228 172 Z"
              fill={`url(#${uid}-skin-neck)`}
            />
            {/* Delicate Gold Hasli / Choker Necklace Accent */}
            <path
              d="M 186 218 Q 210 232 234 218"
              fill="none"
              stroke={`url(#${uid}-gold-zari)`}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="210" cy="227" r="2.6" fill={`url(#${uid}-gold-zari)`} />

            {/* 3. Interactive Outfit Layer (Crossfades cleanly between Forest Anarkali & Ivory Kurti) */}
            <AnimatePresence mode="sync" initial={false}>
              {outfit === 'anarkali' ? (
                <motion.g
                  key="outfit-anarkali"
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.35, ease: 'easeInOut' }}
                >
                  {/* Flared Chanderi Anarkali Dress Torso & Skirt (sleeves handled by articulated arms) */}
                  <path
                    d="M 142 240 C 150 264 154 290 152 318 L 136 470 L 284 470 L 268 318 C 266 290 270 264 278 240 C 262 230 242 224 232 218 L 227 232 Q 210 245 193 232 L 188 218 C 178 224 158 230 142 240 Z"
                    fill={`url(#${uid}-anarkali-silk)`}
                  />

                  {/* Subtle Anarkali Skirt Kalidar Pleat Shadows & Sheen */}
                  <g opacity="0.34" stroke="#0E1C06" strokeWidth="1.4" fill="none">
                    <path d="M 186 338 L 166 470" />
                    <path d="M 201 340 L 194 470" />
                    <path d="M 219 340 L 226 470" />
                    <path d="M 234 338 L 254 470" />
                  </g>

                  {/* Zari Gold Embroidered Mandarin Keyhole Yoke & Cuffs */}
                  <path
                    d="M 189 220 Q 210 242 231 220 L 229 294 L 191 294 Z"
                    fill="none"
                    stroke={`url(#${uid}-gold-zari)`}
                    strokeWidth="2.2"
                  />
                  <line
                    x1="210"
                    y1="236"
                    x2="210"
                    y2="294"
                    stroke={`url(#${uid}-gold-zari)`}
                    strokeWidth="1.6"
                  />
                  {/* Delicate gold floral zari dots */}
                  <g fill="#E4CD92" opacity="0.9">
                    <circle cx="201" cy="248" r="1.4" />
                    <circle cx="219" cy="248" r="1.4" />
                    <circle cx="201" cy="264" r="1.4" />
                    <circle cx="219" cy="264" r="1.4" />
                    <circle cx="201" cy="280" r="1.4" />
                    <circle cx="219" cy="280" r="1.4" />
                  </g>

                  {/* Draped Flowing Organza Dupatta over Left Shoulder */}
                  <path
                    d="M 162 230 C 170 278 198 332 268 386 L 288 470 L 250 470 C 212 396 156 322 142 246 C 148 238 154 233 162 230 Z"
                    fill={`url(#${uid}-anarkali-dupatta)`}
                  />
                  <path
                    d="M 162 230 C 170 278 198 332 268 386"
                    fill="none"
                    stroke={`url(#${uid}-gold-zari)`}
                    strokeWidth="2"
                  />
                </motion.g>
              ) : (
                <motion.g
                  key="outfit-kurti"
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.35, ease: 'easeInOut' }}
                >
                  {/* Warm Ivory Straight Embroidered Kurti Torso */}
                  <path
                    d="M 142 240 C 150 264 154 290 152 318 L 148 470 L 272 470 L 268 318 C 266 290 270 264 278 240 C 262 230 242 224 232 218 L 210 256 L 188 218 C 178 224 158 230 142 240 Z"
                    fill={`url(#${uid}-kurti-ivory)`}
                    stroke="#D9D4C3"
                    strokeWidth="1"
                  />

                  {/* Muted Sage Botanical Vine Embroidery along Notch V-Neckline */}
                  <path
                    d="M 188 220 L 210 256 L 232 220 M 210 256 L 210 326"
                    fill="none"
                    stroke="#5D852D"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <g fill="#5D852D" opacity="0.82">
                    <ellipse cx="201" cy="268" rx="4.5" ry="2.2" transform="rotate(-28 201 268)" />
                    <ellipse cx="219" cy="268" rx="4.5" ry="2.2" transform="rotate(28 219 268)" />
                    <ellipse cx="201" cy="288" rx="4.5" ry="2.2" transform="rotate(-28 201 288)" />
                    <ellipse cx="219" cy="288" rx="4.5" ry="2.2" transform="rotate(28 219 288)" />
                    <ellipse cx="201" cy="308" rx="4.5" ry="2.2" transform="rotate(-28 201 308)" />
                    <ellipse cx="219" cy="308" rx="4.5" ry="2.2" transform="rotate(28 219 308)" />
                  </g>

                  {/* Soft Muted-Sage Dupatta Draped over Left Shoulder */}
                  <path
                    d="M 160 230 C 172 284 202 336 270 392 L 288 470 L 252 470 C 214 398 158 320 142 246 C 147 238 153 233 160 230 Z"
                    fill={`url(#${uid}-kurti-dupatta)`}
                  />
                  <path
                    d="M 160 230 C 172 284 202 336 270 392"
                    fill="none"
                    stroke="#FAF9F0"
                    strokeWidth="1.6"
                    strokeDasharray="3 3"
                  />
                </motion.g>
              )}
            </AnimatePresence>

            {/* 4. Head, Facial Modeling, Eyes, Jewelry, Hair Crown */}
            <motion.g
              style={{ originX: '210px', originY: '175px' }}
              animate={headTransform}
              transition={{ type: 'spring', stiffness: 180, damping: 22 }}
            >
              {/* Ears */}
              <ellipse cx="168" cy="134" rx="5.5" ry="11" fill="#DE9F7E" />
              <ellipse cx="252" cy="134" rx="5.5" ry="11" fill="#DE9F7E" />

              {/* Filigree Gold Jhumka Earrings */}
              <g>
                <circle cx="166.5" cy="147" r="2.6" fill={`url(#${uid}-gold-zari)`} />
                <path d="M 162 156 Q 166.5 149 171 156 Z" fill={`url(#${uid}-gold-zari)`} />
                <circle cx="166.5" cy="158.5" r="2" fill="#FAF9F0" />

                <circle cx="253.5" cy="147" r="2.6" fill={`url(#${uid}-gold-zari)`} />
                <path d="M 249 156 Q 253.5 149 258 156 Z" fill={`url(#${uid}-gold-zari)`} />
                <circle cx="253.5" cy="158.5" r="2" fill="#FAF9F0" />
              </g>

              {/* Sculpted Oval Face */}
              <path
                d="M 171 112 C 171 84 188 70 210 70 C 232 70 249 84 249 112 C 249 144 236 176 210 181 C 184 176 171 144 171 112 Z"
                fill={`url(#${uid}-skin-face)`}
              />

              {/* Subtle Cheekbone Blush & Temple Contour */}
              <ellipse cx="186" cy="145" rx="9" ry="4.5" fill="#D48472" opacity="0.22" />
              <ellipse cx="234" cy="145" rx="9" ry="4.5" fill="#D48472" opacity="0.22" />

              {/* Small Refined Heritage Bindhi */}
              <circle cx="210" cy="111" r="2.1" fill="#233F12" />
              <circle cx="210" cy="111" r="0.8" fill="#C4A662" />

              {/* Eyebrows (gently lift on attentive/looking states) */}
              <motion.g
                animate={{
                  y: isLookingAtForm || pose === 'welcoming' ? -1.4 : 0,
                }}
                transition={{ duration: 0.25, ease: MUSE_EASE }}
                fill="none"
                stroke="#221C18"
                strokeWidth="2.1"
                strokeLinecap="round"
              >
                <path d="M 176 120 Q 189 115.5 201 120" />
                <path d="M 219 120 Q 231 115.5 244 120" />
              </motion.g>

              {/* Left Almond Eye + Iris Pupil Tracking */}
              <g>
                <path
                  d="M 176 130 Q 189 122.5 201 130 Q 189 136 176 130 Z"
                  fill="#FCFBF7"
                />
                <g clipPath={`url(#${uid}-eye-left-clip)`}>
                  <motion.g
                    animate={{ x: pupilShiftX, y: pupilShiftY }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  >
                    <circle cx="189" cy="129.5" r="5" fill="#2B1D14" />
                    <circle cx="189" cy="129.5" r="2.4" fill="#120B08" />
                    <circle cx="190.8" cy="127.6" r="1.4" fill="#FFFFFF" opacity="0.92" />
                  </motion.g>
                </g>
                {/* Eyelid Blink Cover + Fine Kohl Wing */}
                <motion.path
                  d="M 175 130 Q 189 122 202 130"
                  fill="none"
                  stroke="#1C1613"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                {isBlinking && (
                  <path
                    d="M 175 130 Q 189 135 202 130 Q 189 122.5 175 130 Z"
                    fill="#DFAC8D"
                  />
                )}
              </g>

              {/* Right Almond Eye + Iris Pupil Tracking */}
              <g>
                <path
                  d="M 219 130 Q 231 122.5 244 130 Q 231 136 219 130 Z"
                  fill="#FCFBF7"
                />
                <g clipPath={`url(#${uid}-eye-right-clip)`}>
                  <motion.g
                    animate={{ x: pupilShiftX, y: pupilShiftY }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  >
                    <circle cx="231" cy="129.5" r="5" fill="#2B1D14" />
                    <circle cx="231" cy="129.5" r="2.4" fill="#120B08" />
                    <circle cx="232.8" cy="127.6" r="1.4" fill="#FFFFFF" opacity="0.92" />
                  </motion.g>
                </g>
                <motion.path
                  d="M 218 130 Q 231 122 245 130"
                  fill="none"
                  stroke="#1C1613"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                {isBlinking && (
                  <path
                    d="M 218 130 Q 231 135 245 130 Q 231 122.5 218 130 Z"
                    fill="#DFAC8D"
                  />
                )}
              </g>

              {/* Sculpted Nose */}
              <path
                d="M 210 130 L 208 147 Q 210 150.5 214 148"
                fill="none"
                stroke="#C48464"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              {/* Expressive Rosewood Smile */}
              <motion.path
                d={mouthPath}
                fill="none"
                stroke="#B15F56"
                strokeWidth="2.4"
                strokeLinecap="round"
                animate={{ d: mouthPath }}
                transition={{ duration: 0.25, ease: MUSE_EASE }}
              />
              <path
                d="M 203 162 Q 210 166.5 217 162"
                fill="#C8756B"
                opacity="0.35"
              />

              {/* Front Styled Parted Dark Hair Framing Temple */}
              <path
                d="M 210 66 C 180 66 164 88 166 122 C 169 102 184 86 210 86 C 236 86 251 102 254 122 C 256 88 240 66 210 66 Z"
                fill={`url(#${uid}-hair-grad)`}
              />
              {/* Delicate Center Maang-Tikka Accent */}
              <line x1="210" y1="68" x2="210" y2="85" stroke={`url(#${uid}-gold-zari)`} strokeWidth="1.4" />
              <circle cx="210" cy="87.5" r="2.8" fill={`url(#${uid}-gold-zari)`} />
            </motion.g>

            {/* 5. Connected Arm Curves + Sculpted Bangle Hands */}
            <motion.path
              d={leftSleeveD}
              animate={{ d: leftSleeveD }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 210, damping: 24, mass: 0.85 }
              }
              fill="none"
              stroke={outfit === 'kurti' ? '#EFEBD9' : '#233F12'}
              strokeWidth="22"
              strokeLinecap="round"
            />
            <motion.path
              d={rightSleeveD}
              animate={{ d: rightSleeveD }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 210, damping: 24, mass: 0.85 }
              }
              fill="none"
              stroke={outfit === 'kurti' ? '#EFEBD9' : '#233F12'}
              strokeWidth="22"
              strokeLinecap="round"
            />

            {/* Left Wrist, Gold Bangles & Tapered Sculpted Fingers (centered cleanly at 0,0) */}
            <motion.g
              initial={false}
              animate={leftHandTransform}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 210, damping: 24, mass: 0.85 }
              }
            >
              <rect x="-7" y="-8" width="14" height="12" rx="6" fill={`url(#${uid}-hand-shade)`} />
              <line x1="-7" y1="0" x2="7" y2="0" stroke={`url(#${uid}-gold-zari)`} strokeWidth="2.2" />
              <line x1="-7" y1="-4" x2="7" y2="-4" stroke={`url(#${uid}-gold-zari)`} strokeWidth="1.4" />
              <path
                d="M -9 -6 C -11 -18 -10 -28 -6 -38 C -4 -40 -2 -30 -2 -26 C -1 -34 1 -42 3 -42 C 5 -42 6 -33 6 -26 C 8 -33 10 -38 12 -37 C 14 -36 12 -18 9 -6 Z"
                fill={`url(#${uid}-hand-shade)`}
                stroke="#C98A68"
                strokeWidth="0.7"
                strokeLinejoin="round"
              />
            </motion.g>

            {/* Right Wrist, Gold Bangles & Tapered Sculpted Fingers (centered cleanly at 0,0) */}
            <motion.g
              initial={false}
              animate={rightHandTransform}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 210, damping: 24, mass: 0.85 }
              }
            >
              <rect x="-7" y="-8" width="14" height="12" rx="6" fill={`url(#${uid}-hand-shade)`} />
              <line x1="-7" y1="0" x2="7" y2="0" stroke={`url(#${uid}-gold-zari)`} strokeWidth="2.2" />
              <line x1="-7" y1="-4" x2="7" y2="-4" stroke={`url(#${uid}-gold-zari)`} strokeWidth="1.4" />
              <path
                d="M 9 -6 C 11 -18 10 -28 6 -38 C 4 -40 2 -30 2 -26 C 1 -34 -1 -42 -3 -42 C -5 -42 -6 -33 -6 -26 C -8 -33 -10 -38 -12 -37 C -14 -36 -12 -18 -9 -6 Z"
                fill={`url(#${uid}-hand-shade)`}
                stroke="#C98A68"
                strokeWidth="0.7"
                strokeLinejoin="round"
              />
            </motion.g>
          </motion.g>
        </svg>
      </div>

      {/* Bottom Editorial Caption (Desktop / Tablet) */}
      {!compact && (
        <div className="w-full pt-3 border-t border-border/70 flex items-center justify-between gap-4 px-2">
          <p className="font-serif italic text-base text-ink/90">{caption}</p>
          <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-brand-secondary shrink-0">
            Smart Fashion Muse
          </span>
        </div>
      )}
    </div>
  );
}
