import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useIntroSequence } from '@/context/IntroSequenceContext';
import { PRIMARY_NAV_ITEMS, type NavItem } from '@/data/navigation';
import { BUSINESS_INFO } from '@/data/brandContent';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useUIStore } from '@/store/useUIStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const { introPhase, shouldChoreographEntrance } = useIntroSequence();
  const animateNav = shouldChoreographEntrance && !reducedMotion;
  const navRevealed = !animateNav || introPhase !== 'playing';

  const [activeMega, setActiveMega] = useState<NavItem | null>(null);
  const [direction, setDirection] = useState<1 | -1 | 0>(0);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [expandedMobileItem, setExpandedMobileItem] = useState<string | null>(null);

  const closeTimerRef = useRef<number | null>(null);
  const switchTimerRef = useRef<number | null>(null);
  const prevMegaIndexRef = useRef<number>(-1);

  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const wishlistCount = useWishlistStore((s) => s.productIds.length);
  const {
    openCart,
    openSearch,
    isMobileMenuOpen,
    openMobileMenu,
    closeMobileMenu,
  } = useUIStore();

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const clearSwitchTimer = useCallback(() => {
    if (switchTimerRef.current !== null) {
      window.clearTimeout(switchTimerRef.current);
      switchTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    clearSwitchTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMega(null);
      setHoveredNav(null);
      prevMegaIndexRef.current = -1;
      closeTimerRef.current = null;
    }, 150);
  }, [clearCloseTimer, clearSwitchTimer]);

  const closeImmediately = useCallback(() => {
    clearCloseTimer();
    clearSwitchTimer();
    setActiveMega(null);
    setHoveredNav(null);
    prevMegaIndexRef.current = -1;
  }, [clearCloseTimer, clearSwitchTimer]);

  // Close desktop dropdown cleanly on route change and clean up timers on unmount
  useEffect(() => {
    queueMicrotask(() => closeImmediately());
  }, [pathname, closeImmediately]);

  useEffect(() => {
    return () => {
      clearCloseTimer();
      clearSwitchTimer();
    };
  }, [clearCloseTimer, clearSwitchTimer]);

  // Allow Escape key to close the mega menu regardless of whether it was opened via hover or focus
  useEffect(() => {
    if (!activeMega) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeImmediately();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeMega, closeImmediately]);

  const activateNavItem = useCallback(
    (item: NavItem, index: number) => {
      clearCloseTimer();
      clearSwitchTimer();
      setHoveredNav(item.label);

      if (item.hasMegaMenu) {
        const prevIdx = prevMegaIndexRef.current;
        if (prevIdx !== -1 && prevIdx !== index) {
          setDirection(index > prevIdx ? 1 : -1);
        } else {
          setDirection(0);
        }
        prevMegaIndexRef.current = index;
        setActiveMega(item);
      } else {
        prevMegaIndexRef.current = -1;
        setActiveMega(null);
      }
    },
    [clearCloseTimer, clearSwitchTimer]
  );

  const handleNavMouseEnter = (item: NavItem, index: number) => {
    clearCloseTimer();
    clearSwitchTimer();

    // When a mega menu is already open, brief hover-intent (80ms) prevents
    // diagonal downward pointer movement from accidentally triggering an adjacent tab.
    if (activeMega && activeMega.label !== item.label) {
      switchTimerRef.current = window.setTimeout(() => {
        switchTimerRef.current = null;
        activateNavItem(item, index);
      }, 80);
      return;
    }

    activateNavItem(item, index);
  };

  return (
    <motion.header
      data-testid="site-header"
      initial={animateNav ? { opacity: 0 } : false}
      animate={{ opacity: navRevealed ? 1 : 0 }}
      transition={{ duration: animateNav ? 0.36 : 0, delay: animateNav ? 0.04 : 0, ease: EDITORIAL_EASE }}
      className="sticky top-0 z-40 w-full bg-ivory/95 backdrop-blur-md border-b border-border"
      onMouseEnter={clearCloseTimer}
      onMouseLeave={scheduleClose}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) {
          closeImmediately();
        }
      }}
    >
      <AnnouncementBar />

      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-5 xl:px-8">
        <div className="flex h-16 lg:h-[74px] items-center justify-between gap-2 xl:gap-4">
          {/* Mobile Left Controls */}
          <motion.div
            initial={animateNav ? { opacity: 0, scale: 0.92 } : false}
            animate={navRevealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
            transition={{ duration: animateNav ? 0.34 : 0, delay: animateNav ? 0.1 : 0, ease: EDITORIAL_EASE }}
            className="flex items-center gap-1.5 lg:hidden"
          >
            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Open navigation menu"
              className="h-10 w-10 -ml-2 flex items-center justify-center text-ink hover:text-brand-green"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search products"
              className="h-10 w-10 flex items-center justify-center text-ink hover:text-brand-green"
            >
              <Search className="w-5 h-5" />
            </button>
          </motion.div>

          {/* Brand Logo */}
          <motion.div
            initial={animateNav ? { opacity: 0, y: -10 } : false}
            animate={navRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: animateNav ? 0.42 : 0, delay: animateNav ? 0.08 : 0, ease: EDITORIAL_EASE }}
            className="shrink-0"
          >
            <BrandLogo size="header" className="shrink-0" />
          </motion.div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-2.5 xl:gap-5 2xl:gap-6 uppercase"
          >
            {PRIMARY_NAV_ITEMS.map((item, idx) => {
              const isMegaOpen = activeMega?.label === item.label;
              const isHovered = hoveredNav === item.label;

              return (
                <motion.div
                  key={item.label}
                  initial={animateNav ? { opacity: 0, y: -8 } : false}
                  animate={navRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
                  transition={{
                    duration: animateNav ? 0.36 : 0,
                    delay: animateNav ? 0.14 + idx * 0.045 : 0,
                    ease: EDITORIAL_EASE,
                  }}
                  className="relative py-2.5"
                  onMouseEnter={() => handleNavMouseEnter(item, idx)}
                  onMouseLeave={clearSwitchTimer}
                  onFocus={() => activateNavItem(item, idx)}
                >
                  <NavLink
                    to={item.to}
                    onClick={closeImmediately}
                    aria-expanded={item.hasMegaMenu ? isMegaOpen : undefined}
                    aria-haspopup={item.hasMegaMenu ? 'true' : undefined}
                    className={({ isActive }) =>
                      cn(
                        'relative inline-flex items-center gap-1 typo-nav text-[13px] xl:text-[14.5px] transition-all duration-200 whitespace-nowrap',
                        isHovered || isMegaOpen ? '-translate-y-[1px]' : 'translate-y-0',
                        isActive || isMegaOpen
                          ? 'text-brand-green'
                          : 'text-ink hover:text-brand-green'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{item.label}</span>
                        {item.hasMegaMenu && (
                          <motion.span
                            animate={{ rotate: isMegaOpen ? 180 : 0 }}
                            transition={{
                              duration: reducedMotion ? 0.01 : 0.25,
                              ease: EDITORIAL_EASE,
                            }}
                            className="inline-flex items-center"
                            aria-hidden="true"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </motion.span>
                        )}

                        {/* Animated Underline (glides between hovered items or marks active route) */}
                        {(isHovered || isMegaOpen || (!hoveredNav && isActive)) && (
                          <motion.span
                            layoutId={reducedMotion ? undefined : 'sfs-nav-underline'}
                            transition={{
                              duration: reducedMotion ? 0.01 : 0.26,
                              ease: EDITORIAL_EASE,
                            }}
                            aria-hidden="true"
                            className="absolute -bottom-2 inset-x-0 h-[1.5px] bg-brand-green"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                </motion.div>
              );
            })}
          </nav>

          {/* Right Utility Actions */}
          <motion.div
            initial={animateNav ? { opacity: 0, scale: 0.92 } : false}
            animate={navRevealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
            transition={{ duration: animateNav ? 0.38 : 0, delay: animateNav ? 0.28 : 0, ease: EDITORIAL_EASE }}
            className="flex items-center gap-0.5 sm:gap-1.5 lg:gap-0 xl:gap-1.5 shrink-0"
          >
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search catalog"
              className="hidden lg:inline-flex h-10 w-10 items-center justify-center rounded-[4px] text-ink hover:bg-brand-green/5 hover:text-brand-green transition-colors"
            >
              <Search className="w-[19px] h-[19px]" strokeWidth={1.75} />
            </button>

            <a
              href={`${BUSINESS_INFO.whatsappHref}?text=Hello%20Smart%20Fashion%20Stores%2C%20I%20would%20like%20assistance%20with%20an%20order.`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Inquiry"
              title="WhatsApp Inquiry"
              className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-[4px] text-ink hover:bg-brand-green/5 hover:text-brand-green transition-colors"
            >
              <MessageCircle className="w-[19px] h-[19px]" strokeWidth={1.75} />
            </a>

            <Link
              to="/account"
              aria-label="Customer Account"
              className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-[4px] text-ink hover:bg-brand-green/5 hover:text-brand-green transition-colors"
            >
              <User className="w-[19px] h-[19px]" strokeWidth={1.75} />
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-[4px] text-ink hover:bg-brand-green/5 hover:text-brand-green transition-colors"
            >
              <Heart className="w-[19px] h-[19px]" strokeWidth={1.75} />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-brand-secondary text-white font-sans text-[10px] font-medium flex items-center justify-center leading-none">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-[4px] text-ink hover:bg-brand-green/5 hover:text-brand-green transition-colors"
            >
              <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.75} />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-brand-green text-white font-sans text-[10px] font-medium flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </motion.div>
        </div>
      </div>

      {/* Desktop Shared Shifting Mega Menu Dropdown */}
      <AnimatePresence>
        {activeMega && activeMega.columns && (
          <motion.div
            key="sfs-mega-dropdown-shell"
            role="region"
            aria-label={`${activeMega.label} submenu`}
            onMouseEnter={clearCloseTimer}
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: -8, clipPath: 'inset(0% 0% 100% 0%)' }
            }
            animate={{
              opacity: 1,
              y: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
            }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, clipPath: 'inset(0% 0% 100% 0%)' }
            }
            transition={{
              duration: reducedMotion ? 0.01 : 0.36,
              ease: EDITORIAL_EASE,
            }}
            className="hidden lg:block absolute inset-x-0 top-full bg-ivory border-b border-border shadow-lg overflow-hidden"
          >
            {/* Subtle antique-gold top hairline */}
            <div
              aria-hidden="true"
              className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#C59E54]/45 to-transparent"
            />

            <motion.div
              layout={!reducedMotion}
              transition={{ duration: reducedMotion ? 0.01 : 0.28, ease: EDITORIAL_EASE }}
              className="mx-auto max-w-container px-6 lg:px-8 py-8"
            >
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={activeMega.label}
                  custom={direction}
                  initial={
                    reducedMotion
                      ? false
                      : {
                          opacity: 0,
                          x: direction * 20,
                        }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: direction * -16,
                        }
                  }
                  transition={{
                    duration: reducedMotion ? 0.01 : 0.24,
                    ease: EDITORIAL_EASE,
                  }}
                  className="grid grid-cols-12 gap-8"
                >
                  {/* Left & Middle Columns (By Silhouette & By Occasion) */}
                  <div className="col-span-7 grid grid-cols-2 gap-8">
                    {activeMega.columns.map((col, colIdx) => (
                      <div key={col.heading}>
                        <motion.p
                          initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: reducedMotion ? 0.01 : 0.22,
                            delay: reducedMotion ? 0 : colIdx * 0.04,
                            ease: EDITORIAL_EASE,
                          }}
                          className="typo-label text-[11px] text-brand-secondary mb-3.5"
                        >
                          {col.heading}
                        </motion.p>
                        <ul className="space-y-2.5">
                          {col.links.map((sub, linkIdx) => (
                            <motion.li
                              key={sub.label}
                              initial={
                                reducedMotion
                                  ? false
                                  : { opacity: 0, x: direction === 0 ? -6 : direction * 8 }
                              }
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: reducedMotion ? 0.01 : 0.24,
                                delay: reducedMotion ? 0 : 0.04 + colIdx * 0.03 + linkIdx * 0.03,
                                ease: EDITORIAL_EASE,
                              }}
                            >
                              <Link
                                to={sub.to}
                                onClick={closeImmediately}
                                className="group/sublink inline-flex items-center gap-1.5 font-sans text-sm text-ink hover:text-brand-green transition-colors"
                              >
                                <span
                                  aria-hidden="true"
                                  className="h-[1px] w-0 bg-brand-green transition-all duration-200 group-hover/sublink:w-2.5"
                                />
                                <span className="transition-transform duration-200 group-hover/sublink:translate-x-0.5">
                                  {sub.label}
                                </span>
                              </Link>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Right Area: Featured Edit Panel */}
                  {activeMega.featuredImage && (
                    <div className="col-span-5">
                      <Link
                        to={activeMega.to}
                        onClick={closeImmediately}
                        className="group/feat flex items-center gap-5 p-3 bg-white border border-border rounded-[4px] hover:border-brand-green transition-colors"
                      >
                        <div className="w-28 aspect-[3/4] shrink-0 overflow-hidden rounded-[4px] bg-[#F1EFE4]">
                          <motion.img
                            key={activeMega.featuredImage}
                            src={activeMega.featuredImage}
                            alt={activeMega.featuredTitle || activeMega.label}
                            initial={reducedMotion ? false : { opacity: 0.4, scale: 1.03 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              duration: reducedMotion ? 0.01 : 0.34,
                              ease: EDITORIAL_EASE,
                            }}
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover/feat:scale-105"
                          />
                        </div>
                        <motion.div
                          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: reducedMotion ? 0.01 : 0.28,
                            delay: reducedMotion ? 0 : 0.05,
                            ease: EDITORIAL_EASE,
                          }}
                          className="min-w-0"
                        >
                          <span className="typo-label text-[10px] text-brand-secondary">
                            Featured Edit
                          </span>
                          <h4 className="mt-1 font-serif text-xl font-medium text-ink">
                            {activeMega.featuredTitle}
                          </h4>
                          <p className="mt-1 font-sans text-xs text-ink-secondary">
                            {activeMega.featuredSubtitle}
                          </p>
                          <span className="mt-3 inline-flex items-center gap-1 typo-label text-[11px] tracking-[0.12em] text-brand-green">
                            <span>Explore Edit</span>
                            <ChevronRight
                              className="w-3.5 h-3.5 transition-transform duration-200 group-hover/feat:translate-x-1"
                              aria-hidden="true"
                            />
                          </span>
                        </motion.div>
                      </Link>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer with Tap-Based Smooth Accordion */}
      <Dialog.Root
        open={isMobileMenuOpen}
        onOpenChange={(open) => {
          if (!open) {
            closeMobileMenu();
            setExpandedMobileItem(null);
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] lg:hidden" />
          <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-[86%] max-w-[340px] bg-ivory border-r border-border flex flex-col focus:outline-none lg:hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-white">
              <BrandLogo size="drawer" />
              <Dialog.Close
                aria-label="Close navigation menu"
                className="h-9 w-9 rounded-[4px] border border-border flex items-center justify-center text-ink"
              >
                <X className="w-4 h-4" />
              </Dialog.Close>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  openSearch();
                }}
                className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white flex items-center gap-2.5 text-sm font-sans text-ink-secondary"
              >
                <Search className="w-4 h-4 text-brand-green" />
                <span>Search kurtis, salwar suits...</span>
              </button>

              <nav aria-label="Mobile navigation">
                <ul className="divide-y divide-border">
                  {PRIMARY_NAV_ITEMS.map((item) => {
                    const hasSubmenu = Boolean(item.columns && item.columns.length > 0);
                    const isExpanded = expandedMobileItem === item.label;

                    return (
                      <li key={item.label} className="py-3">
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            to={item.to}
                            onClick={closeMobileMenu}
                            className="flex-1 font-serif text-xl font-medium text-ink hover:text-brand-green transition-colors"
                          >
                            {item.label}
                          </Link>

                          {hasSubmenu ? (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedMobileItem((prev) =>
                                  prev === item.label ? null : item.label
                                )
                              }
                              aria-expanded={isExpanded}
                              aria-label={`Toggle ${item.label} submenu`}
                              className="h-9 w-9 rounded-[4px] flex items-center justify-center text-ink-secondary hover:bg-white hover:text-brand-green transition-colors"
                            >
                              <motion.span
                                animate={{ rotate: isExpanded ? 180 : 0 }}
                                transition={{
                                  duration: reducedMotion ? 0.01 : 0.22,
                                  ease: EDITORIAL_EASE,
                                }}
                                className="inline-flex"
                              >
                                <ChevronDown className="w-4 h-4" aria-hidden="true" />
                              </motion.span>
                            </button>
                          ) : (
                            <ChevronRight
                              className="w-4 h-4 text-ink-secondary"
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        <AnimatePresence initial={false}>
                          {hasSubmenu && isExpanded && item.columns && (
                            <motion.div
                              initial={
                                reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }
                              }
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={
                                reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
                              }
                              transition={{
                                duration: reducedMotion ? 0.01 : 0.26,
                                ease: EDITORIAL_EASE,
                              }}
                              className="overflow-hidden"
                            >
                              <div className="mt-2.5 pl-3 space-y-3 border-l border-border">
                                {item.columns.map((col) => (
                                  <div key={col.heading}>
                                    <p className="typo-label text-[10px] text-brand-secondary mb-1.5">
                                      {col.heading}
                                    </p>
                                    <ul className="space-y-1.5">
                                      {col.links.map((sub) => (
                                        <li key={sub.label}>
                                          <Link
                                            to={sub.to}
                                            onClick={closeMobileMenu}
                                            className="font-sans text-xs text-ink-secondary hover:text-brand-green block py-0.5"
                                          >
                                            {sub.label}
                                          </Link>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="pt-2 border-t border-border space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    navigate('/account');
                  }}
                  className="w-full h-10 px-3 rounded-[4px] border border-border bg-white flex items-center gap-2.5 font-sans text-sm text-ink"
                >
                  <User className="w-4 h-4 text-brand-green" />
                  <span>My Account & Orders</span>
                </button>
                <a
                  href={BUSINESS_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-10 px-3 rounded-[4px] bg-brand-green text-white flex items-center justify-center gap-2 font-sans text-sm font-medium"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Styling Help</span>
                </a>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </motion.header>
  );
}
