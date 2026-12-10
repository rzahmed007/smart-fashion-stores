import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionTo?: string;
  align?: 'left' | 'center';
  variant?: 'default' | 'editorial';
  inverted?: boolean;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionTo,
  align = 'left',
  variant = 'default',
  inverted = false,
  className,
}: SectionHeaderProps) {
  const headerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [ioUnsupported] = useState(
    () => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined'
  );
  const isInView = useInView(headerRef, { once: true, amount: 0.25 });

  const isEditorial = variant === 'editorial';
  const isCentered = isEditorial || align === 'center';
  const isRevealed = reducedMotion || ioUnsupported || isInView;
  const words = title.trim().split(/\s+/);

  if (isEditorial) {
    return (
      <div
        ref={headerRef}
        className={cn(
          'mb-5 sm:mb-6 lg:mb-6 flex flex-col items-center text-center',
          className
        )}
      >
        {eyebrow && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.65,
              ease: EDITORIAL_EASE,
            }}
            className="mb-2 flex items-center justify-center gap-3 sm:gap-3.5"
          >
            <motion.span
              aria-hidden="true"
              initial={reducedMotion ? false : { scaleX: 0 }}
              animate={isRevealed ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.72,
                delay: reducedMotion ? 0 : 0.06,
                ease: EDITORIAL_EASE,
              }}
              className="block h-px w-7 sm:w-10 origin-right bg-gradient-to-r from-transparent to-[#B59A5B]/80"
            />
            <p className="typo-label text-[10.5px] sm:text-[11px] tracking-[0.2em] text-brand-secondary">
              {eyebrow}
            </p>
            <motion.span
              aria-hidden="true"
              initial={reducedMotion ? false : { scaleX: 0 }}
              animate={isRevealed ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.72,
                delay: reducedMotion ? 0 : 0.06,
                ease: EDITORIAL_EASE,
              }}
              className="block h-px w-7 sm:w-10 origin-left bg-gradient-to-l from-transparent to-[#B59A5B]/80"
            />
          </motion.div>
        )}

        <h2
          aria-label={title}
          className="font-display font-semibold uppercase text-[30px] sm:text-[36px] lg:text-[42px] xl:text-[44px] leading-[1.1] tracking-[-0.012em] text-[#203D19] lg:whitespace-nowrap"
        >
          <span className="sr-only">{title}</span>
          <span
            aria-hidden="true"
            className="inline-flex flex-wrap items-baseline justify-center gap-x-[0.25em] gap-y-0.5"
          >
            {words.map((word, index) => (
              <span
                key={`${word}-${index}`}
                className="inline-block overflow-hidden pb-[0.06em] -mb-[0.06em]"
              >
                <motion.span
                  className="inline-block will-change-transform"
                  initial={reducedMotion ? false : { y: '105%', opacity: 0 }}
                  animate={
                    isRevealed
                      ? { y: '0%', opacity: 1 }
                      : { y: '105%', opacity: 0 }
                  }
                  transition={{
                    duration: reducedMotion ? 0.01 : 0.72,
                    delay: reducedMotion ? 0 : 0.08 + index * 0.065,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </span>
        </h2>

        {subtitle && (
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.68,
              delay: reducedMotion ? 0 : 0.22,
              ease: EDITORIAL_EASE,
            }}
            className="mt-2 max-w-2xl typo-body text-sm sm:text-[15px] leading-snug sm:leading-normal text-ink-secondary"
          >
            {subtitle}
          </motion.p>
        )}

        {actionLabel && actionTo && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.62,
              delay: reducedMotion ? 0 : 0.3,
              ease: EDITORIAL_EASE,
            }}
            className="mt-3 sm:mt-3.5"
          >
            <Link
              to={actionTo}
              className="group/cta inline-flex items-center gap-1.5 typo-label text-[11px] sm:text-[11.5px] tracking-[0.14em] text-[#203D19] border-b border-[#203D19]/35 pb-0.5 hover:border-[#203D19] transition-colors"
            >
              <span>{actionLabel}</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover/cta:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'mb-8 md:mb-10 flex flex-col gap-3',
        isCentered
          ? 'items-center text-center'
          : 'md:flex-row md:items-end md:justify-between',
        className
      )}
    >
      <div className={cn(isCentered ? 'max-w-4xl' : 'max-w-2xl')}>
        {eyebrow && (
          <p
            className={cn(
              'typo-label text-[11px] sm:text-xs mb-2',
              inverted ? 'text-[#E2D6B8]' : 'text-brand-secondary'
            )}
          >
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            'typo-heading uppercase text-[30px] sm:text-[36px] lg:text-[44px] lg:whitespace-nowrap',
            inverted ? 'text-ivory' : 'text-ink'
          )}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={cn(
              'mt-2.5 typo-body text-sm sm:text-[15px]',
              inverted ? 'text-ivory/80' : 'text-ink-secondary'
            )}
          >
            {subtitle}
          </p>
        )}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-2 typo-label text-[11.5px] sm:text-[12.5px] tracking-[0.12em] text-brand-green border-b border-brand-green/40 pb-1 hover:border-brand-green transition-colors self-start md:self-auto"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
