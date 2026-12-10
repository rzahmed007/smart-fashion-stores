import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { Headset, RotateCcw, ShieldCheck, Truck, type LucideIcon } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface StoreBenefitItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  to?: string;
  ariaLabel?: string;
}

const STORE_BENEFITS: StoreBenefitItem[] = [
  {
    id: 'free-shipping',
    title: 'FREE SHIPPING',
    description: 'On eligible orders across India.',
    icon: Truck,
    to: '/shipping-policy',
    ariaLabel: 'Free Shipping — View Shipping Policy',
  },
  {
    id: 'customer-support',
    title: 'CUSTOMER SUPPORT',
    description: "We're here to help with your shopping experience.",
    icon: Headset,
    to: '/contact',
    ariaLabel: 'Customer Support — Visit Contact Us page',
  },
  {
    id: 'seven-day-returns',
    title: '7-DAY RETURNS',
    description: 'Returns and exchanges as per our return policy.',
    icon: RotateCcw,
    to: '/returns-policy',
    ariaLabel: '7-Day Returns — View Returns & Refund Policy',
  },
  {
    id: 'secure-payments',
    title: 'SECURE PAYMENTS',
    description: 'Secure payment processing for your peace of mind.',
    icon: ShieldCheck,
  },
];

export function StoreBenefitsBar() {
  const barRef = useRef<HTMLElement>(null);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [ioUnsupported] = useState(
    () => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined'
  );
  const isInView = useInView(barRef, { once: true, amount: 0.25 });
  const isRevealed = reducedMotion || ioUnsupported || isInView;

  return (
    <section
      ref={barRef}
      aria-label="Store Service Guarantees"
      className="-mt-[1px] bg-ivory border-y border-border"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.6, ease: EDITORIAL_EASE }}
          className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-border/80"
        >
          {STORE_BENEFITS.map((item) => {
            const Icon = item.icon;
            const innerContent = (
              <>
                <Icon
                  className={cn(
                    'w-[22px] h-[22px] text-[#203D19] transition-transform duration-300 ease-out',
                    !reducedMotion && 'group-hover/benefit:-translate-y-0.5'
                  )}
                  strokeWidth={1.35}
                  aria-hidden="true"
                />
                <h3 className="mt-3 typo-label text-[11px] sm:text-xs tracking-[0.16em] text-[#203D19] transition-colors duration-200 group-hover/benefit:text-brand-secondary">
                  {item.title}
                </h3>
                <p className="mt-1.5 font-sans text-xs leading-relaxed text-ink-secondary max-w-[230px]">
                  {item.description}
                </p>
              </>
            );

            const cellClassName =
              'group/benefit flex flex-col items-center justify-start text-center py-6 px-3 sm:py-7 sm:px-5 lg:py-8 lg:px-6 border-border/75 border-b lg:border-b-0 [&:nth-last-child(-n+2)]:border-b-0 odd:border-r lg:odd:border-r-0';

            if (item.to) {
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  aria-label={item.ariaLabel}
                  className={cn(
                    cellClassName,
                    'transition-colors duration-200 hover:bg-white/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-green'
                  )}
                >
                  {innerContent}
                </Link>
              );
            }

            return (
              <div key={item.id} className={cellClassName}>
                {innerContent}
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
