import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '@/types';
import { useWishlistStore } from '@/store/useWishlistStore';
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
  const { productIds, toggleWishlist } = useWishlistStore();
  const openQuickShop = useUIStore((s) => s.openQuickShop);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const isWishlisted = productIds.includes(product.id);
  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const primaryImage = activeColor?.image || product.images[0];
  const secondaryImage = product.images[1] || product.images[0];
  const hasSecondary = Boolean(secondaryImage && secondaryImage !== primaryImage);
  const discountPercent = product.originalPrice
    ? calculateDiscountPercent(product.originalPrice, product.price)
    : 0;

  return (
    <InteractiveCard
      variant="product"
      className={className}
      bodyClassName="flex flex-col"
    >
      <article className="group/card relative flex h-full flex-col">
        {/* 3:4 Portrait Image Container */}
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[4px] bg-[#F1EFE4]">
          <img
            src={primaryImage}
            alt={product.name}
            loading={priorityImage ? 'eager' : 'lazy'}
            decoding="async"
            className={cn(
              'h-full w-full object-cover object-top transition-[transform,opacity] duration-[600ms] will-change-transform',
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

          {/* Full-image click target link */}
          <Link
            to={`/product/${product.slug}`}
            className="absolute inset-0 z-10 block"
            aria-label={product.name}
          />

          {/* Top-left editorial badge */}
          {product.badge && (
            <InteractiveCardItem
              translateZ={14}
              as="span"
              className="pointer-events-none absolute top-2.5 left-2.5 z-20"
            >
              <span
                className={cn(
                  'inline-block px-2.5 py-1 rounded-[2px] typo-label text-[9.5px] tracking-[0.12em]',
                  product.badge === 'Best Seller'
                    ? 'bg-brand-green text-white'
                    : 'bg-ivory/95 text-brand-green border border-border'
                )}
              >
                {product.badge}
              </span>
            </InteractiveCardItem>
          )}

          {/* Top-right Wishlist Button with tactile scale response */}
          <InteractiveCardItem translateZ={16} className="absolute top-2.5 right-2.5 z-20">
            <motion.button
              type="button"
              onClick={() => toggleWishlist(product.id)}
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

          {/* Quick Shop Bar (desktop smooth upward reveal + always accessible touch target below lg) */}
          <div
            className={cn(
              'absolute inset-x-2.5 bottom-2.5 z-20 transition-all duration-300 ease-out',
              'lg:translate-y-2.5 lg:opacity-0 lg:group-hover/card:translate-y-0 lg:group-hover/card:opacity-100 lg:group-focus-within/card:translate-y-0 lg:group-focus-within/card:opacity-100'
            )}
          >
            <button
              type="button"
              onClick={() => openQuickShop(product)}
              className="w-full h-9 rounded-[4px] bg-ivory/95 backdrop-blur-sm border border-brand-green/25 text-brand-green hover:bg-brand-green hover:text-white hover:border-brand-green font-sans text-xs font-medium uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 transition-all duration-200 shadow-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5 transition-transform duration-200 group-hover/card:-translate-y-[0.5px]" aria-hidden="true" />
              <span>Quick Shop</span>
            </button>
          </div>
        </div>

        {/* Product Metadata (stable layout, clean typography hierarchy) */}
        <div className="flex flex-1 flex-col justify-between p-3 sm:p-4 gap-2.5 bg-white rounded-b-[4px] border-t border-border/40">
          <div>
            <p className="typo-label text-[10px] tracking-[0.14em] text-ink-secondary truncate">
              {product.category}
            </p>
            <Link
              to={`/product/${product.slug}`}
              className="mt-1 block typo-product-title text-[16.5px] sm:text-[18.5px] text-ink hover:text-brand-green transition-colors duration-200 line-clamp-2"
            >
              {product.name}
            </Link>
          </div>

          <div className="space-y-2.5">
            {/* Available Colors */}
            <div className="flex items-center gap-2">
              {product.colors.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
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
