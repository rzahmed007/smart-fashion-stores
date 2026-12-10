import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Loader2, ShoppingBag, Check } from 'lucide-react';
import type { Product } from '@/types';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useCartStore } from '@/store/useCartStore';
import { useUIStore } from '@/store/useUIStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import {
  InteractiveCard,
  InteractiveCardItem,
  InteractiveGlare,
} from '@/components/ui/InteractiveCard';
import { CARD_EDITORIAL_EASE } from '@/components/motion/ScrollRevealGrid';
import { calculateDiscountPercent, formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';

export interface AnimatedProductCardProps {
  product: Product;
  priorityImage?: boolean;
  className?: string;
}

/**
 * Luxury Indian fashion product card with refined hover interactions:
 * - Image scales cleanly from 1.00 -> 1.055 over 600ms with secondary alternate view crossfade
 * - Controlled card hover elevation (-4px) + subtle shadow and border transition (no heavy 3D tilt)
 * - Smooth Quick Shop reveal on desktop hover + always-accessible touch control on mobile/tablet
 * - Tactile wishlist toggle scale response without disturbing text hierarchy
 */
export function AnimatedProductCard({
  product,
  priorityImage = false,
  className,
}: AnimatedProductCardProps) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [isQuickAdding, setIsQuickAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);
  const titleButtonRef = useRef<HTMLButtonElement>(null);
  const { productIds, toggleWishlist } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);
  const openQuickShop = useUIStore((s) => s.openQuickShop);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  const isWishlisted = productIds.includes(product.id);
  const colors = product.colors ?? [];
  const sizes = product.sizes ?? [];
  const activeColor = colors[selectedColorIdx] ?? colors[0];
  const fallbackImage = '/images/hero-1.jpg';
  const primaryImage = activeColor?.image || product.images?.[0] || fallbackImage;
  const secondaryImage = product.images?.[1] || product.images?.[0];
  const hasSecondary = Boolean(secondaryImage && secondaryImage !== primaryImage);
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? calculateDiscountPercent(product.originalPrice, product.price)
      : 0;

  const inStockSizes = sizes.filter((s) => s.inStock && s.stockCount > 0);
  const isInStock = sizes.length === 0 || inStockSizes.length > 0;
  const totalStock = sizes.reduce((sum, s) => sum + (s.inStock ? s.stockCount : 0), 0);
  const isLowStock = isInStock && sizes.length > 0 && totalStock <= 4;
  const isSimpleProduct = isInStock && colors.length <= 1 && inStockSizes.length <= 1;

  const editorialBadge = !isInStock
    ? 'Out of Stock'
    : product.badge ?? (discountPercent > 0 ? 'Sale' : undefined);

  const openCardModal = (trigger?: HTMLElement | null) => {
    openQuickShop(product, {
      initialColor: activeColor,
      triggerEl: trigger ?? titleButtonRef.current,
    });
  };

  const handleCardClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea, [data-no-card-open]')) {
      return;
    }
    openCardModal();
  };

  const handleQuickAction = async (trigger?: HTMLElement | null) => {
    if (!isInStock || isQuickAdding) return;
    if (isSimpleProduct) {
      const targetColor = activeColor ?? {
        name: 'Standard',
        hex: '#203F12',
        image: primaryImage,
      };
      const targetSize = inStockSizes[0]?.size ?? 'M';
      setIsQuickAdding(true);
      const ok = await addItem(product, targetColor, targetSize, 1);
      setIsQuickAdding(false);
      if (ok) {
        setJustAdded(true);
        if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
        addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1800);
        return;
      }
      openCardModal(trigger);
      return;
    }
    openCardModal(trigger);
  };

  return (
    <InteractiveCard
      variant="product"
      className={className}
      bodyClassName="flex flex-col"
    >
      <article
        onClick={handleCardClick}
        className="group/card relative flex h-full flex-col cursor-pointer"
      >
        {/* Mobile Dedicated Top Badge Strip (< 768px): keeps photography clear & row heights uniform */}
        <div
          aria-hidden={!editorialBadge}
          className="md:hidden h-7 px-2.5 flex items-center bg-ivory rounded-t-[4px] border-b border-border/50 shrink-0"
        >
          {editorialBadge && (
            <span
              className={cn(
                'block w-full truncate font-sans text-[9.5px] font-semibold uppercase tracking-[0.14em] leading-none',
                editorialBadge === 'Out of Stock'
                  ? 'text-ink-secondary'
                  : 'text-brand-green'
              )}
            >
              {editorialBadge}
            </span>
          )}
        </div>

        {/* 3:4 Portrait Image Container */}
        <div className="relative aspect-[3/4] w-full overflow-hidden md:rounded-t-[4px] bg-[#F4F1EA]">
          <img
            src={primaryImage || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><rect width="600" height="800" fill="%23F4F1EA"/></svg>'}
            alt={product.name}
            loading={priorityImage ? 'eager' : 'lazy'}
            decoding="async"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.dataset.fallbackApplied) return;
              img.dataset.fallbackApplied = '1';
              img.src =
                'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><rect width="600" height="800" fill="%23F4F1EA"/></svg>';
            }}
            className={cn(
              'h-full w-full object-cover object-top transition-[transform,opacity] duration-[600ms] will-change-transform',
              !isInStock && 'opacity-75 grayscale-[20%]',
              !reducedMotion && 'group-hover/card:scale-[1.055]',
              hasSecondary && 'group-hover/card:opacity-0'
            )}
            style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
          />

          {hasSecondary && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              loading="lazy"
              decoding="async"
              className={cn(
                'pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-[transform,opacity] duration-[600ms] will-change-transform group-hover/card:opacity-100',
                !reducedMotion && 'group-hover/card:scale-[1.055]'
              )}
              style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          )}

          <InteractiveGlare opacity={0.14} />

          {/* Tablet & Desktop Overlay Editorial Badge (>= 768px) with safe wishlist clearance */}
          {editorialBadge && (
            <InteractiveCardItem
              translateZ={14}
              as="span"
              className="hidden md:block pointer-events-none absolute top-2.5 left-2.5 max-w-[calc(100%-3.75rem)] z-20"
            >
              <span
                className={cn(
                  'inline-block max-w-full truncate px-2.5 py-1 rounded-[2px] typo-label text-[9.5px] tracking-[0.12em]',
                  editorialBadge === 'Best Seller'
                    ? 'bg-brand-green text-white'
                    : editorialBadge === 'Sale'
                    ? 'bg-brand-secondary text-white'
                    : editorialBadge === 'Out of Stock'
                    ? 'bg-ivory/95 text-ink-secondary border border-border'
                    : 'bg-ivory/95 text-brand-green border border-border'
                )}
              >
                {editorialBadge}
              </span>
            </InteractiveCardItem>
          )}

          {/* Top-right Wishlist Button with tactile scale response */}
          <InteractiveCardItem translateZ={16} className="absolute top-2.5 right-2.5 z-20">
            <motion.button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              whileTap={reducedMotion ? undefined : { scale: 0.85 }}
              animate={
                reducedMotion
                  ? undefined
                  : { scale: isWishlisted ? [1, 1.16, 1] : 1 }
              }
              transition={{ duration: 0.28, ease: CARD_EDITORIAL_EASE }}
              aria-label={
                isWishlisted
                  ? `Remove ${product.name} from wishlist`
                  : `Add ${product.name} to wishlist`
              }
              className={cn(
                'h-8 w-8 rounded-full flex items-center justify-center border transition-colors duration-200',
                isWishlisted
                  ? 'bg-brand-green border-brand-green text-white shadow-sm'
                  : 'bg-white/90 border-border text-ink hover:border-brand-green hover:text-brand-green hover:scale-105'
              )}
            >
              <Heart className={cn('w-4 h-4 transition-transform', isWishlisted && 'fill-current')} aria-hidden="true" />
            </motion.button>
          </InteractiveCardItem>

          {/* Quick Add / Select Options Bar */}
          <div
            className={cn(
              'absolute inset-x-2.5 bottom-2.5 z-20 transition-all duration-300 ease-out',
              !justAdded &&
                'lg:translate-y-2.5 lg:opacity-0 lg:group-hover/card:translate-y-0 lg:group-hover/card:opacity-100 lg:group-focus-within/card:translate-y-0 lg:group-focus-within/card:opacity-100'
            )}
          >
            <button
              type="button"
              disabled={!isInStock || isQuickAdding}
              onClick={(e) => {
                e.stopPropagation();
                void handleQuickAction(e.currentTarget);
              }}
              aria-label={
                !isInStock
                  ? `${product.name} is out of stock`
                  : isSimpleProduct
                  ? `Quick add ${product.name} to bag`
                  : `Select options for ${product.name}`
              }
              className={cn(
                'w-full h-9 rounded-[4px] backdrop-blur-sm border font-sans text-xs font-medium uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 transition-all duration-200 shadow-sm',
                !isInStock
                  ? 'bg-ivory/90 border-border text-ink-secondary cursor-not-allowed'
                  : justAdded
                  ? 'bg-brand-green border-brand-green text-white'
                  : 'bg-ivory/95 border-brand-green/25 text-brand-green hover:bg-brand-green hover:text-white hover:border-brand-green'
              )}
            >
              {isQuickAdding ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  <span>Adding…</span>
                </>
              ) : justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag
                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover/card:-translate-y-[0.5px]"
                    aria-hidden="true"
                  />
                  <span>
                    {!isInStock
                      ? 'Out of Stock'
                      : isSimpleProduct
                      ? 'Quick Add'
                      : 'Select Options'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Product Metadata (stable layout, clean typography hierarchy) */}
        <div className="flex flex-1 flex-col justify-between p-3 sm:p-4 gap-2.5 bg-white rounded-b-[4px] border-t border-border/40">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="typo-label text-[10px] tracking-[0.14em] text-ink-secondary truncate">
                {product.category}
              </p>
              {isLowStock && (
                <span className="font-sans text-[10px] font-medium text-brand-secondary shrink-0">
                  Only {totalStock} left
                </span>
              )}
            </div>
            <button
              ref={titleButtonRef}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openCardModal(e.currentTarget);
              }}
              aria-label={`Quick view ${product.name}`}
              className="mt-1 block w-full text-left typo-product-title text-[16.5px] sm:text-[18.5px] text-ink group-hover/card:text-brand-green hover:text-brand-green transition-colors duration-200 line-clamp-2 focus-visible:outline-none focus-visible:text-brand-green rounded-[2px]"
            >
              {product.name}
            </button>
          </div>

          <div className="space-y-2.5">
            {/* Available Colors */}
            {colors.length > 0 && (
              <div className="flex items-center gap-2">
                {colors.map((color, idx) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedColorIdx(idx);
                    }}
                    title={color.name}
                    aria-label={`Preview ${color.name}`}
                    className={cn(
                      'h-4 w-4 rounded-full border border-black/15 transition-all',
                      selectedColorIdx === idx
                        ? 'ring-1 ring-brand-green ring-offset-2 ring-offset-white'
                        : 'opacity-80 hover:opacity-100'
                    )}
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
                <span className="font-sans text-[11px] text-ink-secondary truncate">
                  {activeColor?.name}
                </span>
              </div>
            )}

            {/* Price Row */}
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-0.5">
              <span className="font-sans text-[15px] sm:text-base font-semibold text-ink">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="font-sans text-xs text-ink-secondary line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="font-sans text-[11px] font-medium text-brand-secondary">
                    {discountPercent}% off
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </article>
    </InteractiveCard>
  );
}
