import { type ButtonHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

interface AuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingLabel?: string;
}

export function AuthButton({
  children,
  loading = false,
  loadingLabel,
  disabled,
  className,
  ...rest
}: AuthButtonProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDisabled = Boolean(disabled || loading);

  return (
    <motion.button
      disabled={isDisabled}
      whileTap={!isDisabled && !reducedMotion ? { scale: 0.985 } : undefined}
      className={cn(
        'w-full h-12 rounded-[4px] bg-brand-green text-white font-sans text-xs sm:text-sm font-medium uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all duration-200 hover:bg-brand-green-hover hover:shadow-sm disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2',
        className
      )}
      {...(rest as Record<string, unknown>)}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>{loadingLabel ?? 'Please Wait…'}</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
}
