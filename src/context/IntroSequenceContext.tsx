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
  /** Current stage of the coordinated brand intro -> homepage sequence. */
  introPhase: IntroPhase;
  /** True only when this page mount began with the session intro active. */
  shouldChoreographEntrance: boolean;
  /** Advances cleanly when reduced-motion or intro completion fires. */
  prefersReducedMotion: boolean;
}

const INTRO_SESSION_KEY = 'sfs_intro_played';

function readInitialIntroFlag(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

function writeIntroPlayedFlag(): void {
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore storage restrictions in private modes
  }
}

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const IntroSequenceContext = createContext<IntroSequenceContextValue>({
  introPhase: 'done',
  shouldChoreographEntrance: false,
  prefersReducedMotion: false,
});

export function IntroSequenceProvider({ children }: { children: ReactNode }) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(readReducedMotion);

  // Determine once on initial session load whether the intro overlay plays.
  const [shouldPlaySession] = useState<boolean>(() => readInitialIntroFlag());

  const [introPhase, setIntroPhase] = useState<IntroPhase>(() => {
    if (!shouldPlaySession) return 'done';
    return 'playing';
  });

  // Track wall-clock start across React StrictMode double-mounts so timers stay accurate.
  const sequenceStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const markComplete = useCallback(() => {
    writeIntroPlayedFlag();
    setIntroPhase('done');
  }, []);

  useEffect(() => {
    if (!shouldPlaySession || introPhase === 'done') return;

    if (sequenceStartRef.current === null) {
      sequenceStartRef.current = performance.now();
    }
    const elapsed = performance.now() - sequenceStartRef.current;

    const exitTargetMs = prefersReducedMotion ? 180 : 1550;
    const doneTargetMs = prefersReducedMotion ? 380 : 1960;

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
  }, [shouldPlaySession, introPhase, prefersReducedMotion, markComplete]);

  const value = useMemo<IntroSequenceContextValue>(
    () => ({
      introPhase,
      shouldChoreographEntrance: shouldPlaySession && !prefersReducedMotion,
      prefersReducedMotion,
    }),
    [introPhase, shouldPlaySession, prefersReducedMotion]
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
