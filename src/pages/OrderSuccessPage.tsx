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

<<<<<<< HEAD
  if (!order || order.isDemo) {
=======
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
>>>>>>> origin/Juned
    return (
      <section className="py-20 bg-ivory min-h-[70vh]">
        <div className="mx-auto max-w-container px-4 text-center">
          <div className="mx-auto max-w-lg bg-white border border-border rounded-[4px] p-10">
<<<<<<< HEAD
            <h1 className="font-serif text-3xl font-medium text-ink">No recent order found</h1>
            <p className="mt-2 font-sans text-sm text-ink-secondary">
              Explore our collection and place an order through checkout.
=======
            <h1 className="font-serif text-3xl font-medium text-ink">
              No recent order found
            </h1>
            <p className="mt-2 font-sans text-sm text-ink-secondary">
              Explore our curated Indian ethnic wear silhouettes and complete checkout to view your
              confirmation receipt.
>>>>>>> origin/Juned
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
<<<<<<< HEAD
        <div className="mx-auto max-w-3xl bg-white border border-border rounded-[6px] p-6 sm:p-10 space-y-8">
          {/* Confirmation Header */}
          <div className="text-center border-b border-border pb-7">
            <div className="h-14 w-14 mx-auto rounded-full bg-ivory border border-brand-green/30 flex items-center justify-center text-brand-green mb-4">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-brand-secondary">
              Order Confirmed
            </p>
            <h1 className="mt-2 font-serif text-[32px] sm:text-[42px] font-medium leading-[1.1] text-ink">
              Thank You, {order.customer.fullName}
            </h1>
            <p className="mt-2.5 font-sans text-sm text-ink-secondary">
              Your order has been placed with WooCommerce Order ID{' '}
              <span className="font-semibold text-ink">#{order.orderId}</span>.
            </p>
          </div>

          {/* Order Meta Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-ivory border border-border rounded-[4px] p-4 sm:p-5 font-sans text-xs">
            <div>
              <p className="uppercase tracking-[0.12em] text-ink-secondary">Order ID</p>
              <p className="mt-1 text-sm font-semibold text-brand-green">#{order.orderId}</p>
            </div>
            <div>
              <p className="uppercase tracking-[0.12em] text-ink-secondary">Payment Method</p>
              <p className="mt-1 text-sm font-medium text-ink">
                {order.paymentMethod === 'cod'
                  ? 'Cash on Delivery'
                  : order.paymentMethod === 'sfs_phonepe' || order.paymentMethod === 'phonepe'
                    ? 'PhonePe'
                    : order.paymentMethod === 'sfs_razorpay' || order.paymentMethod === 'razorpay'
                      ? 'Razorpay'
                      : 'Online Payment'}
              </p>
            </div>
            <div>
              <p className="uppercase tracking-[0.12em] text-ink-secondary">Order Total</p>
              <p className="mt-1 text-sm font-semibold text-ink">{formatPrice(order.total)}</p>
            </div>
          </div>

          {/* Shipping Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="border border-border rounded-[4px] p-4 space-y-1.5">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-brand-green" />
                <span>Shipping Address</span>
              </p>
              <p className="font-sans text-sm text-ink pt-1">{order.customer.fullName}</p>
              <p className="font-sans text-xs text-ink-secondary">
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
              </p>
              <p className="font-sans text-xs text-ink-secondary">
                {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                {order.shippingAddress.pincode}
              </p>
            </div>

            <div className="border border-border rounded-[4px] p-4 space-y-1.5">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink flex items-center gap-1.5">
                <PackageCheck className="w-4 h-4 text-brand-green" />
                <span>Shipping Method</span>
              </p>
              <p className="font-sans text-sm text-ink pt-1">
                {order.deliveryOption === 'express' ? 'Express Shipping' : 'Standard Shipping'}
              </p>
              <p className="font-sans text-xs text-ink-secondary">
                Status: {order.status}
              </p>
              {order.notes && (
                <p className="font-sans text-xs text-ink-secondary">Note: {order.notes}</p>
              )}
            </div>
          </div>

          {/* Order Items */}
          <div>
            <h2 className="font-serif text-2xl font-medium text-ink mb-4">Order Items</h2>
            <ul className="divide-y divide-border border border-border rounded-[4px]">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 p-4">
                  <div className="w-16 aspect-[3/4] shrink-0 rounded-[4px] overflow-hidden bg-[#F1EFE4] border border-border">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-base font-medium text-ink">{item.name}</p>
                    <p className="font-sans text-xs text-ink-secondary mt-0.5">
                      {item.selectedColor.name} · Size {item.selectedSize} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="font-sans text-sm font-semibold text-ink shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Totals & CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border">
            <div className="font-sans text-sm text-ink-secondary space-y-0.5">
              <p>
                Subtotal: <span className="text-ink">{formatPrice(order.subtotal)}</span> ·
                Shipping:{' '}
                <span className="text-ink">
                  {order.shipping === 0 ? 'Complimentary' : formatPrice(order.shipping)}
                </span>
              </p>
              {order.couponDiscount > 0 && (
                <p className="text-brand-secondary">
                  Promo Savings ({order.couponCode}): -{formatPrice(order.couponDiscount)}
=======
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
>>>>>>> origin/Juned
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
