import * as React from 'react';
import { motion, useInView } from 'framer-motion';
import { CrowdCanvas } from '@/components/ui/canvas-crowd';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const CROWD_PALETTE = {
  inkColor: '#CDB882',
  fillColor: '#2E4C1E',
  depthFillColor: '#3B5828',
};

/**
 * Full-width editorial Canvas Crowd illustration placed immediately above the
 * main footer columns as an animated visual transition into the footer.
 */
export function FooterCrowdSection() {
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const [hasLoadError, setHasLoadError] = React.useState(false);

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 640px)');

  const hasEntered = useInView(sectionRef, { once: true, amount: 0.15 });
  const isInViewport = useInView(sectionRef, { once: false, amount: 'some' });

  const handleLoadError = React.useCallback(() => {
    setHasLoadError(true);
  }, []);

  if (hasLoadError) {
    return null;
  }

  return (
    <div
      ref={sectionRef}
      aria-label="Decorative animated crowd atelier illustration"
      className="relative w-full overflow-hidden border-t border-[#B49A62]/30 border-b border-white/15 bg-gradient-to-b from-[#1F3713] via-[#243F17] to-[#263F12]"
    >
      {/* Subtle Top Editorial Signature */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={reducedMotion || hasEntered ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.75, ease: EDITORIAL_EASE }}
        className="mx-auto max-w-container px-4 sm:px-6 lg:px-8 pt-6 sm:pt-7 pb-1 flex items-center justify-center gap-3.5"
      >
        <span aria-hidden="true" className="h-px w-8 sm:w-12 bg-[#B49A62]/45" />
        <p className="font-serif text-[11px] sm:text-xs uppercase tracking-[0.24em] text-[#D8C593]/90">
          Crafted with Character
        </p>
        <span aria-hidden="true" className="h-px w-8 sm:w-12 bg-[#B49A62]/45" />
      </motion.div>

      {/* Canvas Crowd Stage */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={reducedMotion || hasEntered ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.9, delay: 0.08, ease: EDITORIAL_EASE }}
        className="relative w-full h-[160px] sm:h-[205px] lg:h-[245px] touch-pan-y"
      >
        <CrowdCanvas
          src="/images/peeps/all-peeps.png"
          rows={15}
          cols={7}
          palette={CROWD_PALETTE}
          paused={!isInViewport}
          reducedMotion={reducedMotion}
          interactive={isDesktop}
          speedScale={isDesktop ? 0.72 : 0.62}
          maxPeeps={isDesktop ? 26 : isTablet ? 16 : 10}
          onLoadError={handleLoadError}
        />

        {/* Soft side vignettes so silhouettes emerge gently from the forest-green edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#243F17] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#243F17] to-transparent"
        />
        {/* Subtle antique-gold floor accent line above footer columns */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A62]/40 to-transparent"
        />
      </motion.div>
    </div>
  );
}
