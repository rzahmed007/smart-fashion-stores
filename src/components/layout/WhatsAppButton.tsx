import { useCallback, useEffect, useState, type RefObject } from 'react';
import { useLocation } from 'react-router-dom';
import { WhatsAppBrandIcon } from '@/components/ui/WhatsAppBrandIcon';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { BUSINESS_INFO } from '@/data/brandContent';
import { cn } from '@/utils/cn';

interface WhatsAppButtonProps {
  message?: string;
  footerBottomRef?: RefObject<HTMLDivElement>;
}

/**
 * Floating WhatsApp Concierge button with IntersectionObserver-driven footer
 * avoidance so it never overlaps footer payment logos, copyright text, or
 * mobile bottom navigation.
 */
export function WhatsAppButton({
  message = 'Hello Smart Fashion Stores, I would like styling and product assistance.',
  footerBottomRef,
}: WhatsAppButtonProps) {
  const { pathname } = useLocation();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const [footerLiftPx, setFooterLiftPx] = useState<number | null>(null);

  const isCheckout = pathname.startsWith('/checkout');
  const isAuthRoute =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/forgot-password';
  const hideOnMobileStickyPages =
    pathname.startsWith('/product/') || isCheckout || isAuthRoute;

  const updateFooterClearance = useCallback(() => {
    const target = footerBottomRef?.current;
    if (!target || typeof window === 'undefined') {
      setFooterLiftPx(null);
      return;
    }
    const rect = target.getBoundingClientRect();
    const baseBottom = isDesktop ? 20 : 76;
    const desiredBottom = Math.ceil(window.innerHeight - rect.top + 12);
    const maxSafeBottom = Math.max(baseBottom, window.innerHeight - 110);

    if (rect.top < window.innerHeight - baseBottom && desiredBottom <= maxSafeBottom) {
      setFooterLiftPx(Math.max(baseBottom, desiredBottom));
    } else {
      setFooterLiftPx(null);
    }
  }, [footerBottomRef, isDesktop]);

  useEffect(() => {
    const target = footerBottomRef?.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setIsFooterVisible(false);
      setFooterLiftPx(null);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsFooterVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          updateFooterClearance();
        } else {
          setFooterLiftPx(null);
        }
      },
      { threshold: [0, 0.05, 0.2, 0.5, 1] }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [footerBottomRef, pathname, updateFooterClearance]);

  useEffect(() => {
    if (!isFooterVisible) return;

    let rafId = 0;
    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateFooterClearance();
      });
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [isFooterVisible, updateFooterClearance]);

  if (isCheckout) return null;

  const whatsappUrl = `${BUSINESS_INFO.whatsappHref}?text=${encodeURIComponent(message)}`;
  const isCompact = !isDesktop || isFooterVisible;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Styling Concierge"
      title="WhatsApp Concierge"
      data-footer-avoid={isFooterVisible ? 'true' : 'false'}
      style={
        footerLiftPx !== null
          ? {
              bottom: isDesktop
                ? `${footerLiftPx}px`
                : `max(${footerLiftPx}px, calc(4.75rem + env(safe-area-inset-bottom)))`,
            }
          : undefined
      }
      className={cn(
        'fixed z-30 items-center justify-center rounded-full bg-brand-green text-white border border-white/25 shadow-md hover:bg-brand-green-hover',
        reducedMotion ? 'transition-none' : 'transition-all duration-200 ease-out',
        hideOnMobileStickyPages ? 'hidden lg:inline-flex' : 'inline-flex',
        'right-[max(1rem,env(safe-area-inset-right))] lg:right-6',
        footerLiftPx === null && 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-5',
        isCompact ? 'h-10 w-10 sm:h-11 sm:w-11 p-0 lg:h-10 lg:w-10' : 'h-10 px-3.5 gap-2'
      )}
    >
      <WhatsAppBrandIcon className="w-[18px] h-[18px] shrink-0" />
      {!isCompact && (
        <span className="font-sans text-xs font-medium tracking-[0.05em] whitespace-nowrap">
          WhatsApp Concierge
        </span>
      )}
    </a>
  );
}
