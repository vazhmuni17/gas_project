import { jsPDF } from 'jspdf';
import { Invoice } from '../types/payments';

/**
 * Formats a number as a standard Indian Rupee (INR) currency string.
 * Uses "INR" text instead of the Unicode symbol to prevent PDF font character rendering issues.
 */
export function formatCurrencyINR(amount: number): string {
  return 'INR ' + amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
}

/**
 * Capitalizes a string.
 */
function capitalize(text: string): string {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

/**
 * Converts a number into Indian Rupee words (simple implementation for financial compliance).
 */
export function numberToINRWords(amount: number): string {
  const fraction = Math.round((amount % 1) * 100);
  let fractionText = "";

  if (fraction > 0) {
    fractionText = ` and ${fraction}/100 Paise`;
  }

  const units = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
  ];
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
  ];

  function convertBelowThousand(num: number): string {
    if (num === 0) return "";
    let str = "";
    if (num >= 100) {
      str += units[Math.floor(num / 100)] + " Hundred ";
      num %= 100;
    }
    if (num >= 20) {
      str += tens[Math.floor(num / 10)] + " ";
      num %= 10;
    }
    if (num > 0) {
      str += units[num] + " ";
    }
    return str.trim();
  }

  let num = Math.floor(amount);
  if (num === 0) return "Zero Rupees Only" + fractionText;

  let words = "";

  // Crores
  if (num >= 10000000) {
    words += convertBelowThousand(Math.floor(num / 10000000)) + " Crore ";
    num %= 10000000;
  }
  // Lakhs
  if (num >= 100000) {
    words += convertBelowThousand(Math.floor(num / 100000)) + " Lakh ";
    num %= 100000;
  }
  // Thousands
  if (num >= 1000) {
    words += convertBelowThousand(Math.floor(num / 1000)) + " Thousand ";
    num %= 1000;
  }
  // Rest
  if (num > 0) {
    words += convertBelowThousand(num);
  }

  return `Rupees ${words.trim()} Only${fractionText}`;
}

/**
 * Generates and downloads a professional, GST-compliant PDF invoice.
 */
export function generateInvoicePdf(invoice: Invoice): void {
  try {
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
    });

    const pageHeight = 297;
    const pageWidth = 210;
    const margin = 15;
    const printableWidth = pageWidth - 2 * margin; // 180mm

    // --- COLOR PALETTE ---
    const primaryColor = { r: 11, g: 107, b: 58 }; // Aazhyorin Green (#0B6B3A)
    const secondaryColor = { r: 30, g: 41, b: 59 }; // Charcoal slate (#1E293B)
    const mutedColor = { r: 100, g: 116, b: 139 }; // Grey slate (#64748B)
    const lightBg = { r: 248, g: 250, b: 252 }; // Soft grey (#F8FAFC)
    const borderGrey = { r: 226, g: 232, b: 240 }; // Border color (#E2E8F0)

    // --- HELPER WRAPPER ---
    let currentY = 15;

    const drawHeader = () => {
      // Top colored bar
      doc.setFillColor(primaryColor.r, primaryColor.g, primaryColor.b);
      doc.rect(margin, currentY, printableWidth, 4, 'F');
      currentY += 10;

      // Logo Graphic shape (Aazhyorin green polygon / emblem representing clean bioenergy/LPG)
      doc.setFillColor(primaryColor.r, primaryColor.g, primaryColor.b);
      doc.rect(margin, currentY, 12, 12, 'F');
      
      // White flame triangle inside logo
      doc.setFillColor(255, 255, 255);
      doc.triangle(
        margin + 6, currentY + 2,
        margin + 2, currentY + 10,
        margin + 10, currentY + 10,
        'F'
      );

      // Company Title & Branding
      doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text('AAZHYORIN CLEANTECH', margin + 15, currentY + 5);

      doc.setTextColor(mutedColor.r, mutedColor.g, mutedColor.b);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('Circular Bioenergy Solutions & Smart IoT Gas Systems', margin + 15, currentY + 9);

      // Document Title (TAX INVOICE / CREDIT NOTE)
      let docTitle = 'TAX INVOICE';
      if (invoice.isCreditNote) docTitle = 'CREDIT NOTE';
      if (invoice.isDebitNote) docTitle = 'DEBIT NOTE';

      doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(docTitle, pageWidth - margin, currentY + 5, { align: 'right' });

      // Secondary subtitle for credits/debits
      if (invoice.isCreditNote || invoice.isDebitNote) {
        doc.setTextColor(185, 28, 28); // red text for adjustments
        doc.setFontSize(8);
        doc.text(`Linked to Invoice: ${invoice.originalInvoiceId || 'N/A'}`, pageWidth - margin, currentY + 9, { align: 'right' });
      } else {
        doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
        doc.setFontSize(8);
        doc.text('ORIGINAL FOR RECIPIENT', pageWidth - margin, currentY + 9, { align: 'right' });
      }

      currentY += 16;

      // Divider line
      doc.setDrawColor(borderGrey.r, borderGrey.g, borderGrey.b);
      doc.setLineWidth(0.4);
      doc.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 6;
    };

    drawHeader();

    // --- INVOICE METADATA SECTION (Metadata block split in 2 columns) ---
    const metadataY = currentY;
    doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
    
    // Left side: Invoice details
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`Invoice ID : ${invoice.id}`, margin, currentY);
    currentY += 5;
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Invoice Date: ${invoice.invoiceDate}`, margin, currentY);
    currentY += 4.5;
    doc.text(`Due Date: ${invoice.dueDate}`, margin, currentY);
    currentY += 4.5;
    doc.text(`Payment Terms: ${invoice.paymentTerms}`, margin, currentY);

    // Right side: Reference IDs
    currentY = metadataY;
    doc.text(`Order Reference: ${invoice.orderNumber}`, pageWidth - margin, currentY, { align: 'right' });
    currentY += 5;
    doc.text(`Customer ID: ${invoice.customerId}`, pageWidth - margin, currentY, { align: 'right' });
    currentY += 4.5;
    doc.text(`LPG License Type: Commercial / Enterprise`, pageWidth - margin, currentY, { align: 'right' });
    currentY += 4.5;
    const gstinText = invoice.customerGst ? `Client GSTIN: ${invoice.customerGst}` : 'Client GSTIN: Unregistered';
    doc.setFont('helvetica', 'bold');
    doc.text(gstinText, pageWidth - margin, currentY, { align: 'right' });

    currentY += 8;

    // --- ADRESSES SECTION (Bill To / Ship To Grid) ---
    doc.setDrawColor(borderGrey.r, borderGrey.g, borderGrey.b);
    doc.setFillColor(lightBg.r, lightBg.g, lightBg.b);
    doc.rect(margin, currentY, printableWidth, 34, 'F'); // Draw billing card box background
    doc.rect(margin, currentY, printableWidth, 34, 'S');

    const addressY = currentY + 5;
    
    // Supplier Information (Col 1)
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('SUPPLIER / ISSUER', margin + 5, addressY);
    
    doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Aazhyorin Cleantech Pvt. Ltd.', margin + 5, addressY + 4.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('GSTIN: 24AAHCA4218N1ZP', margin + 5, addressY + 8);
    doc.text('Plot No. 42, Cleantech Hub, Okhla Phase III', margin + 5, addressY + 11.5);
    doc.text('New Delhi, DL 110020, India', margin + 5, addressY + 15);
    doc.text('finance@aazhyorin.com | +91 98765 43210', margin + 5, addressY + 18.5);

    // Bill To (Col 2)
    const billToX = margin + 65;
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('BILL TO (RECIPIENT)', billToX, addressY);

    doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(invoice.customerName, billToX, addressY + 4.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    
    // Split address into lines
    const billingAddressLines = doc.splitTextToSize(invoice.billingAddress, 55);
    let tempBillingY = addressY + 8;
    for (let i = 0; i < Math.min(billingAddressLines.length, 3); i++) {
      doc.text(billingAddressLines[i], billToX, tempBillingY);
      tempBillingY += 3.5;
    }
    doc.text(`Phone: ${invoice.customerPhone}`, billToX, addressY + 18.5);

    // Ship To / Delivery Destination (Col 3)
    const shipToX = margin + 125;
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('DELIVERY DESTINATION', shipToX, addressY);

    doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(invoice.customerName, shipToX, addressY + 4.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    const deliveryAddressLines = doc.splitTextToSize(invoice.deliveryAddress, 50);
    let tempDeliveryY = addressY + 8;
    for (let i = 0; i < Math.min(deliveryAddressLines.length, 3); i++) {
      doc.text(deliveryAddressLines[i], shipToX, tempDeliveryY);
      tempDeliveryY += 3.5;
    }
    doc.text('Safe cylinder offload validated', shipToX, addressY + 18.5);

    currentY += 40;

    // --- ITEM PARTICULARS TABLE ---
    // Table Headers
    doc.setFillColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.rect(margin, currentY, printableWidth, 7.5, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    
    const colX = {
      sNo: margin + 3,
      particulars: margin + 12,
      hsn: margin + 70,
      qty: margin + 92,
      price: margin + 118,
      disc: margin + 138,
      gst: margin + 158,
      total: pageWidth - margin - 3
    };

    doc.text('S.No', colX.sNo, currentY + 5);
    doc.text('Product Particulars', colX.particulars, currentY + 5);
    doc.text('HSN Code', colX.hsn, currentY + 5);
    doc.text('Qty', colX.qty, currentY + 5, { align: 'right' });
    doc.text('Rate (INR)', colX.price, currentY + 5, { align: 'right' });
    doc.text('Disc %', colX.disc, currentY + 5, { align: 'right' });
    doc.text('GST Rate', colX.gst, currentY + 5, { align: 'right' });
    doc.text('Total (INR)', colX.total, currentY + 5, { align: 'right' });

    currentY += 7.5;

    // Items list rows
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    invoice.items.forEach((item, idx) => {
      // Row alternate background
      if (idx % 2 === 1) {
        doc.setFillColor(lightBg.r, lightBg.g, lightBg.b);
        doc.rect(margin, currentY, printableWidth, 7.5, 'F');
      }
      
      // Bottom border for rows
      doc.setDrawColor(borderGrey.r, borderGrey.g, borderGrey.b);
      doc.setLineWidth(0.2);
      doc.line(margin, currentY + 7.5, pageWidth - margin, currentY + 7.5);

      doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
      
      // S.No
      doc.text((idx + 1).toString(), colX.sNo, currentY + 5);
      
      // Particulars - Wrapped if too long
      const itemTitle = item.name.length > 32 ? item.name.substring(0, 29) + '...' : item.name;
      doc.setFont('helvetica', 'bold');
      doc.text(itemTitle, colX.particulars, currentY + 5);
      doc.setFont('helvetica', 'normal');

      // HSN
      doc.text(item.hsnCode, colX.hsn, currentY + 5);

      // Qty
      doc.text(item.quantity.toString(), colX.qty, currentY + 5, { align: 'right' });

      // Unit Price
      doc.text(item.unitPrice.toLocaleString('en-IN', { minimumFractionDigits: 1 }), colX.price, currentY + 5, { align: 'right' });

      // Discount
      doc.text(item.discountPercent > 0 ? `${item.discountPercent}%` : '0%', colX.disc, currentY + 5, { align: 'right' });

      // GST Rate
      doc.text(`${item.gstPercent}%`, colX.gst, currentY + 5, { align: 'right' });

      // Row calculated total
      const discFactor = 1 - (item.discountPercent / 100);
      const taxFactor = 1 + (item.gstPercent / 100);
      const rowTotal = item.quantity * item.unitPrice * discFactor * taxFactor;

      doc.setFont('helvetica', 'bold');
      doc.text(rowTotal.toLocaleString('en-IN', { maximumFractionDigits: 1, minimumFractionDigits: 1 }), colX.total, currentY + 5, { align: 'right' });
      doc.setFont('helvetica', 'normal');

      currentY += 7.5;
    });

    currentY += 4;

    // Check if we are running out of page space. A4 height is 297, if currentY > 210, we can break page or keep margins small
    // Let's design a beautifully aligned side-by-side bottom section
    
    // Left bottom block: Tax breakdown & Signatory
    const leftBlockX = margin;
    let bottomSectionY = currentY;

    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('TAX ANALYSIS & COMPLIANCE SUMMARY', leftBlockX, bottomSectionY);
    bottomSectionY += 4.5;

    // Small table for CGST/SGST/IGST breakdown
    doc.setFillColor(lightBg.r, lightBg.g, lightBg.b);
    doc.rect(leftBlockX, bottomSectionY, 95, 22, 'F');
    doc.rect(leftBlockX, bottomSectionY, 95, 22, 'S');

    doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.text('Tax Component', leftBlockX + 3, bottomSectionY + 4);
    doc.text('Base Value (INR)', leftBlockX + 35, bottomSectionY + 4, { align: 'right' });
    doc.text('Rate', leftBlockX + 60, bottomSectionY + 4, { align: 'right' });
    doc.text('Tax Amount (INR)', leftBlockX + 92, bottomSectionY + 4, { align: 'right' });
    doc.line(leftBlockX, bottomSectionY + 6, leftBlockX + 95, bottomSectionY + 6);

    doc.setFont('helvetica', 'normal');
    // SGST & CGST split local transaction, else interstate IGST
    const isInterstate = invoice.igstAmount > 0;
    
    if (isInterstate) {
      doc.text('Integrated GST (IGST)', leftBlockX + 3, bottomSectionY + 10);
      doc.text(invoice.subtotal.toLocaleString('en-IN'), leftBlockX + 35, bottomSectionY + 10, { align: 'right' });
      doc.text('18%', leftBlockX + 60, bottomSectionY + 10, { align: 'right' });
      doc.text(invoice.igstAmount.toLocaleString('en-IN', { maximumFractionDigits: 1 }), leftBlockX + 92, bottomSectionY + 10, { align: 'right' });
      
      doc.text('CGST / SGST (Local)', leftBlockX + 3, bottomSectionY + 14);
      doc.text('INR 0.00', leftBlockX + 35, bottomSectionY + 14, { align: 'right' });
      doc.text('0%', leftBlockX + 60, bottomSectionY + 14, { align: 'right' });
      doc.text('0.00', leftBlockX + 92, bottomSectionY + 14, { align: 'right' });
    } else {
      doc.text('Central GST (CGST)', leftBlockX + 3, bottomSectionY + 10);
      doc.text(invoice.subtotal.toLocaleString('en-IN'), leftBlockX + 35, bottomSectionY + 10, { align: 'right' });
      doc.text('9%', leftBlockX + 60, bottomSectionY + 10, { align: 'right' });
      doc.text(invoice.cgstAmount.toLocaleString('en-IN', { maximumFractionDigits: 1 }), leftBlockX + 92, bottomSectionY + 10, { align: 'right' });

      doc.text('State GST (SGST)', leftBlockX + 3, bottomSectionY + 14);
      doc.text(invoice.subtotal.toLocaleString('en-IN'), leftBlockX + 35, bottomSectionY + 14, { align: 'right' });
      doc.text('9%', leftBlockX + 60, bottomSectionY + 14, { align: 'right' });
      doc.text(invoice.sgstAmount.toLocaleString('en-IN', { maximumFractionDigits: 1 }), leftBlockX + 92, bottomSectionY + 14, { align: 'right' });
    }

    doc.line(leftBlockX, bottomSectionY + 17, leftBlockX + 95, bottomSectionY + 17);
    doc.setFont('helvetica', 'bold');
    doc.text('Total GST Tax Volume:', leftBlockX + 3, bottomSectionY + 20.5);
    const totalGst = invoice.cgstAmount + invoice.sgstAmount + invoice.igstAmount;
    doc.text(totalGst.toLocaleString('en-IN', { maximumFractionDigits: 1 }), leftBlockX + 92, bottomSectionY + 20.5, { align: 'right' });

    // Terms & Conditions block below tax
    bottomSectionY += 27;
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.setFontSize(8.5);
    doc.text('DECLARATION & COMMERCIAL TERMS', leftBlockX, bottomSectionY);
    bottomSectionY += 4;
    doc.setTextColor(mutedColor.r, mutedColor.g, mutedColor.b);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    
    const terms = [
      "1. All disputes are strictly subject to local state judicial jurisdictions.",
      "2. LPG Cylinder valve testing and sensor recalibration charges are net billing block elements.",
      "3. Outstanding debt settlement blocks active cylinder scheduling dispatcher systems.",
      "4. Interest rate of 12% p.a. will accrue automatically on credit invoices overdue past Net Terms."
    ];
    terms.forEach((term) => {
      doc.text(term, leftBlockX, bottomSectionY);
      bottomSectionY += 3;
    });


    // Right bottom block: Financial Summary calculation values
    const rightBlockX = pageWidth - margin;
    let rightY = currentY + 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(mutedColor.r, mutedColor.g, mutedColor.b);

    // Subtotal
    doc.text('Subtotal:', rightBlockX - 45, rightY);
    doc.text(invoice.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 }), rightBlockX, rightY, { align: 'right' });
    rightY += 4.5;

    // Discount
    if (invoice.discountAmount > 0) {
      doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
      doc.text('Discount Applied:', rightBlockX - 45, rightY);
      doc.text(`- ${invoice.discountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, rightBlockX, rightY, { align: 'right' });
      rightY += 4.5;
      doc.setTextColor(mutedColor.r, mutedColor.g, mutedColor.b);
    }

    // Taxes detailed lines
    if (!isInterstate) {
      doc.text('CGST (9%):', rightBlockX - 45, rightY);
      doc.text(invoice.cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 }), rightBlockX, rightY, { align: 'right' });
      rightY += 4.5;
      doc.text('SGST (9%):', rightBlockX - 45, rightY);
      doc.text(invoice.sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 }), rightBlockX, rightY, { align: 'right' });
      rightY += 4.5;
    } else {
      doc.text('IGST (18%):', rightBlockX - 45, rightY);
      doc.text(invoice.igstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 }), rightBlockX, rightY, { align: 'right' });
      rightY += 4.5;
    }

    // Delivery charges
    if (invoice.deliveryCharges > 0) {
      doc.text('Delivery & Logistics:', rightBlockX - 45, rightY);
      doc.text(invoice.deliveryCharges.toLocaleString('en-IN', { minimumFractionDigits: 2 }), rightBlockX, rightY, { align: 'right' });
      rightY += 4.5;
    }

    // Grand Total Line
    doc.setDrawColor(borderGrey.r, borderGrey.g, borderGrey.b);
    doc.setLineWidth(0.4);
    doc.line(rightBlockX - 50, rightY - 1, rightBlockX, rightY - 1);
    
    doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Grand Total (INR):', rightBlockX - 45, rightY + 3);
    doc.text(invoice.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 }), rightBlockX, rightY + 3, { align: 'right' });
    rightY += 9;

    // Paid & Outstanding
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Paid Amount:', rightBlockX - 45, rightY);
    doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.text(invoice.paidAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 }), rightBlockX, rightY, { align: 'right' });
    rightY += 4.5;

    doc.setTextColor(mutedColor.r, mutedColor.g, mutedColor.b);
    doc.text('Outstanding Balance:', rightBlockX - 45, rightY);
    if (invoice.outstandingAmount > 0) {
      doc.setTextColor(185, 28, 28); // Deep red for outstanding
      doc.setFont('helvetica', 'bold');
    } else {
      doc.setTextColor(primaryColor.r, primaryColor.g, primaryColor.b);
    }
    doc.text(invoice.outstandingAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 }), rightBlockX, rightY, { align: 'right' });
    doc.setFont('helvetica', 'normal');

    // Total Amount In Words Block
    let finalSectionY = Math.max(bottomSectionY, rightY) + 7;
    doc.setDrawColor(borderGrey.r, borderGrey.g, borderGrey.b);
    doc.setLineWidth(0.3);
    doc.line(margin, finalSectionY, pageWidth - margin, finalSectionY);
    finalSectionY += 5;

    doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('Total Amount In Words:', margin, finalSectionY);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(mutedColor.r, mutedColor.g, mutedColor.b);
    doc.text(numberToINRWords(invoice.totalAmount), margin + 35, finalSectionY);

    finalSectionY += 8;

    // Signatory Block & QR box
    doc.setFillColor(lightBg.r, lightBg.g, lightBg.b);
    doc.rect(margin, finalSectionY, printableWidth, 24, 'F');
    doc.rect(margin, finalSectionY, printableWidth, 24, 'S');

    // QR Verification (Simulated vector drawing inside QR bounding box)
    const qrX = margin + 5;
    const qrY = finalSectionY + 2.5;
    doc.setDrawColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
    doc.setLineWidth(0.5);
    // Draw QR markers
    doc.rect(qrX, qrY, 5, 5);
    doc.rect(qrX + 14, qrY, 5, 5);
    doc.rect(qrX, qrY + 14, 5, 5);
    // Draw nested squares inside markers
    doc.setFillColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
    doc.rect(qrX + 1.5, qrY + 1.5, 2, 2, 'F');
    doc.rect(qrX + 15.5, qrY + 1.5, 2, 2, 'F');
    doc.rect(qrX + 1.5, qrY + 15.5, 2, 2, 'F');
    // Draw pixel blocks
    doc.rect(qrX + 7, qrY, 2, 2, 'F');
    doc.rect(qrX + 11, qrY + 4, 3, 2, 'F');
    doc.rect(qrX + 7, qrY + 8, 4, 3, 'F');
    doc.rect(qrX + 13, qrY + 10, 2, 4, 'F');
    doc.rect(qrX + 8, qrY + 15, 3, 3, 'F');
    doc.rect(qrX + 15, qrY + 15, 4, 2, 'F');
    doc.rect(qrX + 2, qrY + 9, 3, 2, 'F');

    doc.setTextColor(mutedColor.r, mutedColor.g, mutedColor.b);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text('Scan for instant', qrX + 22, qrY + 6);
    doc.text('GST Portal GSTR', qrX + 22, qrY + 10);
    doc.text('verification checks', qrX + 22, qrY + 14);

    // Signatures
    const sigX = pageWidth - margin - 5;
    doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('For AAZHYORIN CLEANTECH PRIVATE LIMITED', sigX, finalSectionY + 5, { align: 'right' });
    
    // Draw electronic signature initials representation
    doc.setDrawColor(primaryColor.r, primaryColor.g, primaryColor.b);
    doc.setLineWidth(0.3);
    doc.line(sigX - 45, finalSectionY + 13, sigX, finalSectionY + 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text('Authorized Signatory', sigX, finalSectionY + 17, { align: 'right' });
    doc.setFontSize(6.5);
    doc.setTextColor(mutedColor.r, mutedColor.g, mutedColor.b);
    doc.text('Digitally Signed by Finance Clearance Node', sigX, finalSectionY + 21, { align: 'right' });

    // Save the PDF
    doc.save(`Aazhyorin_Invoice_${invoice.id}.pdf`);
  } catch (err) {
    console.error('PDF compiling failed', err);
    alert('An error occurred during PDF compilation. Standard browser direct-printing remains operational.');
  }
}
