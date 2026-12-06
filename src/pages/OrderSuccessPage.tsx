import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Info, PackageCheck, Truck } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { OrderSummary } from '@/types';
import { Button } from '@/components/ui/Button';
import { ReceiptCheckout, type ReceiptItem } from '@/components/ui/receipt-checkout';
import { formatPrice } from '@/utils/format';

/**
 * Converts integer/decimal INR rupee amounts cleanly into integer paise (₹1 = 100 paise)
 * so the ReceiptCheckout minor-unit convention never causes rounding errors or /100 display bugs.
 */
function toMinorPaise(rupees: number): number {
  return Math.max(0, Math.round(rupees * 100));
}

export default function OrderSuccessPage() {
  const location = useLocation();
  const lastOrder = useCartStore((s) => s.lastOrder);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const stateOrder = (location.state as { order?: OrderSummary } | null)?.order;
  const order = stateOrder ?? lastOrder;

  const receiptData = useMemo(() => {
    if (!order) return null;

    const items: ReceiptItem[] = order.items.map((item) => ({
      id: item.id,
      name: item.name,
      description: `${item.selectedColor.name.toUpperCase()} · SIZE ${item.selectedSize}`,
      quantity: item.quantity,
      price: toMinorPaise(item.price),
    }));

    const formattedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    return {
      items,
      formattedDate,
      shippingPaise: toMinorPaise(order.shipping),
      discountPaise: toMinorPaise(order.discount || 0),
      couponDiscountPaise: toMinorPaise(order.couponDiscount || 0),
    };
  }, [order]);

  if (!order || !receiptData) {
    return (
      <section className="py-20 bg-ivory min-h-[70vh]">
        <div className="mx-auto max-w-container px-4 text-center">
          <div className="mx-auto max-w-lg bg-white border border-border rounded-[4px] p-10">
            <h1 className="font-serif text-3xl font-medium text-ink">
              No recent order found
            </h1>
            <p className="mt-2 font-sans text-sm text-ink-secondary">
              Explore our curated Indian ethnic wear silhouettes and complete checkout to view your
              confirmation receipt.
            </p>
            <Button asChild variant="primary" size="lg" className="mt-6">
              <Link to="/shop">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 sm:py-14 bg-ivory min-h-[80vh] pb-24 lg:pb-16 overflow-x-clip">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left / Primary: Animated Thermal Receipt Printer Experience */}
          <div className="lg:col-span-5 xl:col-span-5 flex flex-col items-center">
            <ReceiptCheckout
              mode="confirmation"
              storeName="SMART FASHION STORES"
              receiptHeading="ORDER CONFIRMATION"
              orderNumber={order.orderId}
              orderDate={receiptData.formattedDate}
              customerName={order.customer.fullName}
              customerContact={order.customer.email}
              currency="INR"
              locale="en-IN"
              items={receiptData.items}
              discount={receiptData.discountPaise}
              couponDiscount={receiptData.couponDiscountPaise}
              couponCode={order.couponCode}
              shipping={receiptData.shippingPaise}
              tax={0}
              paymentLabel={
                order.paymentMethod === 'cod'
                  ? 'Cash on Delivery (Demo)'
                  : 'Online / UPI (Demo)'
              }
              stampLabel="ORDER CONFIRMED"
              successMessage="Recorded in local demo order history."
            />
          </div>

          {/* Right: Editorial Confirmation Summary & Next Actions */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.45,
              delay: reducedMotion ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-7 xl:col-span-7 bg-white border border-border rounded-[4px] p-6 sm:p-9 space-y-6"
          >
            <div className="border-b border-border pb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-ivory border border-brand-green/25 text-brand-green font-sans text-[11px] font-medium uppercase tracking-[0.14em]">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Order Status: {order.status}</span>
              </div>

              <h1 className="mt-3 font-serif text-[30px] sm:text-[38px] font-medium leading-[1.12] text-ink">
                Your order has been successfully placed.
              </h1>

              <p className="mt-2.5 font-sans text-sm sm:text-[15px] leading-relaxed text-ink-secondary">
                Thank you for choosing Smart Fashion Stores. We can't wait for you to experience
                your new ensemble.
              </p>
            </div>

            {/* Honest Client Demo Notice */}
            {order.isDemo && (
              <div className="rounded-[4px] border border-brand-green/25 bg-ivory/70 px-4 py-3 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-sans text-xs text-ink-secondary leading-relaxed">
                  <strong className="text-ink">Client Demonstration Order:</strong> Saved locally in
                  your browser for order preview and tracking. No real payment or courier dispatch
                  has been charged.
                </p>
              </div>
            )}

            {/* Key Confirmation Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-ivory/60 border border-border rounded-[4px] p-4 font-sans text-xs">
              <div>
                <p className="uppercase tracking-[0.12em] text-ink-secondary text-[10px]">
                  Order Number
                </p>
                <p className="mt-1 text-sm font-semibold text-brand-green">{order.orderId}</p>
              </div>
              <div>
                <p className="uppercase tracking-[0.12em] text-ink-secondary text-[10px]">
                  Dispatch Method
                </p>
                <p className="mt-1 text-sm font-medium text-ink">
                  {order.deliveryOption === 'express'
                    ? 'Express Priority'
                    : 'Standard Dispatch'}
                </p>
              </div>
              <div>
                <p className="uppercase tracking-[0.12em] text-ink-secondary text-[10px]">
                  Final Amount
                </p>
                <p className="mt-1 text-sm font-semibold text-ink tabular-nums">
                  {formatPrice(order.total)}
                </p>
              </div>
            </div>

            {/* Destination & Estimated Delivery Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-border rounded-[4px] p-4 space-y-1">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-ink flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
                  <span>Delivery Address</span>
                </p>
                <p className="font-sans text-sm font-medium text-ink pt-1">
                  {order.customer.fullName}
                </p>
                <p className="font-sans text-xs text-ink-secondary">
                  {order.shippingAddress.line1}
                  {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
                </p>
                <p className="font-sans text-xs text-ink-secondary">
                  {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                  {order.shippingAddress.pincode}
                </p>
              </div>

              <div className="border border-border rounded-[4px] p-4 space-y-1">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-ink flex items-center gap-1.5">
                  <PackageCheck className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
                  <span>Fulfillment & Note</span>
                </p>
                {order.estimatedDeliveryLabel && (
                  <p className="font-sans text-xs font-medium text-brand-green pt-1">
                    {order.estimatedDeliveryLabel}
                  </p>
                )}
                <p className="font-sans text-xs text-ink-secondary">
                  Updates associated with {order.customer.email}
                </p>
                {order.notes && (
                  <p className="font-sans text-xs text-ink-secondary pt-0.5">
                    Note: “{order.notes}”
                  </p>
                )}
              </div>
            </div>

            {/* Primary, Tracking & Secondary Actions */}
            <div className="pt-2 border-t border-border flex flex-col sm:flex-row flex-wrap gap-3">
              <Button asChild variant="primary" size="lg" className="w-full sm:w-auto">
                <Link to={`/orders/${order.orderId}`}>
                  <span>View Order Details</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Button>

              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link to={`/track-order?orderId=${order.orderId}`}>Track My Order</Link>
              </Button>

              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto sm:ml-auto">
                <Link to="/shop">Continue Shopping</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
