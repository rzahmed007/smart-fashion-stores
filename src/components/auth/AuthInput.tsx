import { useState, type InputHTMLAttributes } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Eye, EyeOff } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

interface AuthInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  id: string;
  label: string;
  value: string;
  required?: boolean;
  error?: string;
  isValid?: boolean;
  showValidation?: boolean;
  isPassword?: boolean;
  showPassword?: boolean;
  onTogglePasswordVisibility?: () => void;
  containerClassName?: string;
}

/**
 * Floating-label input crafted for the Luxury Auth experience:
 * - Warm white fill on ivory canvas, deep heritage-green focus outline
 * - Smooth animated password visibility toggle connecting directly to FashionMuse reactions
 * - Gentle touched-only inline validation without alarming borders before user interaction
 */
export function AuthInput({
  id,
  label,
  value,
  required = false,
  error,
  isValid = false,
  showValidation = false,
  isPassword = false,
  showPassword = false,
  onTogglePasswordVisibility,
  containerClassName,
  className,
  type = 'text',
  onFocus,
  onBlur,
  ...rest
}: AuthInputProps) {
  const [focused, setFocused] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const hasValue = value.length > 0;
  const isFloating = focused || hasValue;
  const displayError = Boolean(error && (showValidation || interacted));
  const displayValid = Boolean(!displayError && isValid && hasValue && !isPassword);
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={cn('w-full', containerClassName)}>
      <div
        className={cn(
          'relative flex items-center rounded-[4px] border bg-white transition-all duration-200',
          displayError
            ? 'border-red-600/80 ring-1 ring-red-600/15'
            : focused
            ? 'border-brand-green ring-2 ring-brand-green/10'
            : 'border-border hover:border-brand-muted'
        )}
      >
        <div className="relative flex-1 min-w-0">
          <input
            id={id}
            type={resolvedType}
            value={value}
            required={required}
            aria-invalid={displayError}
            aria-describedby={displayError ? `${id}-error` : undefined}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              setInteracted(true);
              onBlur?.(e);
            }}
            placeholder=" "
            className={cn(
              'peer w-full h-[52px] bg-transparent px-3.5 pt-4 pb-1.5 font-sans text-sm text-ink placeholder:text-transparent focus:outline-none',
              (isPassword || displayValid) && 'pr-11',
              className
            )}
            {...rest}
          />

          <label
            htmlFor={id}
            className={cn(
              'pointer-events-none absolute left-3.5 transition-all duration-200 origin-left font-sans select-none truncate max-w-[calc(100%-3rem)]',
              isFloating
                ? 'top-1.5 translate-y-0 text-[10.5px] font-medium uppercase tracking-[0.1em]'
                : 'top-1/2 -translate-y-1/2 text-sm',
              displayError
                ? 'text-red-700'
                : focused
                ? 'text-brand-green'
                : 'text-ink-secondary'
            )}
          >
            {label}
            {required && <span className="ml-0.5 text-brand-green">*</span>}
          </label>
        </div>

        {/* Password Toggle */}
        {isPassword && onTogglePasswordVisibility && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onTogglePasswordVisibility}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="mr-1.5 h-9 w-9 rounded-[4px] flex items-center justify-center text-ink-secondary hover:text-brand-green hover:bg-ivory/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green shrink-0"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={showPassword ? 'hide' : 'show'}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, scale: 0.8 }}
                transition={{ duration: reducedMotion ? 0 : 0.14 }}
                className="flex items-center justify-center"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        )}

        {/* Valid Checkmark for text/email/phone */}
        {displayValid && (
          <motion.span
            initial={reducedMotion ? false : { scale: 0.75, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
            aria-hidden="true"
            className="pr-3.5 text-brand-green shrink-0"
          >
            <Check className="w-4 h-4" />
          </motion.span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {displayError && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            initial={reducedMotion ? false : { opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -4, height: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
            className="mt-1.5 font-sans text-xs text-red-700"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
