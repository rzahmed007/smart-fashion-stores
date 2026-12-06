import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

type StrengthTier = 'empty' | 'Weak' | 'Medium' | 'Strong';

function evaluatePasswordStrength(password: string): {
  tier: StrengthTier;
  score: 0 | 1 | 2 | 3;
} {
  if (!password) return { tier: 'empty', score: 0 };

  let points = 0;
  if (password.length >= 6) points += 1;
  if (password.length >= 10) points += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) points += 1;
  if (/\d/.test(password)) points += 1;
  if (/[^A-Za-z0-9]/.test(password)) points += 1;

  if (password.length < 6 || points <= 1) return { tier: 'Weak', score: 1 };
  if (points <= 3) return { tier: 'Medium', score: 2 };
  return { tier: 'Strong', score: 3 };
}

/**
 * Discreet 3-bar password strength meter matching the ivory/sage/forest palette.
 * Evaluates strictly in memory without logging or transmitting raw password values.
 */
export function PasswordStrength({ password }: { password: string }) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const { tier, score } = evaluatePasswordStrength(password);

  if (tier === 'empty') return null;

  return (
    <div className="space-y-1.5 pt-0.5" aria-live="polite">
      <div className="grid grid-cols-3 gap-1.5">
        {[1, 2, 3].map((segment) => {
          const active = score >= segment;
          return (
            <span
              key={segment}
              className={cn(
                'h-1 rounded-full',
                !reducedMotion && 'transition-colors duration-300',
                !active
                  ? 'bg-border/70'
                  : score === 1
                  ? 'bg-[#B49A62]'
                  : score === 2
                  ? 'bg-brand-secondary'
                  : 'bg-brand-green'
              )}
            />
          );
        })}
      </div>
      <div className="flex items-center justify-between font-sans text-[11px]">
        <span className="text-ink-secondary">Password strength</span>
        <span
          className={cn(
            'font-medium',
            score === 1
              ? 'text-[#8C703C]'
              : score === 2
              ? 'text-brand-secondary'
              : 'text-brand-green'
          )}
        >
          {tier}
        </span>
      </div>
    </div>
  );
}
