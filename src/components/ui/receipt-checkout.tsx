'use client';
import { useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';

export type ReceiptItem = {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  /** Integer minor units, e.g. 785000 = ₹7,850.00 for INR (100 paise = ₹1). */
  price: number;
};

export type ReceiptOrder = {
  orderNumber: string;
  items: ReceiptItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  discount?: number;
  couponDiscount?: number;
  total: number;
  currency: string;
};

export type ReceiptCheckoutProps = {
  items: ReceiptItem[];
  storeName?: string;
  receiptHeading?: string;
  orderNumber?: string;
  orderDate?: string;
  customerName?: string;
  customerContact?: string;
  currency?: string;
  locale?: string;
  shipping?: number;
  tax?: number;
  /** Integer minor units of catalogue MRP savings (optional). */
  discount?: number;
  /** Integer minor units of promo coupon deduction (optional). */
  couponDiscount?: number;
  couponCode?: string;
  paymentLabel?: string;
  stampLabel?: string;
  /** 'confirmation' prints immediately after order placement; 'interactive' renders Pay CTA. */
  mode?: 'interactive' | 'confirmation';
  /** Complete or redirect to your checkout here. Only resolve after success. */
  onPay?: (order: ReceiptOrder) => Promise<void> | void;
  successMessage?: string;
  className?: string;
  style?: CSSProperties;
};

export function calculateReceipt(
  items: ReceiptItem[],
  shipping = 0,
  tax = 0,
  couponDiscount = 0
) {
  const valid = (value: number) => Number.isSafeInteger(value) && value >= 0;
  if (
    !items.length ||
    !valid(shipping) ||
    !valid(tax) ||
    !valid(couponDiscount) ||
    items.some(
      (item) =>
        !valid(item.price) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
    )
  ) {
    throw new Error(
      'Provide at least one item, positive integer quantities, and non-negative integer amounts.'
    );
  }
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const total = Math.max(0, subtotal - couponDiscount + shipping + tax);
  if (!Number.isSafeInteger(total)) {
    throw new Error('Receipt total exceeds the supported range.');
  }
  return { subtotal, total };
}

/**
 * Animated thermal receipt printer tailored to Smart Fashion Stores (INR minor-unit safe).
 * Receives rupee prices converted to paise (e.g. ₹7,850 -> 785000) and prints via
 * en-IN locale formatting cleanly.
 */
export function ReceiptCheckout({
  items,
  storeName = 'SMART FASHION STORES',
  receiptHeading = 'ORDER CONFIRMATION',
  orderNumber = '000128',
  orderDate,
  customerName,
  customerContact,
  currency = 'INR',
  locale = 'en-IN',
  shipping = 0,
  tax = 0,
  discount = 0,
  couponDiscount = 0,
  couponCode,
  paymentLabel,
  stampLabel = 'ORDER CONFIRMED',
  mode = 'interactive',
  onPay,
  successMessage = 'Your order has been successfully recorded.',
  className = '',
  style,
}: ReceiptCheckoutProps) {
  const orderKey = JSON.stringify([
    items,
    currency,
    shipping,
    tax,
    discount,
    couponDiscount,
    orderNumber,
    mode,
  ]);

  return (
    <ReceiptBody
      key={orderKey}
      items={items}
      storeName={storeName}
      receiptHeading={receiptHeading}
      orderNumber={orderNumber}
      orderDate={orderDate}
      customerName={customerName}
      customerContact={customerContact}
      currency={currency}
      locale={locale}
      shipping={shipping}
      tax={tax}
      discount={discount}
      couponDiscount={couponDiscount}
      couponCode={couponCode}
      paymentLabel={paymentLabel}
      stampLabel={stampLabel}
      mode={mode}
      onPay={onPay}
      successMessage={successMessage}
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
  customerName,
  customerContact,
  currency,
  locale,
  shipping,
  tax,
  discount,
  couponDiscount,
  couponCode,
  paymentLabel,
  stampLabel,
  mode,
  onPay,
  successMessage,
  className,
  style,
}: ReceiptCheckoutProps & {
  storeName: string;
  receiptHeading: string;
  orderNumber: string;
  currency: string;
  locale: string;
  shipping: number;
  tax: number;
  discount: number;
  couponDiscount: number;
  stampLabel: string;
  mode: 'interactive' | 'confirmation';
  successMessage: string;
  className: string;
}) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [status, setStatus] = useState<'idle' | 'paying' | 'paid' | 'error'>(
    mode === 'confirmation' ? 'paid' : 'idle'
  );
  const [printCycle, setPrintCycle] = useState(0);
  const [instant, setInstant] = useState(false);
  const busy = useRef(false);

  const { subtotal, total } = calculateReceipt(items, shipping, tax, couponDiscount);
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const factor = 10 ** (formatter.resolvedOptions().maximumFractionDigits ?? 2);
  const money = (amountMinor: number) => formatter.format(amountMinor / factor);

  async function pay() {
    if (busy.current || !onPay) return;
    busy.current = true;
    setStatus('paying');
    try {
      await onPay({
        orderNumber,
        items: items.map((item) => ({ ...item })),
        subtotal,
        shipping,
        tax,
        discount,
        couponDiscount,
        total,
        currency,
      });
      setStatus('paid');
    } catch {
      busy.current = false;
      setStatus('error');
    }
  }

  return (
    <div style={style} className={className}>
      <motion.section
        initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="sfs-receipt-checkout"
        aria-label={`${storeName} order confirmation receipt`}
      >
      <style>{styles}</style>

      {/* Luxury Neutral Thermal Printer Housing */}
      <div className="sfs-rt-printer" aria-hidden="true">
        <div className="sfs-rt-printer-top">
          <span className="sfs-rt-model">ATELIER DISPATCH TERMINAL</span>
          <span className="sfs-rt-led-group">
            <span className="sfs-rt-led-label">READY</span>
            <span className="sfs-rt-light" />
          </span>
        </div>
        <div className="sfs-rt-slot" />
      </div>

      {/* Animated Ivory Receipt Paper Feed */}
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
              <span className="sfs-rt-meta-v">{orderNumber}</span>
            </div>
            <div className="text-right">
              <span className="sfs-rt-meta-k">DATE</span>
              <span className="sfs-rt-meta-v">{orderDate || 'TODAY'}</span>
            </div>
          </div>

          {(customerName || customerContact || paymentLabel) && (
            <div className="sfs-rt-customer">
              {customerName && (
                <div>
                  <span>CUSTOMER</span>
                  <strong>{customerName}</strong>
                </div>
              )}
              {customerContact && (
                <div>
                  <span>CONTACT</span>
                  <span>{customerContact}</span>
                </div>
              )}
              {paymentLabel && (
                <div>
                  <span>PAYMENT</span>
                  <span>{paymentLabel}</span>
                </div>
              )}
            </div>
          )}

          <div className="sfs-rt-columns" aria-hidden="true">
            <span>ITEM / SILHOUETTE</span>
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
                    {item.description ? `${item.description} · ` : ''}QTY {item.quantity}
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
                <dt>Promo {couponCode ? `(${couponCode})` : ''}</dt>
                <dd>-{money(couponDiscount)}</dd>
              </div>
            )}
            <div>
              <dt>Delivery</dt>
              <dd>{shipping > 0 ? money(shipping) : 'Complimentary'}</dd>
            </div>
            {tax > 0 && (
              <div>
                <dt>Taxes (GST)</dt>
                <dd>{money(tax)}</dd>
              </div>
            )}
            <div className="sfs-rt-total">
              <dt>Total Payable</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>

          {status !== 'paid' && onPay && (
            <button
              type="button"
              className="sfs-rt-pay"
              onClick={pay}
              disabled={status === 'paying'}
              aria-busy={status === 'paying'}
            >
              {status === 'paying'
                ? 'Processing…'
                : `${status === 'error' ? 'Try again' : 'Confirm Order'} · ${money(total)}`}
            </button>
          )}

          <div className="sfs-rt-status" role="status" aria-live="polite" aria-atomic="true">
            {status === 'paid' && (
              <motion.div
                key={`stamp-${printCycle}`}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  delay: instant || reducedMotion ? 0 : 1.15,
                  duration: reducedMotion ? 0 : 0.35,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <strong className="sfs-rt-stamp">{stampLabel}</strong>
                <span className="sfs-rt-success-msg">{successMessage}</span>
              </motion.div>
            )}
            {status === 'error' && 'Payment did not complete. Please try again.'}
          </div>
        </article>
      </div>

      {/* Subtle Replay Print Action */}
      <button
        type="button"
        className="sfs-rt-reprint"
        disabled={status === 'paying'}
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
  --sfs-green: #263F12;
  --sfs-sage: #5D852D;
  --sfs-ink: #26351F;
  --sfs-muted: #6B7165;
  width: min(100%, 460px);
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
    0 3px 6px rgba(38, 53, 31, 0.08),
    0 14px 28px rgba(38, 53, 31, 0.14),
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
  width: 84%;
  overflow: hidden;
  padding-bottom: 18px;
  filter: drop-shadow(0 14px 16px rgba(38, 53, 31, 0.16));
  pointer-events: none;
}
.sfs-rt-paper {
  pointer-events: auto;
  background-color: #fbfaf2;
  background-image:
    linear-gradient(180deg, rgba(180, 176, 165, 0.42) 0, rgba(236, 234, 224, 0.7) 10px, #fdfcf6 34px, #faf8ee 72%, #f1efe3 100%),
    repeating-linear-gradient(0deg, rgba(38, 53, 31, 0.014) 0px, rgba(38, 53, 31, 0.014) 1px, transparent 1px, transparent 4px);
  padding: 22px 20px 24px;
  border-inline: 1px solid rgba(217, 212, 195, 0.7);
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
  display: flex;
  justify-content: space-between;
  gap: 8px;
  border-block: 1.5px dashed #b9b4a3;
  padding: 7px 0;
  font-size: 10.5px;
  letter-spacing: 0.04em;
}
.sfs-rt-meta-k {
  display: block;
  font-size: 9px;
  color: var(--sfs-muted);
}
.sfs-rt-meta-v {
  display: block;
  font-weight: 700;
  color: var(--sfs-ink);
  margin-top: 1px;
}
.sfs-rt-customer {
  padding: 7px 0;
  border-bottom: 1px dashed #d5d0c0;
  font-size: 10.5px;
  display: grid;
  gap: 3px;
}
.sfs-rt-customer > div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
.sfs-rt-customer > div > span:first-child {
  color: var(--sfs-muted);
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
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.03em;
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
  font-size: 15px;
  border-top: 1px solid #c9c4b4;
  margin-top: 9px;
  padding-top: 10px;
  color: var(--sfs-ink);
}
.sfs-rt-pay {
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  display: block;
  width: 100%;
  border: 0;
  border-radius: 4px;
  padding: 13px 16px;
  margin-top: 10px;
  color: #fff;
  background: var(--sfs-green);
  cursor: pointer;
  transition: transform 140ms ease, background 160ms ease;
}
.sfs-rt-pay:hover:not(:disabled) {
  background: #1e320e;
}
.sfs-rt-pay:disabled {
  opacity: 0.65;
  cursor: default;
}
.sfs-rt-status {
  font-size: 10.5px;
  line-height: 1.45;
  text-align: center;
  margin: 12px 0 4px;
}
.sfs-rt-stamp {
  display: inline-block;
  margin: 0 auto 6px;
  padding: 4px 12px;
  border: 2px solid var(--sfs-green);
  border-radius: 3px;
  color: var(--sfs-green);
  font-family: var(--font-sans), 'DM Sans', system-ui, sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.2em;
}
.sfs-rt-success-msg {
  display: block;
  color: var(--sfs-muted);
  font-size: 10px;
  margin-top: 2px;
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
.sfs-rt-reprint:hover:not(:disabled) {
  color: var(--sfs-green);
}
@media (prefers-reduced-motion: reduce) {
  .sfs-rt-paper {
    animation: none;
  }
}
@media (max-width: 420px) {
  .sfs-rt-feed {
    width: 88%;
  }
  .sfs-rt-paper {
    padding: 18px 16px 20px;
  }
}
`;
