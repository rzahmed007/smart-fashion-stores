import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Loader2,
  PackageCheck,
  Truck,
} from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { phonepeApi } from '@/services/paymentService';
import type { OrderSummary } from '@/types';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/utils/format';
import {
  ReceiptCheckout,
  toMinorUnits,
  type ReceiptItem,
} from '@/components/ui/receipt-checkout';
import {
  downloadOrderReceiptPdf,
  formatPaymentMethodLabel,
  formatPaymentStatusLabel,
  getReceiptStampLabel,
} from '@/utils/generateReceiptPdf';

export default function OrderSuccessPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const { lastOrder, setLastOrder, clearCart, clearBuyNowItem } = useCartStore();

  const stateOrder = (location.state as { order?: OrderSummary } | null)?.order;

  const gateway = searchParams.get('gateway');
  const queryOrderId = searchParams.get('order_id');
  const queryOrderKey = searchParams.get('order_key');
  const needsPhonePeVerify =
    gateway === 'phonepe' && Boolean(queryOrderId) && Boolean(queryOrderKey);

  const [verifiedOrder, setVerifiedOrder] = useState<OrderSummary | null>(null);
  const [isVerifyingGateway, setIsVerifyingGateway] = useState(needsPhonePeVerify);
  const [gatewayError, setGatewayError] = useState<string | null>(null);

  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const pdfBusyRef = useRef(false);

  useEffect(() => {
    if (!needsPhonePeVerify || !queryOrderId || !queryOrderKey) return;
    let cancelled = false;

    const verifyPhonePe = async () => {
      setIsVerifyingGateway(true);
      setGatewayError(null);
      try {
        const res = await phonepeApi.getStatus({
          order_id: Number(queryOrderId),
          order_key: queryOrderKey,
        });
        if (cancelled) return;

        if (res.is_paid && res.order) {
          const d = res.order;
          const mappedOrder: OrderSummary = {
            orderId: d.order_number || String(d.order_id),
            orderKey: queryOrderKey,
            createdAt: d.created_at || new Date().toISOString(),
            items: d.items.map((it) => ({
              id: `${d.order_id}-${it.productId}`,
              productId: it.productId,
              slug: it.slug || it.productId,
              name: it.name,
              image: it.image || '/images/salwar-suit-emerald.jpg',
              price: it.price,
              selectedColor: { name: 'Selected Shade', hex: '#233F12' },
              selectedSize: 'Free Size',
              quantity: it.quantity,
              fabric: 'Curated Ethnic Wear',
            })),
            subtotal: d.subtotal,
            discount: d.discount,
            couponDiscount: 0,
            shipping: d.shipping,
            tax: d.tax,
            total: d.total,
            paymentMethod: 'sfs_phonepe',
            paymentStatus: 'paid',
            transactionId: d.transaction_id || undefined,
            deliveryOption: d.shipping_method.toLowerCase().includes('express')
              ? 'express'
              : 'standard',
            shippingMethodLabel: d.shipping_method || undefined,
            customer: {
              fullName: d.customer.fullName,
              email: d.customer.email,
              phone: d.customer.phone,
            },
            shippingAddress: {
              line1: d.shipping_address.line1,
              line2: d.shipping_address.line2,
              city: d.shipping_address.city,
              state: d.shipping_address.state,
              pincode: d.shipping_address.pincode,
              country: 'India',
            },
            mode: 'cart',
            status: 'Confirmed',
          };
          setVerifiedOrder(mappedOrder);
          setLastOrder(mappedOrder);
          await clearCart();
          clearBuyNowItem();
        } else {
          setGatewayError(
            `Payment for Order #${res.order_id} could not be confirmed yet (status: ${res.status}). No fake confirmation was generated.`
          );
        }
      } catch (err) {
        if (!cancelled) {
          setGatewayError(
            err instanceof Error
              ? err.message
              : 'Unable to verify PhonePe transaction status.'
          );
        }
      } finally {
        if (!cancelled) setIsVerifyingGateway(false);
      }
    };

    void verifyPhonePe();
    return () => {
      cancelled = true;
    };
  }, [needsPhonePeVerify, queryOrderId, queryOrderKey, setLastOrder, clearCart, clearBuyNowItem]);

  const order = verifiedOrder ?? stateOrder ?? lastOrder;

  const receiptItems = useMemo<ReceiptItem[]>(() => {
    if (!order) return [];
    return order.items.map((item) => ({
      id: item.id,
      name: item.name,
      sku: item.sku,
      description: [
        item.selectedColor?.name,
        item.selectedSize ? `Size ${item.selectedSize}` : undefined,
      ]
        .filter(Boolean)
        .join(' · '),
      quantity: Math.max(1, item.quantity),
      price: toMinorUnits(item.price),
    }));
  }, [order]);

  const orderCreatedAt = order?.createdAt;
  const formattedOrderDate = useMemo(() => {
    if (!orderCreatedAt) return undefined;
    try {
      return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date(orderCreatedAt));
    } catch {
      return undefined;
    }
  }, [orderCreatedAt]);

  const handleDownloadPdf = async () => {
    if (!order || pdfBusyRef.current || isDownloadingPdf) return;
    pdfBusyRef.current = true;
    setIsDownloadingPdf(true);
    setPdfFeedback(null);

    try {
      const filename = await downloadOrderReceiptPdf(order);
      setPdfFeedback({
        type: 'success',
        message: `Receipt downloaded as ${filename}`,
      });
    } catch (err) {
      setPdfFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to generate PDF receipt. Please try again.',
      });
    } finally {
      pdfBusyRef.current = false;
      setIsDownloadingPdf(false);
    }
  };

  if (isVerifyingGateway) {
    return (
      <section className="py-20 bg-ivory min-h-[75vh] flex items-center">
        <div className="mx-auto max-w-container px-4 text-center">
          <div className="mx-auto max-w-md bg-white border border-border rounded-[6px] p-8 space-y-4">
            <Loader2 className="w-8 h-8 mx-auto animate-spin text-brand-green" aria-hidden="true" />
            <h1 className="font-serif text-2xl font-medium text-ink">
              Verifying Your Payment
            </h1>
            <p className="font-sans text-xs sm:text-sm text-ink-secondary">
              Confirming payment settlement with the gateway before printing your receipt…
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (gatewayError) {
    return (
      <section className="py-16 bg-ivory min-h-[75vh]">
        <div className="mx-auto max-w-container px-4 text-center">
          <div className="mx-auto max-w-lg bg-white border border-border rounded-[6px] p-8 sm:p-10 space-y-5">
            <AlertCircle className="w-10 h-10 mx-auto text-red-700" aria-hidden="true" />
            <h1 className="font-serif text-3xl font-medium text-ink">
              Payment Confirmation Pending
            </h1>
            <p className="font-sans text-sm text-ink-secondary leading-relaxed">
              {gatewayError}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button asChild variant="primary">
                <Link to="/checkout">Return to Checkout</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/orders">Check My Orders</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!order || order.items.length === 0) {
    return (
      <section className="py-20 bg-ivory min-h-[70vh]">
        <div className="mx-auto max-w-container px-4 text-center">
          <div className="mx-auto max-w-lg bg-white border border-border rounded-[4px] p-10">
            <h1 className="font-serif text-3xl font-medium text-ink">No recent order found</h1>
            <p className="mt-2 font-sans text-sm text-ink-secondary">
              Explore our curated collection and place an order through checkout.
            </p>
            <Button asChild variant="primary" size="lg" className="mt-6">
              <Link to="/shop">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const formattedCustomerContact = [
    order.customer.email,
    order.customer.phone
      ? `${order.customer.countryCode ? `${order.customer.countryCode} ` : ''}${order.customer.phone}`
      : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const formattedAddressLine = `${order.shippingAddress.line1}${
    order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''
  }, ${order.shippingAddress.city}, ${order.shippingAddress.state} — ${order.shippingAddress.pincode}`;

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const stampLabel = getReceiptStampLabel(order);
  const dispatchLabel =
    order.shippingMethodLabel ||
    (order.deliveryOption === 'express' ? 'Express Priority' : 'Standard Dispatch');

  return (
    <section
      aria-label="Order Confirmation"
      className="bg-ivory py-5 sm:py-6 lg:py-2.5 pb-24 lg:pb-3 lg:min-h-[calc(100dvh-112px)] lg:flex lg:items-center overflow-x-clip"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8 w-full">
        <div className="mx-auto max-w-[1140px] grid grid-cols-1 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] gap-5 lg:gap-7 xl:gap-10 items-start lg:items-center">
          {/* LEFT COLUMN (55% Desktop): Compact Confirmation Header + Animated Receipt Printer */}
          <div className="flex flex-col items-center">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[536px] mb-2 flex items-start gap-2.5"
            >
              <div className="h-8 w-8 mt-0.5 rounded-full bg-white border border-brand-green/30 flex items-center justify-center text-brand-green shrink-0 shadow-sm">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="typo-label text-[10px] tracking-[0.18em] text-brand-secondary leading-none">
                  ORDER CONFIRMED · #{order.orderId}
                </p>
                <h1 className="mt-0.5 font-serif text-[22px] sm:text-[26px] xl:text-[28px] font-medium leading-[1.1] text-ink truncate">
                  Thank You, {order.customer.fullName}
                </h1>
                <p className="mt-0.5 font-sans text-[11.5px] text-ink-secondary leading-snug">
                  Your order is recorded and your official atelier confirmation receipt is printing
                  below.
                </p>
              </div>
            </motion.div>

            {/* 21st.dev Animated Thermal Receipt Printer (Compact Presentation) */}
            <ReceiptCheckout
              compact
              className="w-full"
              items={receiptItems}
              storeName="SMART FASHION STORES"
              receiptHeading="ORDER CONFIRMATION"
              orderNumber={order.orderId}
              orderDate={formattedOrderDate}
              orderStatus={order.status}
              customerName={order.customer.fullName}
              customerContact={formattedCustomerContact}
              shippingAddress={formattedAddressLine}
              currency="INR"
              locale="en-IN"
              shipping={toMinorUnits(order.shipping)}
              tax={toMinorUnits(order.tax ?? 0)}
              discount={toMinorUnits(order.discount)}
              couponDiscount={toMinorUnits(order.couponDiscount)}
              couponCode={order.couponCode}
              authoritativeTotalMinor={toMinorUnits(order.total)}
              paymentLabel={formatPaymentMethodLabel(order.paymentMethod)}
              paymentStatusLabel={formatPaymentStatusLabel(order)}
              transactionId={order.transactionId}
              stampLabel={stampLabel}
              successMessage="Your order has been successfully placed."
              supportingMessage="Thank you for choosing Smart Fashion Stores. We can't wait for you to experience your new ensemble."
            />
          </div>

          {/* RIGHT COLUMN (45% Desktop): Status, PDF Download, Order Actions & Compact Details Cards */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: reducedMotion ? 0 : 0.25,
              duration: reducedMotion ? 0 : 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="space-y-3"
          >
            {/* Status + Actions Card */}
            <div className="bg-white border border-border rounded-[6px] p-4 sm:p-5 shadow-[0_6px_24px_rgba(35,63,18,0.05)] space-y-3.5">
              <div className="flex items-start justify-between gap-3 border-b border-border/80 pb-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] border border-brand-green/35 bg-ivory font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-green">
                      {stampLabel}
                    </span>
                    <span className="font-sans text-xs font-semibold text-ink">
                      #{order.orderId}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-xs text-ink-secondary truncate">
                    {itemCount} {itemCount === 1 ? 'piece' : 'pieces'} ·{' '}
                    {formatPaymentMethodLabel(order.paymentMethod)}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-sans text-[10px] uppercase tracking-[0.12em] text-ink-secondary">
                    Final Total
                  </p>
                  <p className="font-serif text-xl sm:text-2xl font-semibold text-brand-green tabular-nums leading-tight">
                    {formatPrice(order.total)}
                  </p>
                </div>
              </div>

              {/* Primary CTA: Download Receipt PDF */}
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={isDownloadingPdf}
                aria-busy={isDownloadingPdf}
                onClick={() => void handleDownloadPdf()}
                className="w-full h-11"
              >
                {isDownloadingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Generating PDF…</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download Receipt PDF</span>
                  </>
                )}
              </Button>

              {/* Secondary Actions Row: View Order Details + Continue Shopping side-by-side */}
              <div className="grid grid-cols-2 gap-2.5">
                <Button asChild variant="outline" className="h-10 px-3 text-xs sm:text-sm">
                  <Link to={`/orders/${order.orderId}`}>
                    <span className="truncate">View Order Details</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                </Button>

                <Button asChild variant="outline" className="h-10 px-3 text-xs sm:text-sm">
                  <Link to="/shop" className="truncate">
                    Continue Shopping
                  </Link>
                </Button>
              </div>

              {/* Supported Track My Order Action */}
              <Link
                to={`/track-order?orderId=${order.orderId}`}
                className="w-full h-9 rounded-[4px] border border-border/80 bg-ivory/60 hover:bg-ivory hover:border-brand-green/50 flex items-center justify-center gap-2 font-sans text-xs font-medium text-brand-green transition-colors"
              >
                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Track My Order</span>
              </Link>

              {pdfFeedback && (
                <div
                  role={pdfFeedback.type === 'error' ? 'alert' : 'status'}
                  className={
                    pdfFeedback.type === 'error'
                      ? 'rounded-[4px] border border-red-200 bg-red-50 px-3 py-2 font-sans text-xs text-red-800 flex items-center gap-2'
                      : 'rounded-[4px] border border-brand-green/25 bg-ivory px-3 py-2 font-sans text-xs text-brand-green flex items-center gap-2'
                  }
                >
                  {pdfFeedback.type === 'success' ? (
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{pdfFeedback.message}</span>
                </div>
              )}
            </div>

            {/* Compact Delivery Destination Card */}
            <div className="bg-white border border-border rounded-[6px] p-3.5 sm:p-4 shadow-[0_4px_16px_rgba(35,63,18,0.03)] space-y-1">
              <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brand-green flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Delivery Destination</span>
              </p>
              <p className="font-sans text-sm font-medium text-ink">{order.customer.fullName}</p>
              <p className="font-sans text-xs text-ink-secondary leading-snug">
                {formattedAddressLine}
              </p>
              {order.customer.phone && (
                <p className="font-sans text-xs text-ink-secondary">
                  Mobile:{' '}
                  {order.customer.countryCode ? `${order.customer.countryCode} ` : ''}
                  {order.customer.phone}
                </p>
              )}
            </div>

            {/* Compact Dispatch & Payment Summary Card */}
            <div className="bg-white border border-border rounded-[6px] p-3.5 sm:p-4 shadow-[0_4px_16px_rgba(35,63,18,0.03)] space-y-2">
              <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brand-green flex items-center gap-1.5">
                <PackageCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Dispatch & Payment Summary</span>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-sans text-xs">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-ink-secondary">
                    Delivery Method
                  </p>
                  <p className="font-medium text-ink mt-0.5">{dispatchLabel}</p>
                  <p className="text-ink-secondary">
                    {order.shipping === 0 ? 'Complimentary' : formatPrice(order.shipping)}
                    {order.estimatedDeliveryLabel ? ` · ${order.estimatedDeliveryLabel}` : ''}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-ink-secondary">
                    Payment Details
                  </p>
                  <p className="font-medium text-ink mt-0.5">
                    {formatPaymentMethodLabel(order.paymentMethod)}
                  </p>
                  <p className="text-ink-secondary">{formatPaymentStatusLabel(order)}</p>
                </div>
              </div>

              {order.notes && (
                <p className="font-sans text-xs text-ink-secondary pt-1 border-t border-border/60">
                  Note: “{order.notes}”
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
