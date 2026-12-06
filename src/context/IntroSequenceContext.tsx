import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type IntroPhase = 'playing' | 'exiting' | 'done';

interface IntroSequenceContextValue {
  /** Current lifecycle stage of the brand intro curtain -> homepage entrance. */
  introPhase: IntroPhase;
  /** Flips true after initial DOM paint (double-rAF), ensuring CSS keyframes start at 0ms. */
  animationsReady: boolean;
  /** True only when this document load ran the full animated intro sequence. */
  shouldChoreographEntrance: boolean;
  /** Mirrors prefers-reduced-motion media query cleanly. */
  prefersReducedMotion: boolean;
}

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const IntroSequenceContext = createContext<IntroSequenceContextValue>({
  introPhase: 'done',
  animationsReady: true,
  shouldChoreographEntrance: false,
  prefersReducedMotion: false,
});

/**
 * Coordinates intro playback once per full browser document load.
 * Full page loads (initial visit, F5 / Ctrl+R / browser refresh, direct URLs,
 * new tabs) start a fresh React tree and play the complete intro, whereas internal
 * React Router navigations preserve the completed in-memory `done` state.
 */
export function IntroSequenceProvider({ children }: { children: ReactNode }) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(readReducedMotion);
  const [introPhase, setIntroPhase] = useState<IntroPhase>('playing');
  const [animationsReady, setAnimationsReady] = useState<boolean>(false);

  // Synced to the painted frame when animationsReady becomes true (immune to StrictMode double-mount)
  const timelineStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  // Wait for two animation frames after mount before starting both CSS animations
  // and JS exit timers, preventing initial layout work or StrictMode from dropping frames.
  useEffect(() => {
    if (introPhase !== 'playing' || animationsReady) return;

    let raf1 = 0;
    let raf2 = 0;
    let cancelled = false;

    raf1 = window.requestAnimationFrame(() => {
      if (cancelled) return;
      raf2 = window.requestAnimationFrame(() => {
        if (cancelled) return;
        timelineStartRef.current = performance.now();
        setAnimationsReady(true);
      });
    });

    return () => {
      cancelled = true;
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [introPhase, animationsReady]);

  const markComplete = useCallback(() => {
    setIntroPhase('done');
  }, []);

  // Schedule exit & completion strictly relative to timelineStartRef after animationsReady flips true.
  useEffect(() => {
    if (!animationsReady || introPhase === 'done') return;

    if (timelineStartRef.current === null) {
      timelineStartRef.current = performance.now();
    }
    const elapsed = performance.now() - timelineStartRef.current;

    const exitTargetMs = prefersReducedMotion ? 700 : 1560;
    const doneTargetMs = prefersReducedMotion ? 960 : 1980;

    const exitDelay = Math.max(0, exitTargetMs - elapsed);
    const doneDelay = Math.max(0, doneTargetMs - elapsed);

    const exitTimer = window.setTimeout(() => {
      setIntroPhase((prev) => (prev === 'playing' ? 'exiting' : prev));
    }, exitDelay);

    const doneTimer = window.setTimeout(() => {
      markComplete();
    }, doneDelay);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [animationsReady, introPhase, prefersReducedMotion, markComplete]);

  const value = useMemo<IntroSequenceContextValue>(
    () => ({
      introPhase,
      animationsReady,
      shouldChoreographEntrance: !prefersReducedMotion,
      prefersReducedMotion,
    }),
    [introPhase, animationsReady, prefersReducedMotion]
  );

  return (
    <IntroSequenceContext.Provider value={value}>
      {children}
    </IntroSequenceContext.Provider>
  );
}

export function useIntroSequence(): IntroSequenceContextValue {
  return useContext(IntroSequenceContext);
}
