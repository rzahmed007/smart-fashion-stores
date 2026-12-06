import type { OrderSummary } from '../types/index.ts';

export type ReceiptItem = {
  id: string;
  name: string;
  sku?: string;
  description?: string;
  quantity: number;
  /** Integer minor units, e.g. 785000 = ₹7,850.00 for INR (100 paise = ₹1). */
  price: number;
};

export type ReceiptOrder = {
  orderNumber: string;
  orderDate?: string;
  orderStatus?: string;
  items: ReceiptItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  discount?: number;
  couponDiscount?: number;
  total: number;
  currency: string;
};

export function toMinorUnits(amountRupees: number): number {
  if (!Number.isFinite(amountRupees) || amountRupees <= 0) return 0;
  return Math.round(amountRupees * 100);
}

export function calculateReceipt(
  items: ReceiptItem[],
  shipping = 0,
  tax = 0,
  couponDiscount = 0,
  authoritativeTotalMinor?: number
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
  const computedTotal = Math.max(0, subtotal - couponDiscount + shipping + tax);
  const total =
    authoritativeTotalMinor !== undefined && valid(authoritativeTotalMinor)
      ? authoritativeTotalMinor
      : computedTotal;
  if (!Number.isSafeInteger(total)) {
    throw new Error('Receipt total exceeds the supported range.');
  }
  return { subtotal, total };
}

export function getReceiptPdfFilename(orderId: string): string {
  const cleaned = String(orderId || 'ORDER')
    .trim()
    .replace(/^#/, '')
    .replace(/[^A-Za-z0-9_-]+/g, '-');
  return `Smart-Fashion-Stores-Receipt-${cleaned || 'ORDER'}.pdf`;
}

export function formatPaymentMethodLabel(
  paymentMethod: OrderSummary['paymentMethod']
): string {
  switch (paymentMethod) {
    case 'cod':
      return 'Cash on Delivery';
    case 'sfs_razorpay':
    case 'razorpay':
      return 'Razorpay (Online Payment)';
    case 'sfs_phonepe':
    case 'phonepe':
      return 'PhonePe (Online Payment)';
    default:
      return 'Online Payment';
  }
}

export function formatPaymentStatusLabel(order: Pick<OrderSummary, 'paymentStatus' | 'paymentMethod'>): string {
  if (order.paymentStatus === 'paid') return 'Paid';
  if (order.paymentMethod === 'cod' || order.paymentStatus === 'cod') {
    return 'Cash on Delivery (Payment Pending)';
  }
  return 'Payment Pending';
}

export function getReceiptStampLabel(
  order: Pick<OrderSummary, 'paymentStatus' | 'paymentMethod'>
): 'PAID' | 'ORDER CONFIRMED' | 'ORDER RECEIVED' {
  if (order.paymentStatus === 'paid') return 'PAID';
  if (order.paymentMethod === 'cod' || order.paymentStatus === 'cod') {
    return 'ORDER CONFIRMED';
  }
  return 'ORDER RECEIVED';
}
