import type { OrderSummary } from '../types/index.ts';
import {
  formatPaymentMethodLabel,
  formatPaymentStatusLabel,
  getReceiptPdfFilename,
  getReceiptStampLabel,
  toMinorUnits,
} from './receiptCurrency.ts';

export {
  formatPaymentMethodLabel,
  formatPaymentStatusLabel,
  getReceiptPdfFilename,
  getReceiptStampLabel,
};

function pdfSafeText(value: string): string {
  return value
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u20B9/g, 'Rs. ')
    .replace(/\u00B7/g, ' | ')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ')
    .trim();
}

function formatPdfMoney(minorUnits: number): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((minorUnits || 0) / 100);
  return `Rs. ${formatted}`;
}

/**
 * Builds the jsPDF document for a confirmed order so both browser download and unit tests can validate it.
 */
export async function buildOrderReceiptPdfDocument(order: OrderSummary) {
  if (!order || !order.orderId || !order.items?.length) {
    throw new Error('Cannot generate receipt PDF without confirmed order details.');
  }

  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: false,
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 26;

  // Color palette matching Smart Fashion Stores tokens
  const FOREST: [number, number, number] = [35, 63, 18]; // #233F12
  const IVORY: [number, number, number] = [248, 247, 237]; // #F8F7ED
  const CHARCOAL: [number, number, number] = [41, 43, 34]; // #292B22
  const MUTED: [number, number, number] = [107, 113, 101]; // #6B7165
  const BEIGE: [number, number, number] = [217, 212, 195]; // #D9D4C3
  const SAGE: [number, number, number] = [93, 133, 45]; // #5D852D
  const WHITE: [number, number, number] = [255, 255, 255];

  let y = margin;

  const drawBrandHeader = (compact = false) => {
    const headerHeight = compact ? 18 : 30;
    doc.setFillColor(...IVORY);
    doc.setDrawColor(...BEIGE);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, y, contentWidth, headerHeight, 1.5, 1.5, 'FD');

    // Left forest-green accent strip
    doc.setFillColor(...FOREST);
    doc.rect(margin, y, 2.2, headerHeight, 'F');

    if (compact) {
      doc.setFont('times', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(...FOREST);
      doc.text('SMART FASHION STORES', margin + 7, y + 11.2);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...MUTED);
      doc.text(pdfSafeText(`ORDER RECEIPT #${order.orderId}`), pageWidth - margin - 5, y + 11.2, {
        align: 'right',
      });
      y += headerHeight + 6;
      return;
    }

    // Vector SF crest medallion
    const crestCx = margin + 12.5;
    const crestCy = y + 15;
    doc.setDrawColor(...FOREST);
    doc.setLineWidth(0.45);
    doc.circle(crestCx, crestCy, 6.2, 'S');
    doc.setFont('times', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...FOREST);
    doc.text('SF', crestCx, crestCy + 3.3, { align: 'center' });

    // Brand Title & Heading
    doc.setFont('times', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(...FOREST);
    doc.text('SMART FASHION STORES', margin + 22, y + 12.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...MUTED);
    doc.text('SMART LOOKS FOR SHARP WOMEN  |  INDIAN ETHNIC WEAR', margin + 22, y + 18.2);

    // Right Receipt Status Label
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...FOREST);
    doc.text('ORDER CONFIRMATION', pageWidth - margin - 5, y + 12.5, { align: 'right' });

    const stamp = getReceiptStampLabel(order);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...SAGE);
    doc.text(stamp, pageWidth - margin - 5, y + 18.2, { align: 'right' });

    y += headerHeight + 7;
  };

  const drawItemsTableHeader = () => {
    doc.setFillColor(...FOREST);
    doc.rect(margin, y, contentWidth, 8.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...WHITE);
    doc.text('#', margin + 3, y + 5.7);
    doc.text('ITEM & SILHOUETTE', margin + 12, y + 5.7);
    doc.text('QTY', margin + 114, y + 5.7, { align: 'right' });
    doc.text('UNIT PRICE', margin + 144, y + 5.7, { align: 'right' });
    doc.text('AMOUNT', pageWidth - margin - 3, y + 5.7, { align: 'right' });
    y += 10.5;
  };

  const ensureSpace = (neededMm: number, withTableHeader = false) => {
    if (y + neededMm <= bottomLimit) return;
    doc.addPage();
    y = margin;
    drawBrandHeader(true);
    if (withTableHeader) {
      drawItemsTableHeader();
    }
  };

  // --- PAGE 1 HEADER ---
  drawBrandHeader(false);

  // --- ORDER METADATA BAR ---
  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(order.createdAt || Date.now()));

  doc.setFillColor(...WHITE);
  doc.setDrawColor(...BEIGE);
  doc.setLineWidth(0.3);
  const hasTxn = Boolean(order.transactionId);
  const metaBoxHeight = hasTxn ? 24 : 18;
  doc.roundedRect(margin, y, contentWidth, metaBoxHeight, 1.2, 1.2, 'FD');

  const colW = contentWidth / 4;
  const drawMetaCell = (colIdx: number, rowOffset: number, label: string, val: string) => {
    const cx = margin + 4 + colIdx * colW;
    const cy = y + 5.2 + rowOffset;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...MUTED);
    doc.text(label, cx, cy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...CHARCOAL);
    const wrapped = doc.splitTextToSize(pdfSafeText(val), colW - 6);
    doc.text(wrapped[0] || '', cx, cy + 4.5);
  };

  drawMetaCell(0, 0, 'ORDER NUMBER', `#${order.orderId}`);
  drawMetaCell(1, 0, 'ORDER DATE', formattedDate);
  drawMetaCell(2, 0, 'ORDER STATUS', order.status || 'Confirmed');
  drawMetaCell(3, 0, 'CURRENCY', 'INR (Indian Rupee)');

  if (hasTxn && order.transactionId) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...MUTED);
    doc.text('TRANSACTION REF:', margin + 4, y + 18.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...CHARCOAL);
    doc.text(pdfSafeText(order.transactionId), margin + 35, y + 18.8);
  }

  y += metaBoxHeight + 6;

  // --- CUSTOMER & PAYMENT TWO-COLUMN DETAILS ---
  const halfW = (contentWidth - 6) / 2;
  const shipAddressLines = [
    order.customer.fullName,
    `${order.shippingAddress.line1}${order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}`,
    `${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`,
    order.shippingAddress.country || 'India',
    order.customer.email ? `Email: ${order.customer.email}` : '',
    order.customer.phone
      ? `Mobile: ${order.customer.countryCode ? `${order.customer.countryCode} ` : ''}${order.customer.phone}`
      : '',
  ].filter(Boolean);

  const shipWrapped: string[] = [];
  shipAddressLines.forEach((line) => {
    const parts = doc.splitTextToSize(pdfSafeText(line), halfW - 8);
    shipWrapped.push(...parts);
  });

  const payDetailsLines = [
    `Method: ${formatPaymentMethodLabel(order.paymentMethod)}`,
    `Payment Status: ${formatPaymentStatusLabel(order)}`,
    `Dispatch: ${order.shippingMethodLabel || (order.deliveryOption === 'express' ? 'Express Priority' : 'Standard Dispatch')}`,
    order.billingAddress
      ? `Billing: ${order.billingAddress.line1}, ${order.billingAddress.city} - ${order.billingAddress.pincode}`
      : 'Billing: Same as shipping address',
    order.notes ? `Instructions: ${order.notes}` : '',
  ].filter(Boolean);

  const payWrapped: string[] = [];
  payDetailsLines.forEach((line) => {
    const parts = doc.splitTextToSize(pdfSafeText(line), halfW - 8);
    payWrapped.push(...parts);
  });

  const detailsLinesCount = Math.max(shipWrapped.length, payWrapped.length);
  const detailsBoxHeight = Math.max(26, 12 + detailsLinesCount * 4.2 + 3);

  doc.setFillColor(...WHITE);
  doc.setDrawColor(...BEIGE);
  doc.roundedRect(margin, y, halfW, detailsBoxHeight, 1.2, 1.2, 'FD');
  doc.roundedRect(margin + halfW + 6, y, halfW, detailsBoxHeight, 1.2, 1.2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...FOREST);
  doc.text('CUSTOMER & SHIPPING ADDRESS', margin + 4, y + 6);
  doc.text('PAYMENT & FULFILLMENT', margin + halfW + 10, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...CHARCOAL);
  shipWrapped.forEach((line, i) => {
    doc.text(line, margin + 4, y + 11.2 + i * 4.2);
  });
  payWrapped.forEach((line, i) => {
    doc.text(line, margin + halfW + 10, y + 11.2 + i * 4.2);
  });

  y += detailsBoxHeight + 7;

  // --- PURCHASED ITEMS TABLE ---
  ensureSpace(22, false);
  drawItemsTableHeader();

  order.items.forEach((item, idx) => {
    const nameLines = doc.splitTextToSize(pdfSafeText(item.name), 94);
    const variantMeta = [
      item.sku ? `SKU: ${item.sku}` : null,
      item.selectedColor?.name ? `Colour: ${item.selectedColor.name}` : null,
      item.selectedSize ? `Size: ${item.selectedSize}` : null,
    ]
      .filter(Boolean)
      .join(' | ');
    const metaLines = variantMeta ? doc.splitTextToSize(pdfSafeText(variantMeta), 94) : [];

    const rowHeight = 5 + nameLines.length * 4.2 + metaLines.length * 3.6 + 3;
    ensureSpace(rowHeight + 2, true);

    if (idx % 2 === 1) {
      doc.setFillColor(...IVORY);
      doc.rect(margin, y - 3.2, contentWidth, rowHeight, 'F');
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...MUTED);
    doc.text(String(idx + 1).padStart(2, '0'), margin + 3, y + 1);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(...CHARCOAL);
    nameLines.forEach((line: string, lineIdx: number) => {
      doc.text(line, margin + 12, y + 1 + lineIdx * 4.2);
    });

    if (metaLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(...MUTED);
      const metaStartY = y + 1 + nameLines.length * 4.2;
      metaLines.forEach((line: string, lineIdx: number) => {
        doc.text(line, margin + 12, metaStartY + lineIdx * 3.6);
      });
    }

    const unitMinor = toMinorUnits(item.price);
    const lineMinor = unitMinor * Math.max(1, item.quantity);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...CHARCOAL);
    doc.text(String(item.quantity), margin + 114, y + 1, { align: 'right' });
    doc.text(formatPdfMoney(unitMinor), margin + 144, y + 1, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.text(formatPdfMoney(lineMinor), pageWidth - margin - 3, y + 1, { align: 'right' });

    y += rowHeight;
    doc.setDrawColor(...BEIGE);
    doc.setLineWidth(0.2);
    doc.line(margin, y - 2, pageWidth - margin, y - 2);
  });

  y += 5;

  // --- FINANCIAL SUMMARY BOX ---
  const summaryRows: { label: string; value: string; tone?: 'muted' | 'sage' | 'total' }[] = [
    { label: 'Subtotal', value: formatPdfMoney(toMinorUnits(order.subtotal)) },
  ];

  if (order.discount > 0) {
    summaryRows.push({
      label: 'Catalogue Savings',
      value: `-${formatPdfMoney(toMinorUnits(order.discount))}`,
      tone: 'sage',
    });
  }

  if (order.couponDiscount > 0) {
    summaryRows.push({
      label: `Coupon Discount${order.couponCode ? ` (${pdfSafeText(order.couponCode)})` : ''}`,
      value: `-${formatPdfMoney(toMinorUnits(order.couponDiscount))}`,
      tone: 'sage',
    });
  }

  summaryRows.push({
    label: 'Delivery Charges',
    value: order.shipping > 0 ? formatPdfMoney(toMinorUnits(order.shipping)) : 'Complimentary',
  });

  summaryRows.push({
    label: 'Applicable Taxes',
    value:
      order.tax && order.tax > 0
        ? formatPdfMoney(toMinorUnits(order.tax))
        : 'Inclusive of all taxes',
    tone: order.tax && order.tax > 0 ? undefined : 'muted',
  });

  summaryRows.push({
    label: 'Final Order Total',
    value: formatPdfMoney(toMinorUnits(order.total)),
    tone: 'total',
  });

  const summaryBoxW = 88;
  const summaryX = pageWidth - margin - summaryBoxW;
  const summaryHeight = summaryRows.length * 6.8 + 10;
  ensureSpace(summaryHeight + 16, false);

  doc.setFillColor(...IVORY);
  doc.setDrawColor(...BEIGE);
  doc.setLineWidth(0.35);
  doc.roundedRect(summaryX, y, summaryBoxW, summaryHeight, 1.5, 1.5, 'FD');

  let sy = y + 7;
  summaryRows.forEach((row) => {
    if (row.tone === 'total') {
      doc.setDrawColor(...FOREST);
      doc.setLineWidth(0.35);
      doc.line(summaryX + 4, sy - 4, summaryX + summaryBoxW - 4, sy - 4);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.8);
      doc.setTextColor(...FOREST);
    } else if (row.tone === 'sage') {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      doc.setTextColor(...SAGE);
    } else if (row.tone === 'muted') {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(...MUTED);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      doc.setTextColor(...CHARCOAL);
    }

    doc.text(row.label, summaryX + 5, sy);
    doc.text(row.value, summaryX + summaryBoxW - 5, sy, { align: 'right' });
    sy += 6.8;
  });

  // Left-side thank-you note beside summary
  doc.setFont('times', 'italic');
  doc.setFontSize(10.5);
  doc.setTextColor(...FOREST);
  doc.text('Thank you for choosing Smart Fashion Stores.', margin, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  const noteLines = doc.splitTextToSize(
    "We can't wait for you to experience your new ensemble. Keep this document for your records.",
    contentWidth - summaryBoxW - 10
  );
  doc.text(noteLines, margin, y + 14);

  // --- ADD CONSISTENT FOOTER + PAGE NUMBERS ACROSS ALL PAGES ---
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...BEIGE);
    doc.setLineWidth(0.25);
    doc.line(margin, pageHeight - 17, pageWidth - margin, pageHeight - 17);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(
      `Smart Fashion Stores  |  Order Confirmation #${pdfSafeText(order.orderId)}`,
      margin,
      pageHeight - 11.5
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 11.5, {
      align: 'right',
    });
  }

  return { doc, filename: getReceiptPdfFilename(order.orderId) };
}

/**
 * Generates and downloads a printable vector-text PDF receipt for a confirmed order.
 * Dynamically imports jsPDF on demand so main checkout views stay lightweight.
 */
export async function downloadOrderReceiptPdf(order: OrderSummary): Promise<string> {
  const { doc, filename } = await buildOrderReceiptPdfDocument(order);
  doc.save(filename);
  return filename;
}
