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
  /** True only when this load started with the full animated intro active. */
  shouldChoreographEntrance: boolean;
  /** Mirrors prefers-reduced-motion media query cleanly. */
  prefersReducedMotion: boolean;
}

const INTRO_SESSION_KEY = 'sfs_brand_intro_v2_played';
const DEV_FORCE_STORAGE_KEY = 'sfs_dev_force_intro';

function isDevEnvironment(): boolean {
  const meta = import.meta as unknown as { env?: { DEV?: boolean } };
  if (meta.env?.DEV === true) return true;
  if (typeof window !== 'undefined') {
    const h = window.location.hostname;
    return h === 'localhost' || h === '127.0.0.1';
  }
  return false;
}

function isDevForcedIntro(): boolean {
  if (!isDevEnvironment() || typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === '1' || params.get('replayIntro') === '1') {
      return true;
    }
    return window.localStorage.getItem(DEV_FORCE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function readShouldPlayIntroOnMount(): boolean {
  if (typeof window === 'undefined') return false;
  if (isDevForcedIntro()) return true;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

function writeIntroPlayedFlag(): void {
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore storage restrictions in private browsing modes
  }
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

export function IntroSequenceProvider({ children }: { children: ReactNode }) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(readReducedMotion);
  const [shouldPlaySession] = useState<boolean>(() => readShouldPlayIntroOnMount());
  const [introPhase, setIntroPhase] = useState<IntroPhase>(() =>
    shouldPlaySession ? 'playing' : 'done'
  );
  const [animationsReady, setAnimationsReady] = useState<boolean>(() => !shouldPlaySession);

  // Synced to the painted frame when animationsReady becomes true (immune to StrictMode double-mount)
  const timelineStartRef = useRef<number | null>(null);

  // Expose a convenient development helper on window for QA/testing
  useEffect(() => {
    if (!isDevEnvironment() || typeof window === 'undefined') return;
    const w = window as unknown as {
      __replayIntro?: () => void;
      __setForceIntro?: (enabled: boolean) => void;
    };
    w.__replayIntro = () => {
      try {
        window.sessionStorage.removeItem(INTRO_SESSION_KEY);
      } catch {
        // Ignore
      }
      window.location.reload();
    };
    w.__setForceIntro = (enabled: boolean) => {
      try {
        if (enabled) window.localStorage.setItem(DEV_FORCE_STORAGE_KEY, '1');
        else window.localStorage.removeItem(DEV_FORCE_STORAGE_KEY);
      } catch {
        // Ignore
      }
    };
    return () => {
      delete w.__replayIntro;
      delete w.__setForceIntro;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  // Wait for two animation frames after mount before starting both CSS animations
  // and JS exit timers, preventing homepage layout cost or StrictMode from eating Stage 1.
  useEffect(() => {
    if (!shouldPlaySession || introPhase !== 'playing' || animationsReady) return;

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
  }, [shouldPlaySession, introPhase, animationsReady]);

  const markComplete = useCallback(() => {
    writeIntroPlayedFlag();
    setIntroPhase('done');
  }, []);

  // Schedule exit & completion strictly relative to timelineStartRef after animationsReady flips true.
  useEffect(() => {
    if (!shouldPlaySession || !animationsReady || introPhase === 'done') return;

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
  }, [shouldPlaySession, animationsReady, introPhase, prefersReducedMotion, markComplete]);

  const value = useMemo<IntroSequenceContextValue>(
    () => ({
      introPhase,
      animationsReady,
      shouldChoreographEntrance: shouldPlaySession && !prefersReducedMotion,
      prefersReducedMotion,
    }),
    [introPhase, animationsReady, shouldPlaySession, prefersReducedMotion]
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
