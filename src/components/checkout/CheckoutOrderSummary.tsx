import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Minus, Plus, ShieldCheck, ShoppingBag, Tag, X } from 'lucide-react';
import type { CartItem } from '@/types';
import { Button } from '@/components/ui/Button';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';

interface CheckoutOrderSummaryProps {
  items: CartItem[];
  subtotal: number;
  catalogDiscount: number;
  couponCode: string;
  appliedCoupon: string | null;
  couponDiscount: number;
  couponMessage: string | null;
  shippingFee: number;
  taxAmount?: number;
  total: number;
  isSubmitting?: boolean;
  hideSubmitButton?: boolean;
  isBuyNowMode?: boolean;
  onUpdateQuantity?: (itemId: string, quantity: number) => void;
  onCouponInputChange: (value: string) => void;
  onApplyCoupon: () => void;
  onRemoveCoupon: () => void;
}

function SummaryBody({
  items,
  subtotal,
  catalogDiscount,
  couponCode,
  appliedCoupon,
  couponDiscount,
  couponMessage,
  shippingFee,
  taxAmount = 0,
  total,
  isSubmitting = false,
  hideSubmitButton = false,
  isBuyNowMode = false,
  onUpdateQuantity,
  onCouponInputChange,
  onApplyCoupon,
  onRemoveCoupon,
}: CheckoutOrderSummaryProps) {
  return (
    <div className="space-y-5">
      {/* Items */}
      <ul className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
        {items.map((item) => {
          const linePrice = item.price * item.quantity;
          const lineMrp =
            item.originalPrice && item.originalPrice > item.price
              ? item.originalPrice * item.quantity
              : null;

          return (
            <li key={item.id} className="flex gap-3">
              <div className="relative w-14 aspect-[3/4] shrink-0 rounded-[4px] overflow-hidden bg-[#F4F1EA] border border-border">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
                <span className="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 rounded-bl-[4px] bg-brand-green text-white font-sans text-[10px] font-semibold flex items-center justify-center">
                  {item.quantity}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-serif text-[15px] leading-snug font-medium text-ink line-clamp-1">
                  {item.name}
                </p>
                <p className="font-sans text-[11px] text-ink-secondary mt-0.5">
                  {item.selectedColor.name} · Size {item.selectedSize}
                </p>

                <div className="mt-1.5 flex items-center justify-between gap-2">
                  {!isBuyNowMode && onUpdateQuantity ? (
                    <div className="inline-flex items-center border border-border rounded-[3px] bg-ivory/40">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease quantity for ${item.name}`}
                        className="h-6 w-6 flex items-center justify-center text-ink hover:bg-ivory disabled:opacity-35 transition-colors"
                      >
                        <Minus className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center font-sans text-[11px] font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity for ${item.name}`}
                        className="h-6 w-6 flex items-center justify-center text-ink hover:bg-ivory transition-colors"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <span className="font-sans text-[11px] text-ink-secondary">
                      Unit: {formatPrice(item.price)}
                    </span>
                  )}

                  <div className="text-right">
                    <span className="font-sans text-xs font-semibold text-ink tabular-nums">
                      {formatPrice(linePrice)}
                    </span>
                    {lineMrp && (
                      <span className="ml-1.5 font-sans text-[11px] text-ink-secondary line-through tabular-nums">
                        {formatPrice(lineMrp)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Coupon Code */}
      <div className="pt-3.5 border-t border-border space-y-2">
        <label
          htmlFor="checkout-coupon"
          className="flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-ink"
        >
          <Tag className="w-3.5 h-3.5 text-brand-green" />
          <span>Promo Code</span>
        </label>

        {appliedCoupon ? (
          <div className="flex items-center justify-between px-3 py-2 rounded-[4px] bg-ivory border border-brand-green/35">
            <span className="font-sans text-xs font-medium text-brand-green">
              {appliedCoupon} applied (-{formatPrice(couponDiscount)})
            </span>
            <button
              type="button"
              onClick={onRemoveCoupon}
              aria-label="Remove coupon"
              className="text-ink-secondary hover:text-brand-green transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              id="checkout-coupon"
              type="text"
              value={couponCode}
              onChange={(e) => onCouponInputChange(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              className="flex-1 h-10 px-3 rounded-[4px] border border-border bg-ivory/40 font-sans text-xs uppercase tracking-wider text-ink focus:outline-none focus:border-brand-green"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onApplyCoupon}
              className="h-10 shrink-0"
            >
              Apply
            </Button>
          </div>
        )}

        {couponMessage && (
          <p className="font-sans text-[11px] text-ink-secondary">{couponMessage}</p>
        )}
      </div>

      {/* Price Breakdown */}
      <div className="pt-3.5 border-t border-border space-y-2 font-sans text-sm">
        <div className="flex justify-between text-ink-secondary">
          <span>Subtotal</span>
          <span className="text-ink tabular-nums">{formatPrice(subtotal)}</span>
        </div>

        {catalogDiscount > 0 && (
          <div className="flex justify-between text-brand-secondary">
            <span>Catalogue Savings</span>
            <span className="tabular-nums">-{formatPrice(catalogDiscount)}</span>
          </div>
        )}

        {couponDiscount > 0 && (
          <div className="flex justify-between text-brand-secondary">
            <span>Promo Discount ({appliedCoupon})</span>
            <span className="tabular-nums">-{formatPrice(couponDiscount)}</span>
          </div>
        )}

        <div className="flex justify-between text-ink-secondary">
          <span>Delivery Charges</span>
          <span
            className={cn(
              'tabular-nums font-medium',
              shippingFee === 0 ? 'text-brand-green' : 'text-ink'
            )}
          >
            {shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}
          </span>
        </div>

        <div className="flex justify-between text-xs text-ink-secondary">
          <span>Applicable Taxes</span>
          <span className={taxAmount > 0 ? 'text-ink tabular-nums font-medium' : undefined}>
            {taxAmount > 0 ? formatPrice(taxAmount) : 'Inclusive of all taxes'}
          </span>
        </div>

        <div className="flex justify-between items-baseline pt-3.5 border-t border-border text-ink">
          <span className="font-serif text-lg font-medium">Order Total</span>
          <span className="font-sans text-lg font-semibold tabular-nums">
            {formatPrice(total)}
          </span>
        </div>
      </div>

      {!hideSubmitButton && (
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          className="w-full h-12"
        >
          {isSubmitting ? 'Processing Order...' : `Place Order · ${formatPrice(total)}`}
        </Button>
      )}

      <p className="font-sans text-[11px] text-center text-ink-secondary leading-relaxed">
        Your order details and totals are synced directly with your shopping bag.
      </p>
    </div>
  );
}

/**
 * 21st.dev-inspired Order Summary sidebar:
 * - Desktop: Sticky white/ivory editorial card
 * - Mobile: Compact expandable summary bar preserving vertical screen space
 */
export function CheckoutOrderSummary(props: CheckoutOrderSummaryProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const totalCount = props.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <>
      {/* Mobile Compact Expandable Summary (< lg) */}
      <div className="lg:hidden bg-white border border-border rounded-[4px] overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          aria-expanded={mobileExpanded}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 bg-ivory/60 text-left"
        >
          <span className="inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.12em] text-brand-green">
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>{mobileExpanded ? 'Hide Your Order' : 'Show Your Order'}</span>
            <span className="text-ink-secondary normal-case tracking-normal">
              ({totalCount} {totalCount === 1 ? 'item' : 'items'})
            </span>
            <ChevronDown
              className={cn(
                'w-4 h-4 transition-transform duration-200',
                mobileExpanded && 'rotate-180'
              )}
              aria-hidden="true"
            />
          </span>

          <span className="font-sans text-sm font-semibold text-ink tabular-nums shrink-0">
            {formatPrice(props.total)}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {mobileExpanded && (
            <motion.div
              initial={reducedMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-border"
            >
              <div className="p-4">
                <SummaryBody {...props} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop Sticky Sidebar (>= lg) */}
      <aside
        aria-label="Order Summary"
        className="hidden lg:block sticky top-28 bg-white border border-border rounded-[4px] p-6 space-y-5"
      >
        <div className="flex items-center justify-between pb-3.5 border-b border-border">
          <h2 className="font-serif text-2xl font-medium text-ink">Your Order</h2>
          <span className="font-sans text-xs text-ink-secondary">
            {totalCount} {totalCount === 1 ? 'piece' : 'pieces'}
          </span>
        </div>

        <SummaryBody {...props} />

        <div className="pt-3 border-t border-border/70 flex items-center gap-2 font-sans text-[11px] text-ink-secondary">
          <ShieldCheck className="w-4 h-4 text-brand-green shrink-0" aria-hidden="true" />
          <span>Secure checkout · Itemized pricing synced live with your bag.</span>
        </div>
      </aside>
    </>
  );
}
