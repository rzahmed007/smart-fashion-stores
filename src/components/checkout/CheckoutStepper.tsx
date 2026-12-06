import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

export interface CheckoutStepDef {
  id: string;
  label: string;
  subtitle?: string;
}

interface CheckoutStepperProps {
  steps: CheckoutStepDef[];
  currentStep: number;
  maxCompletedStep: number;
  onSelectStep: (stepIndex: number) => void;
}

/**
 * 21st.dev-inspired responsive multi-step progress indicator:
 * - Desktop/Tablet: Full horizontal numbered track with animated forest-green progress line
 * - Mobile: Compact luxury bar displaying current step & back breadcrumb access
 */
export function CheckoutStepper({
  steps,
  currentStep,
  maxCompletedStep,
  onSelectStep,
}: CheckoutStepperProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const progressPercent = steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 100;

  return (
    <nav aria-label="Checkout progress" className="w-full">
      {/* Compact Mobile Indicator (< sm) */}
      <div className="sm:hidden bg-white border border-border rounded-[4px] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-brand-secondary">
              Step {currentStep + 1} of {steps.length}
            </p>
            <p className="font-serif text-lg font-medium text-ink">
              {steps[currentStep]?.label}
            </p>
          </div>
          {currentStep > 0 && (
            <button
              type="button"
              onClick={() => onSelectStep(currentStep - 1)}
              className="font-sans text-xs font-medium text-brand-green hover:underline"
            >
              Back to {steps[currentStep - 1]?.label}
            </button>
          )}
        </div>

        <div className="relative h-1.5 w-full rounded-full bg-ivory overflow-hidden border border-border/40">
          <motion.div
            initial={false}
            animate={{ width: `${Math.max(12, ((currentStep + 1) / steps.length) * 100)}%` }}
            transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-brand-green"
          />
        </div>
      </div>

      {/* Horizontal Stepper (sm+) */}
      <div className="hidden sm:block bg-white border border-border rounded-[4px] px-5 py-4">
        <div className="relative flex items-center justify-between">
          {/* Connecting Baseline & Progress Fill */}
          <div
            aria-hidden="true"
            className="absolute left-6 right-6 top-4 h-[1.5px] bg-border"
          >
            <motion.div
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: reducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-brand-green"
            />
          </div>

          {steps.map((step, index) => {
            const isCompleted = index < currentStep || (index <= maxCompletedStep && index !== currentStep);
            const isCurrent = index === currentStep;
            const canNavigate = index < currentStep || index <= maxCompletedStep;

            return (
              <button
                key={step.id}
                type="button"
                disabled={!canNavigate}
                onClick={() => canNavigate && onSelectStep(index)}
                aria-current={isCurrent ? 'step' : undefined}
                className={cn(
                  'relative z-10 flex flex-col items-center gap-1.5 group focus-visible:outline-none',
                  canNavigate ? 'cursor-pointer' : 'cursor-default'
                )}
              >
                <span
                  className={cn(
                    'h-8 w-8 rounded-full flex items-center justify-center font-sans text-xs font-semibold border transition-all duration-200',
                    isCurrent
                      ? 'bg-brand-green border-brand-green text-white ring-4 ring-brand-green/10'
                      : isCompleted
                      ? 'bg-ivory border-brand-green text-brand-green group-hover:bg-brand-green group-hover:text-white'
                      : 'bg-white border-border text-ink-secondary'
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </span>
                <span
                  className={cn(
                    'font-sans text-[11px] uppercase tracking-[0.12em] transition-colors',
                    isCurrent
                      ? 'font-semibold text-ink'
                      : isCompleted
                      ? 'font-medium text-brand-green'
                      : 'text-ink-secondary'
                  )}
                >
                  {step.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
