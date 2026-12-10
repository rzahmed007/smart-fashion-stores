import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateReceipt,
  formatPaymentMethodLabel,
  formatPaymentStatusLabel,
  getReceiptPdfFilename,
  getReceiptStampLabel,
  toMinorUnits,
} from './receiptCurrency.ts';
import { buildOrderReceiptPdfDocument } from './generateReceiptPdf.ts';
import type { OrderSummary } from '../types/index.ts';

describe('receiptCurrency INR minor-unit calculations', () => {
  it('converts rupee values to integer minor units (paise) safely', () => {
    assert.equal(toMinorUnits(7850), 785000);
    assert.equal(toMinorUnits(2299.5), 229950);
    assert.equal(toMinorUnits(0), 0);
    assert.equal(toMinorUnits(-10), 0);
  });

  it('computes subtotal and total including coupon, shipping, and tax without float drift', () => {
    const res = calculateReceipt(
      [
        { id: '1', name: 'SENISA', quantity: 2, price: toMinorUnits(2299) },
        { id: '2', name: 'MOX 01', quantity: 1, price: toMinorUnits(450) },
      ],
      toMinorUnits(150),
      toMinorUnits(250),
      toMinorUnits(500)
    );
    assert.equal(res.subtotal, 504800);
    assert.equal(res.total, 494800);
  });

  it('prefers authoritative server total override when provided', () => {
    const res = calculateReceipt(
      [{ id: '1', name: 'KASHEESH', quantity: 1, price: 265000 }],
      0,
      0,
      0,
      264900
    );
    assert.equal(res.subtotal, 265000);
    assert.equal(res.total, 264900);
  });

  it('builds dynamic order filename and accurate paid vs COD stamp labels', () => {
    assert.equal(getReceiptPdfFilename('#1842'), 'Smart-Fashion-Stores-Receipt-1842.pdf');
    assert.equal(
      getReceiptStampLabel({ paymentMethod: 'cod', paymentStatus: 'cod' }),
      'ORDER CONFIRMED'
    );
    assert.equal(
      getReceiptStampLabel({ paymentMethod: 'sfs_razorpay', paymentStatus: 'paid' }),
      'PAID'
    );
    assert.equal(
      getReceiptStampLabel({ paymentMethod: 'sfs_phonepe', paymentStatus: 'pending' }),
      'ORDER RECEIVED'
    );
    assert.equal(formatPaymentMethodLabel('cod'), 'Cash on Delivery');
    assert.equal(
      formatPaymentStatusLabel({ paymentMethod: 'cod', paymentStatus: 'cod' }),
      'Cash on Delivery (Payment Pending)'
    );
  });
});

describe('buildOrderReceiptPdfDocument', () => {
  it('generates multi-page selectable-text vector PDF for large orders with long names', async () => {
    const items = Array.from({ length: 18 }, (_, i) => ({
      id: `item-${i + 1}`,
      productId: String(100 + i),
      sku: `SFS-SKU-${100 + i}`,
      slug: `ensemble-${i + 1}`,
      name: `Maharani Handloom Chanderi Zari Anarkali Ensemble Edition ${i + 1} with Scalloped Dupatta`,
      image: '/images/salwar-suit-emerald.jpg',
      price: 2299,
      originalPrice: 2599,
      selectedColor: { name: 'Emerald Green', hex: '#233F12' },
      selectedSize: 'M' as const,
      quantity: 1 + (i % 2),
      fabric: 'Pure Chanderi Silk',
    }));

    const order: OrderSummary = {
      orderId: '90421',
      createdAt: '2026-12-06T12:00:00.000Z',
      items,
      subtotal: items.reduce((s, it) => s + it.price * it.quantity, 0),
      discount: 2400,
      couponDiscount: 500,
      couponCode: 'FESTIVE500',
      shipping: 299,
      tax: 0,
      total: items.reduce((s, it) => s + it.price * it.quantity, 0) - 500 + 299,
      paymentMethod: 'sfs_razorpay',
      paymentStatus: 'paid',
      transactionId: 'pay_RzpTest987654',
      deliveryOption: 'express',
      shippingMethodLabel: 'Express Priority',
      customer: {
        fullName: 'Ananya Sharma',
        email: 'ananya@example.com',
        countryCode: '+91',
        phone: '9820012345',
      },
      shippingAddress: {
        line1: '14 Heritage Court, Pali Hill',
        line2: 'Near Lotus Courtyard',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
        country: 'India',
      },
      notes: 'Call before arrival please',
      mode: 'cart',
      status: 'Confirmed',
    };

    const { doc, filename } = await buildOrderReceiptPdfDocument(order);
    assert.equal(filename, 'Smart-Fashion-Stores-Receipt-90421.pdf');
    assert.ok(doc.getNumberOfPages() >= 2, '18 multi-line items should span >= 2 pages cleanly');

    const pdfBytes = doc.output();
    assert.ok(pdfBytes.startsWith('%PDF-'), 'Output must be a valid PDF header');
    assert.ok(pdfBytes.includes('SMART FASHION STORES'), 'Must include selectable store name');
    assert.ok(pdfBytes.includes('#90421'), 'Must include authoritative order number');
    assert.ok(pdfBytes.includes('FESTIVE500'), 'Must include coupon code');
    assert.ok(pdfBytes.includes('pay_RzpTest987654'), 'Must include transaction ID when paid');
  });
});
