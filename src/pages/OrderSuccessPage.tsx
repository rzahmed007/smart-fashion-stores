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
          clearCart();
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

  const formattedOrderDate = useMemo(() => {
    if (!order?.createdAt) return undefined;
    try {
      return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date(order.createdAt));
    } catch {
      return undefined;
    }
  }, [order?.createdAt]);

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

  return (
    <section className="py-8 sm:py-14 bg-ivory min-h-[82vh] pb-24 lg:pb-16 overflow-x-clip">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl space-y-8">
          {/* Calm Luxury Confirmation Banner */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="text-center space-y-2.5"
          >
            <div className="h-12 w-12 mx-auto rounded-full bg-white border border-brand-green/30 flex items-center justify-center text-brand-green shadow-sm">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="typo-label text-[11px] tracking-[0.2em] text-brand-secondary">
              Order Confirmed · #{order.orderId}
            </p>
            <h1 className="font-serif text-[30px] sm:text-[42px] font-medium leading-[1.1] text-ink">
              Thank You, {order.customer.fullName}
            </h1>
            <p className="font-sans text-xs sm:text-sm text-ink-secondary max-w-xl mx-auto">
              Your order is recorded and your official atelier confirmation receipt is printing
              below.
            </p>
          </motion.div>

          {/* 21st.dev Animated Thermal Receipt Printer (Confirmation-Only) */}
          <div className="pt-1">
            <ReceiptCheckout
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
              stampLabel={getReceiptStampLabel(order)}
              successMessage="Your order has been successfully placed."
              supportingMessage="Thank you for choosing Smart Fashion Stores. We can't wait for you to experience your new ensemble."
            />
          </div>

          {/* Primary Download Receipt PDF + Navigation Actions */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: reducedMotion ? 0 : 0.45,
              duration: reducedMotion ? 0 : 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="bg-white border border-border rounded-[6px] p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={isDownloadingPdf}
                aria-busy={isDownloadingPdf}
                onClick={() => void handleDownloadPdf()}
                className="w-full sm:w-auto h-12"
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

              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto h-12">
                <Link to={`/orders/${order.orderId}`}>
                  <span>View Order Details</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Button>

              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto h-12">
                <Link to={`/track-order?orderId=${order.orderId}`}>Track My Order</Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full sm:w-auto sm:ml-auto h-12"
              >
                <Link to="/shop">Continue Shopping</Link>
              </Button>
            </div>

            {pdfFeedback && (
              <div
                role={pdfFeedback.type === 'error' ? 'alert' : 'status'}
                className={
                  pdfFeedback.type === 'error'
                    ? 'rounded-[4px] border border-red-200 bg-red-50 px-3.5 py-2.5 font-sans text-xs text-red-800 flex items-center gap-2'
                    : 'rounded-[4px] border border-brand-green/25 bg-ivory px-3.5 py-2.5 font-sans text-xs text-brand-green flex items-center gap-2'
                }
              >
                {pdfFeedback.type === 'success' ? (
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{pdfFeedback.message}</span>
              </div>
            )}
          </motion.div>

          {/* Compact Delivery & Dispatch Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-border rounded-[4px] p-5 space-y-1.5">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-green flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Delivery Destination</span>
              </p>
              <p className="font-sans text-sm font-medium text-ink pt-1">
                {order.customer.fullName}
              </p>
              <p className="font-sans text-xs text-ink-secondary">{formattedAddressLine}</p>
              {order.customer.phone && (
                <p className="font-sans text-xs text-ink-secondary">
                  Mobile:{' '}
                  {order.customer.countryCode ? `${order.customer.countryCode} ` : ''}
                  {order.customer.phone}
                </p>
              )}
            </div>

            <div className="bg-white border border-border rounded-[4px] p-5 space-y-1.5">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-green flex items-center gap-1.5">
                <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dispatch & Payment Summary</span>
              </p>
              <p className="font-sans text-sm font-medium text-ink pt-1">
                {order.shippingMethodLabel ||
                  (order.deliveryOption === 'express' ? 'Express Priority' : 'Standard Dispatch')}
              </p>
              <p className="font-sans text-xs text-ink-secondary">
                {formatPaymentMethodLabel(order.paymentMethod)} · {formatPaymentStatusLabel(order)}
              </p>
              {order.estimatedDeliveryLabel && (
                <p className="font-sans text-xs text-brand-secondary">
                  {order.estimatedDeliveryLabel}
                </p>
              )}
              {order.notes && (
                <p className="font-sans text-xs text-ink-secondary pt-0.5">
                  Instructions: “{order.notes}”
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
