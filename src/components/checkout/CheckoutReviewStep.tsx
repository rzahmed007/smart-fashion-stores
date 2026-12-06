import { Loader2, Lock, Pencil } from 'lucide-react';
import type { CartItem } from '@/types';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/utils/format';

interface CheckoutReviewStepProps {
  contact: {
    fullName: string;
    email: string;
    countryCode: string;
    phone: string;
  };
  shipping: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    sameAsShipping: boolean;
    billingLine1?: string;
    billingCity?: string;
    billingPincode?: string;
  };
  deliveryOption: 'standard' | 'express';
  shippingFee: number;
  paymentMethod: 'cod' | 'online-demo';
  notes?: string;
  items: CartItem[];
  total: number;
  isSubmitting: boolean;
  submissionError: string | null;
  onEditStep: (stepIndex: number) => void;
  onBack: () => void;
}

/**
 * Step 4 — Final Order Review with granular edit actions and single authoritative Place My Order CTA.
 */
export function CheckoutReviewStep({
  contact,
  shipping,
  deliveryOption,
  shippingFee,
  paymentMethod,
  notes,
  items,
  total,
  isSubmitting,
  submissionError,
  onEditStep,
  onBack,
}: CheckoutReviewStepProps) {
  return (
    <div className="bg-white border border-border rounded-[4px] p-5 sm:p-7 space-y-6">
      <div className="border-b border-border pb-4">
        <p className="typo-label text-[10.5px] tracking-[0.18em] text-brand-secondary">
          Final Step
        </p>
        <h2 className="mt-1 font-serif text-2xl sm:text-[28px] font-medium text-ink">
          Review & Complete Order
        </h2>
        <p className="mt-1 font-sans text-xs sm:text-sm text-ink-secondary">
          Verify your contact, delivery destination, and selected silhouettes before placing your
          order.
        </p>
      </div>

      {/* Review Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Contact Review */}
        <div className="rounded-[4px] border border-border bg-ivory/40 p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-secondary">
              01 · Contact
            </span>
            <button
              type="button"
              onClick={() => onEditStep(0)}
              className="inline-flex items-center gap-1 font-sans text-xs font-medium text-brand-green hover:underline"
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
          <p className="font-sans text-sm font-medium text-ink">{contact.fullName}</p>
          <p className="font-sans text-xs text-ink-secondary break-all">{contact.email}</p>
          <p className="font-sans text-xs text-ink-secondary">
            {contact.countryCode} {contact.phone}
          </p>
        </div>

        {/* Shipping & Delivery Review */}
        <div className="rounded-[4px] border border-border bg-ivory/40 p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-secondary">
              02 · Shipping & Dispatch
            </span>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="inline-flex items-center gap-1 font-sans text-xs font-medium text-brand-green hover:underline"
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
          <p className="font-sans text-xs text-ink leading-relaxed">
            {shipping.line1}
            {shipping.line2 ? `, ${shipping.line2}` : ''}
            <br />
            {shipping.city}, {shipping.state} — {shipping.pincode}, {shipping.country}
          </p>
          {!shipping.sameAsShipping && shipping.billingLine1 && (
            <p className="font-sans text-[11px] text-ink-secondary pt-1">
              Billing: {shipping.billingLine1}, {shipping.billingCity} — {shipping.billingPincode}
            </p>
          )}
          <p className="font-sans text-xs font-medium text-brand-green pt-0.5">
            {deliveryOption === 'express' ? 'Express Priority' : 'Standard Dispatch'} (
            {shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)})
          </p>
        </div>

        {/* Payment Review */}
        <div className="rounded-[4px] border border-border bg-ivory/40 p-4 space-y-1.5 md:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-secondary">
              03 · Payment & Instructions
            </span>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="inline-flex items-center gap-1 font-sans text-xs font-medium text-brand-green hover:underline"
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
          <p className="font-sans text-sm font-medium text-ink">
            {paymentMethod === 'cod'
              ? 'Cash on Delivery (Simulated Demo)'
              : 'Online Payment / UPI (Simulated Demo)'}
          </p>
          {notes ? (
            <p className="font-sans text-xs text-ink-secondary">
              Special Instructions: “{notes}”
            </p>
          ) : (
            <p className="font-sans text-xs text-ink-secondary">
              No special delivery instructions added.
            </p>
          )}
        </div>
      </div>

      {/* Itemized Bag Review */}
      <div className="border-t border-border pt-4">
        <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-secondary mb-3">
          Silhouettes in Your Order ({items.reduce((s, i) => s + i.quantity, 0)})
        </p>
        <ul className="divide-y divide-border/70 border border-border rounded-[4px]">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3.5 p-3">
              <div className="w-12 aspect-[3/4] shrink-0 rounded-[3px] overflow-hidden bg-[#F4F1EA] border border-border">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-serif text-base font-medium text-ink line-clamp-1">
                  {item.name}
                </p>
                <p className="font-sans text-xs text-ink-secondary">
                  {item.selectedColor.name} · Size {item.selectedSize} · Qty {item.quantity}
                </p>
              </div>
              <span className="font-sans text-sm font-semibold text-ink tabular-nums shrink-0">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {submissionError && (
        <div
          role="alert"
          className="rounded-[4px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-xs font-medium text-red-800"
        >
          {submissionError}
        </div>
      )}

      {/* Primary CTA & Controls */}
      <div className="space-y-3 pt-2 border-t border-border">
        <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isSubmitting}
            onClick={onBack}
            className="sm:w-auto"
          >
            Back
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="w-full sm:flex-1 h-12"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Placing Your Order…</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>Place My Order · {formatPrice(total)}</span>
              </>
            )}
          </Button>
        </div>

        <p className="font-sans text-xs text-center text-ink-secondary">
          Your order details will be securely processed. (Client demo simulation — no real payment
          or charge is executed.)
        </p>
      </div>
    </div>
  );
}
