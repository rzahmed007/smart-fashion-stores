import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type MusePoseState =
  | 'idle'
  | 'looking'
  | 'coveringEyes'
  | 'peeking'
  | 'reassuring'
  | 'concerned'
  | 'welcoming';

export type MuseOutfit = 'anarkali' | 'kurti';

interface AuthMuseContextValue {
  pose: MusePoseState;
  lookProgress: number;
  outfit: MuseOutfit;
  setPose: (pose: MusePoseState) => void;
  setLookProgress: (progress: number) => void;
  setOutfit: (outfit: MuseOutfit) => void;
}

const AuthMuseContext = createContext<AuthMuseContextValue | null>(null);

export function AuthMuseProvider({ children }: { children: ReactNode }) {
  const [pose, setPose] = useState<MusePoseState>('idle');
  const [lookProgress, setLookProgress] = useState(0);
  const [outfit, setOutfit] = useState<MuseOutfit>('anarkali');

  const value = useMemo<AuthMuseContextValue>(
    () => ({
      pose,
      lookProgress,
      outfit,
      setPose,
      setLookProgress,
      setOutfit,
    }),
    [pose, lookProgress, outfit]
  );

  return (
    <AuthMuseContext.Provider value={value}>{children}</AuthMuseContext.Provider>
  );
}

export function useAuthMuse(): AuthMuseContextValue {
  const ctx = useContext(AuthMuseContext);
  if (!ctx) {
    return {
      pose: 'idle',
      lookProgress: 0,
      outfit: 'anarkali',
      setPose: () => {},
      setLookProgress: () => {},
      setOutfit: () => {},
    };
  }
  return ctx;
}
