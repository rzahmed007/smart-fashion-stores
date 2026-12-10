'use client';
import { useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import {
  calculateReceipt,
  toMinorUnits,
  type ReceiptItem,
  type ReceiptOrder,
} from '@/utils/receiptCurrency';

export { calculateReceipt, toMinorUnits, type ReceiptItem, type ReceiptOrder };

export type ReceiptCheckoutProps = {
  items: ReceiptItem[];
  storeName?: string;
  receiptHeading?: string;
  orderNumber: string;
  orderDate?: string;
  orderStatus?: string;
  customerName?: string;
  customerContact?: string;
  shippingAddress?: string;
  currency?: string;
  locale?: string;
  shipping?: number;
  tax?: number;
  /** Integer minor units of catalogue MRP savings (optional). */
  discount?: number;
  /** Integer minor units of promo coupon deduction (optional). */
  couponDiscount?: number;
  couponCode?: string;
  /** Authoritative order total in minor units (uses exact confirmed server/order total when provided). */
  authoritativeTotalMinor?: number;
  paymentLabel?: string;
  paymentStatusLabel?: string;
  transactionId?: string;
  stampLabel?: 'PAID' | 'ORDER CONFIRMED' | 'ORDER RECEIVED' | string;
  successMessage?: string;
  supportingMessage?: string;
  /** Enables tightened editorial vertical spacing and wider paper feed for single-screen desktop confirmation. */
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
};

/**
 * Confirmation-only animated thermal receipt printer adapted for Smart Fashion Stores.
 * Receives an already confirmed order snapshot with minor-unit (paise) INR amounts
 * and replays the paper feed + stamp emergence smoothly.
 */
export function ReceiptCheckout({
  items,
  storeName = 'SMART FASHION STORES',
  receiptHeading = 'ORDER CONFIRMATION',
  orderNumber,
  orderDate,
  orderStatus = 'Confirmed',
  customerName,
  customerContact,
  shippingAddress,
  currency = 'INR',
  locale = 'en-IN',
  shipping = 0,
  tax = 0,
  discount = 0,
  couponDiscount = 0,
  couponCode,
  authoritativeTotalMinor,
  paymentLabel,
  paymentStatusLabel,
  transactionId,
  stampLabel = 'ORDER CONFIRMED',
  successMessage = 'Your order has been successfully placed.',
  supportingMessage = "Thank you for choosing Smart Fashion Stores. We can't wait for you to experience your new ensemble.",
  compact = false,
  className = '',
  style,
}: ReceiptCheckoutProps) {
  const orderKey = JSON.stringify([
    orderNumber,
    items,
    currency,
    shipping,
    tax,
    discount,
    couponDiscount,
    authoritativeTotalMinor,
    stampLabel,
    compact,
  ]);

  return (
    <ReceiptBody
      key={orderKey}
      items={items}
      storeName={storeName}
      receiptHeading={receiptHeading}
      orderNumber={orderNumber}
      orderDate={orderDate}
      orderStatus={orderStatus}
      customerName={customerName}
      customerContact={customerContact}
      shippingAddress={shippingAddress}
      currency={currency}
      locale={locale}
      shipping={shipping}
      tax={tax}
      discount={discount}
      couponDiscount={couponDiscount}
      couponCode={couponCode}
      authoritativeTotalMinor={authoritativeTotalMinor}
      paymentLabel={paymentLabel}
      paymentStatusLabel={paymentStatusLabel}
      transactionId={transactionId}
      stampLabel={stampLabel}
      successMessage={successMessage}
      supportingMessage={supportingMessage}
      compact={compact}
      className={className}
      style={style}
    />
  );
}

function ReceiptBody({
  items,
  storeName,
  receiptHeading,
  orderNumber,
  orderDate,
  orderStatus,
  customerName,
  customerContact,
  shippingAddress,
  currency,
  locale,
  shipping,
  tax,
  discount,
  couponDiscount,
  couponCode,
  authoritativeTotalMinor,
  paymentLabel,
  paymentStatusLabel,
  transactionId,
  stampLabel,
  successMessage,
  supportingMessage,
  compact,
  className,
  style,
}: Required<
  Pick<
    ReceiptCheckoutProps,
    | 'items'
    | 'storeName'
    | 'receiptHeading'
    | 'orderNumber'
    | 'orderStatus'
    | 'currency'
    | 'locale'
    | 'shipping'
    | 'tax'
    | 'discount'
    | 'couponDiscount'
    | 'stampLabel'
    | 'successMessage'
    | 'supportingMessage'
    | 'compact'
    | 'className'
  >
> &
  Pick<
    ReceiptCheckoutProps,
    | 'orderDate'
    | 'customerName'
    | 'customerContact'
    | 'shippingAddress'
    | 'couponCode'
    | 'authoritativeTotalMinor'
    | 'paymentLabel'
    | 'paymentStatusLabel'
    | 'transactionId'
    | 'style'
  >) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [printCycle, setPrintCycle] = useState(0);
  const [instant, setInstant] = useState(false);

  const { subtotal, total } = calculateReceipt(
    items,
    shipping,
    tax,
    couponDiscount,
    authoritativeTotalMinor
  );

  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const factor = 10 ** (formatter.resolvedOptions().maximumFractionDigits ?? 2);
  const money = (amountMinor: number) => formatter.format(amountMinor / factor);

  return (
    <div style={style} className={className}>
      <motion.section
        initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`sfs-receipt-checkout${compact ? ' sfs-rt-compact' : ''}`}
        aria-label={`${storeName} order confirmation receipt`}
      >
        <style>{styles}</style>

        {/* Neutral Metallic Atelier Dispatch Terminal */}
        <div className="sfs-rt-printer" aria-hidden="true">
          <div className="sfs-rt-printer-top">
            <span className="sfs-rt-model">ATELIER DISPATCH TERMINAL</span>
            <span className="sfs-rt-led-group">
              <span className="sfs-rt-led-label">CONFIRMED</span>
              <span className="sfs-rt-light" />
            </span>
          </div>
          <div className="sfs-rt-slot" />
        </div>

        {/* Animated Warm-Ivory Receipt Feed */}
        <div className="sfs-rt-feed">
          <article
            key={printCycle}
            className={`sfs-rt-paper${instant || reducedMotion ? ' sfs-rt-instant' : ''}`}
          >
            <header className="sfs-rt-heading">
              <p className="sfs-rt-brand">{storeName}</p>
              <h2 className="sfs-rt-title">{receiptHeading}</h2>
            </header>

            <div className="sfs-rt-meta">
              <div>
                <span className="sfs-rt-meta-k">ORDER NO.</span>
                <span className="sfs-rt-meta-v">#{orderNumber}</span>
              </div>
              <div>
                <span className="sfs-rt-meta-k">STATUS</span>
                <span className="sfs-rt-meta-v">{orderStatus}</span>
              </div>
              <div className="sfs-rt-meta-right">
                <span className="sfs-rt-meta-k">DATE</span>
                <span className="sfs-rt-meta-v">{orderDate || 'TODAY'}</span>
              </div>
            </div>

            {(customerName ||
              customerContact ||
              shippingAddress ||
              paymentLabel ||
              paymentStatusLabel ||
              transactionId) && (
              <div className="sfs-rt-customer">
                {customerName && (
                  <div className="sfs-rt-cust-row">
                    <span>CUSTOMER</span>
                    <strong>{customerName}</strong>
                  </div>
                )}
                {customerContact && (
                  <div className="sfs-rt-cust-row">
                    <span>CONTACT</span>
                    <span className="sfs-rt-wrap-right">{customerContact}</span>
                  </div>
                )}
                {shippingAddress && (
                  <div className="sfs-rt-cust-row sfs-rt-cust-full">
                    <span>SHIP TO</span>
                    <span className="sfs-rt-wrap-right">{shippingAddress}</span>
                  </div>
                )}
                {paymentLabel && (
                  <div className="sfs-rt-cust-row">
                    <span>METHOD</span>
                    <span>{paymentLabel}</span>
                  </div>
                )}
                {paymentStatusLabel && (
                  <div className="sfs-rt-cust-row">
                    <span>PAYMENT</span>
                    <strong>{paymentStatusLabel}</strong>
                  </div>
                )}
                {transactionId && (
                  <div className="sfs-rt-cust-row sfs-rt-cust-full">
                    <span>TXN REF</span>
                    <span className="sfs-rt-wrap-right">{transactionId}</span>
                  </div>
                )}
              </div>
            )}

            <div className="sfs-rt-columns" aria-hidden="true">
              <span>ITEM / DETAILS</span>
              <span>AMOUNT</span>
            </div>

            <ul className="sfs-rt-items">
              {items.map((item, index) => (
                <li key={`${item.id}-${index}`}>
                  <span className="sfs-rt-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="sfs-rt-product">
                    <span>{item.name}</span>
                    <small>
                      {item.sku ? `SKU: ${item.sku} · ` : ''}
                      {item.description ? `${item.description} · ` : ''}
                      {money(item.price)} × {item.quantity}
                    </small>
                  </div>
                  <span className="sfs-rt-price">{money(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <dl className="sfs-rt-summary">
              <div>
                <dt>Subtotal</dt>
                <dd>{money(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="sfs-rt-savings">
                  <dt>Catalogue Savings</dt>
                  <dd>-{money(discount)}</dd>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="sfs-rt-savings">
                  <dt>Coupon {couponCode ? `(${couponCode})` : ''}</dt>
                  <dd>-{money(couponDiscount)}</dd>
                </div>
              )}
              <div>
                <dt>Delivery Charges</dt>
                <dd>{shipping > 0 ? money(shipping) : 'Complimentary'}</dd>
              </div>
              {tax > 0 && (
                <div>
                  <dt>Applicable Taxes</dt>
                  <dd>{money(tax)}</dd>
                </div>
              )}
              <div className="sfs-rt-total">
                <dt>Final Order Total</dt>
                <dd>{money(total)}</dd>
              </div>
            </dl>

            <div className="sfs-rt-status" role="status" aria-live="polite" aria-atomic="true">
              <motion.div
                key={`stamp-${printCycle}`}
                initial={reducedMotion || instant ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  delay: instant || reducedMotion ? 0 : 1.15,
                  duration: reducedMotion ? 0 : 0.35,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <strong className="sfs-rt-stamp">{stampLabel}</strong>
                <span className="sfs-rt-success-title">{successMessage}</span>
                <span className="sfs-rt-success-msg">{supportingMessage}</span>
              </motion.div>
            </div>
          </article>
        </div>

        {/* Replay Print Animation Control */}
        <button
          type="button"
          className="sfs-rt-reprint"
          onClick={(event) => {
            setInstant(event.detail === 0);
            setPrintCycle((value) => value + 1);
          }}
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>Replay print</span>
        </button>
      </motion.section>
    </div>
  );
}

const styles = `
.sfs-receipt-checkout {
  --sfs-green: #233F12;
  --sfs-sage: #5D852D;
  --sfs-ink: #292B22;
  --sfs-muted: #6B7165;
  width: min(100%, 480px);
  margin-inline: auto;
  position: relative;
  isolation: isolate;
  color: var(--sfs-ink);
  font-family: 'Courier New', Courier, monospace;
  -webkit-font-smoothing: antialiased;
}
.sfs-receipt-checkout * {
  box-sizing: border-box;
}
.sfs-rt-printer {
  height: 78px;
  position: relative;
  z-index: 3;
  border-radius: 10px;
  border: 1px solid #c9c7be;
  background: linear-gradient(
    180deg,
    #f1f0ea 0%,
    #d4d1c7 8%,
    #ebe9e1 22%,
    #dcd9cf 62%,
    #cbc7bc 94%,
    #b7b3a8 100%
  );
  box-shadow:
    0 3px 6px rgba(35, 63, 18, 0.08),
    0 14px 28px rgba(35, 63, 18, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.85);
}
.sfs-rt-printer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px 0;
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
}
.sfs-rt-model {
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: #5c6157;
}
.sfs-rt-led-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.sfs-rt-led-label {
  font-size: 8.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #5c6157;
}
.sfs-rt-light {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #6da344;
  box-shadow: 0 0 6px rgba(93, 133, 45, 0.85);
}
.sfs-rt-slot {
  position: absolute;
  left: 7%;
  right: 7%;
  top: 40px;
  height: 8px;
  border-radius: 999px;
  background: #1c2219;
  box-shadow:
    0 -1px 2px rgba(0, 0, 0, 0.35),
    0 1px 1px rgba(255, 255, 255, 0.7),
    inset 0 2px 3px rgba(0, 0, 0, 0.9);
}
.sfs-rt-feed {
  position: relative;
  z-index: 4;
  margin: -34px auto 0;
  width: 85%;
  overflow: hidden;
  padding-bottom: 18px;
  filter: drop-shadow(0 14px 16px rgba(35, 63, 18, 0.15));
  pointer-events: none;
}
.sfs-rt-paper {
  pointer-events: auto;
  background-color: #f8f7ed;
  background-image:
    linear-gradient(180deg, rgba(180, 176, 165, 0.42) 0, rgba(236, 234, 224, 0.7) 10px, #fdfcf6 34px, #f8f7ed 72%, #efede1 100%),
    repeating-linear-gradient(0deg, rgba(35, 63, 18, 0.014) 0px, rgba(35, 63, 18, 0.014) 1px, transparent 1px, transparent 4px);
  padding: 22px 20px 24px;
  border-inline: 1px solid rgba(217, 212, 195, 0.8);
  clip-path: polygon(
    0 0,
    100% 0,
    100% calc(100% - 8px),
    97.5% 100%,
    95% calc(100% - 8px),
    92.5% 100%,
    90% calc(100% - 8px),
    87.5% 100%,
    85% calc(100% - 8px),
    82.5% 100%,
    80% calc(100% - 8px),
    77.5% 100%,
    75% calc(100% - 8px),
    72.5% 100%,
    70% calc(100% - 8px),
    67.5% 100%,
    65% calc(100% - 8px),
    62.5% 100%,
    60% calc(100% - 8px),
    57.5% 100%,
    55% calc(100% - 8px),
    52.5% 100%,
    50% calc(100% - 8px),
    47.5% 100%,
    45% calc(100% - 8px),
    42.5% 100%,
    40% calc(100% - 8px),
    37.5% 100%,
    35% calc(100% - 8px),
    32.5% 100%,
    30% calc(100% - 8px),
    27.5% 100%,
    25% calc(100% - 8px),
    22.5% 100%,
    20% calc(100% - 8px),
    17.5% 100%,
    15% calc(100% - 8px),
    12.5% 100%,
    10% calc(100% - 8px),
    7.5% 100%,
    5% calc(100% - 8px),
    2.5% 100%,
    0 calc(100% - 8px)
  );
  animation: sfs-rt-feed 1450ms cubic-bezier(0.77, 0, 0.175, 1) both;
}
.sfs-rt-instant {
  animation: none;
}
@keyframes sfs-rt-feed {
  from {
    transform: translateY(calc(-100% + 14px));
  }
  to {
    transform: translateY(0);
  }
}
.sfs-rt-heading {
  text-align: center;
  padding-bottom: 10px;
}
.sfs-rt-brand {
  margin: 0;
  font-family: var(--font-display), 'Cormorant Garamond', Georgia, serif;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--sfs-green);
}
.sfs-rt-title {
  margin: 4px 0 0;
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.2em;
  color: var(--sfs-sage);
}
.sfs-rt-meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  border-block: 1.5px dashed #b9b4a3;
  padding: 7px 0;
  font-size: 10px;
  letter-spacing: 0.04em;
}
.sfs-rt-meta-right {
  text-align: right;
}
.sfs-rt-meta-k {
  display: block;
  font-size: 8.5px;
  color: var(--sfs-muted);
}
.sfs-rt-meta-v {
  display: block;
  font-weight: 700;
  color: var(--sfs-ink);
  margin-top: 1px;
  overflow-wrap: anywhere;
}
.sfs-rt-customer {
  padding: 8px 0;
  border-bottom: 1px dashed #d5d0c0;
  font-size: 10px;
  display: grid;
  gap: 4px;
}
.sfs-rt-customer > div {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.sfs-rt-customer > div > span:first-child {
  color: var(--sfs-muted);
  flex-shrink: 0;
  white-space: nowrap;
}
.sfs-rt-wrap-right {
  text-align: right;
  overflow-wrap: anywhere;
}
.sfs-rt-columns {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  letter-spacing: 0.06em;
  color: var(--sfs-muted);
  margin-top: 10px;
}
.sfs-rt-items {
  list-style: none;
  padding: 0;
  margin: 4px 0 8px;
}
.sfs-rt-items li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px dotted #e3dfd1;
}
.sfs-rt-items li:last-child {
  border-bottom: 0;
}
.sfs-rt-index {
  font-size: 10px;
  color: var(--sfs-muted);
  padding-top: 2px;
}
.sfs-rt-product {
  flex: 1;
  min-width: 0;
  font-size: 11.5px;
  line-height: 1.35;
  font-weight: 600;
}
.sfs-rt-product > span {
  display: block;
  overflow-wrap: anywhere;
}
.sfs-rt-product small {
  display: block;
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--sfs-muted);
  margin-top: 2px;
}
.sfs-rt-price {
  font-size: 11.5px;
  font-weight: 700;
  padding-top: 1px;
  white-space: nowrap;
}
.sfs-rt-summary {
  border-top: 1.5px dashed #b9b4a3;
  margin: 0;
  padding: 8px 0 6px;
  font-size: 11px;
}
.sfs-rt-summary > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 5px 0;
}
.sfs-rt-summary dd {
  margin: 0;
  font-weight: 600;
}
.sfs-rt-savings {
  color: var(--sfs-sage);
}
.sfs-rt-summary .sfs-rt-total {
  font-weight: 700;
  font-size: 14.5px;
  border-top: 1px solid #c9c4b4;
  margin-top: 9px;
  padding-top: 10px;
  color: var(--sfs-ink);
}
.sfs-rt-status {
  font-size: 10.5px;
  line-height: 1.45;
  text-align: center;
  margin: 12px 0 4px;
}
.sfs-rt-stamp {
  display: inline-block;
  margin: 0 auto 8px;
  padding: 4px 12px;
  border: 2px solid var(--sfs-green);
  border-radius: 3px;
  color: var(--sfs-green);
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.2em;
}
.sfs-rt-success-title {
  display: block;
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--sfs-ink);
}
.sfs-rt-success-msg {
  display: block;
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  color: var(--sfs-muted);
  font-size: 10.5px;
  margin-top: 3px;
  line-height: 1.45;
}
.sfs-rt-reprint {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin: 4px auto 0;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--sfs-muted);
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  padding: 6px 12px;
  transition: color 150ms ease;
}
.sfs-rt-reprint:hover {
  color: var(--sfs-green);
}
@media (prefers-reduced-motion: reduce) {
  .sfs-rt-paper {
    animation: none;
  }
}
/* Compact one-screen desktop preset preserving full content & readability */
.sfs-rt-compact {
  width: min(100%, 536px);
}
.sfs-rt-compact .sfs-rt-printer {
  height: 46px;
  border-radius: 8px;
}
.sfs-rt-compact .sfs-rt-printer-top {
  padding: 5px 14px 0;
}
.sfs-rt-compact .sfs-rt-slot {
  top: 23px;
  height: 6px;
}
.sfs-rt-compact .sfs-rt-feed {
  margin: -18px auto 0;
  width: 94%;
  padding-bottom: 6px;
}
.sfs-rt-compact .sfs-rt-paper {
  padding: 10px 15px 12px;
}
.sfs-rt-compact .sfs-rt-heading {
  padding-bottom: 4px;
}
.sfs-rt-compact .sfs-rt-brand {
  font-size: 15.5px;
  letter-spacing: 0.12em;
}
.sfs-rt-compact .sfs-rt-title {
  margin-top: 1px;
  font-size: 8.5px;
}
.sfs-rt-compact .sfs-rt-meta {
  padding: 4px 0;
  font-size: 9.5px;
}
.sfs-rt-compact .sfs-rt-meta-k {
  font-size: 7.5px;
}
.sfs-rt-compact .sfs-rt-customer {
  padding: 4px 0;
  gap: 2px 10px;
  font-size: 9.5px;
}
@media (min-width: 640px) {
  .sfs-rt-compact .sfs-rt-customer {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sfs-rt-compact .sfs-rt-cust-full {
    grid-column: 1 / -1;
  }
}
.sfs-rt-compact .sfs-rt-columns {
  margin-top: 4px;
  font-size: 9px;
}
.sfs-rt-compact .sfs-rt-items {
  margin: 1px 0 3px;
}
.sfs-rt-compact .sfs-rt-items li {
  padding: 3px 0;
}
.sfs-rt-compact .sfs-rt-product {
  font-size: 10.5px;
  line-height: 1.22;
}
.sfs-rt-compact .sfs-rt-product small {
  font-size: 9px;
  margin-top: 1px;
}
.sfs-rt-compact .sfs-rt-price {
  font-size: 10.5px;
}
.sfs-rt-compact .sfs-rt-summary {
  padding: 4px 0 2px;
  font-size: 9.5px;
}
.sfs-rt-compact .sfs-rt-summary > div {
  margin: 1.5px 0;
}
.sfs-rt-compact .sfs-rt-summary .sfs-rt-total {
  font-size: 12.5px;
  margin-top: 4px;
  padding-top: 4px;
}
.sfs-rt-compact .sfs-rt-status {
  margin: 5px 0 1px;
}
.sfs-rt-compact .sfs-rt-stamp {
  margin-bottom: 3px;
  padding: 2px 9px;
  font-size: 9.5px;
  letter-spacing: 0.16em;
}
.sfs-rt-compact .sfs-rt-success-title {
  font-size: 10px;
}
.sfs-rt-compact .sfs-rt-success-msg {
  font-size: 9px;
  margin-top: 1px;
  line-height: 1.25;
}
.sfs-rt-compact .sfs-rt-reprint {
  margin-top: 0;
  padding: 2px 10px;
  font-size: 9.5px;
}
@media (max-width: 420px) {
  .sfs-rt-feed,
  .sfs-rt-compact .sfs-rt-feed {
    width: 92%;
  }
  .sfs-rt-paper,
  .sfs-rt-compact .sfs-rt-paper {
    padding: 15px 13px 17px;
  }
}
`;
