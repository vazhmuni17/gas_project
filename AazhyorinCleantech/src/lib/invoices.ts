import { getBookings, type Booking, updateBooking, generateEstimatedDelivery } from "./gas-connection";

export interface CompanyInfo {
  logo: string;
  name: string;
  gstNumber: string;
  address: string;
  phone: string;
  email: string;
}

export interface CustomerInfo {
  customerId: string;
  name: string;
  billingAddress: string;
  deliveryAddress: string;
  gstNumber?: string;
  contactNumber: string;
}

export interface InvoiceItem {
  productName: string;
  quantity: number;
  unitPrice: number; // base taxable amount (before tax)
  discount: number; // base discount amount
  gstRate: number; // percentage e.g. 18
  cgstRate: number; // percentage e.g. 9
  sgstRate: number; // percentage e.g. 9
  cgstAmount: number;
  sgstAmount: number;
  total: number; // item total inclusive of GST
}

export interface Invoice {
  invoiceNumber: string;
  orderNumber: string; // Booking ID or Connection ID
  invoiceDate: string;
  dueDate: string;
  paymentTerms: string;
  companyInfo: CompanyInfo;
  customerInfo: CustomerInfo;
  items: InvoiceItem[];
  subtotal: number; // total taxable amount
  discountTotal: number;
  cgstTotal: number;
  sgstTotal: number;
  gstTotal: number;
  deliveryCharges: number;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  paymentStatus: "Paid" | "Pending" | "Partially Paid" | "Refunded" | "Overdue";
  refundStatus?: "None" | "Processing" | "Completed" | "Failed";
}

export interface Transaction {
  transactionId: string;
  invoiceNumber: string;
  orderNumber: string;
  amount: number;
  paymentMethod: string;
  transactionDate: string;
  status: "Success" | "Failed" | "Pending";
  referenceNumber: string;
}

export interface Refund {
  refundId: string;
  invoiceNumber: string;
  originalTransactionId: string;
  amount: number;
  refundDate: string;
  status: "Processing" | "Completed" | "Failed";
  reason: string;
}

const INVOICES_KEY = "aazhyorin_invoices";
const TRANSACTIONS_KEY = "aazhyorin_transactions";
const REFUNDS_KEY = "aazhyorin_refunds";

const DEFAULT_COMPANY_INFO: CompanyInfo = {
  logo: "/images/logo.png",
  name: "Aazhyorin Cleantech Private Limited",
  gstNumber: "33AAKCA1234F1Z5", // Tamil Nadu GST state code (33)
  address: "No. 123, Green Avenue, Coimbatore, Tamil Nadu - 641004",
  phone: "+91 98765 43210",
  email: "billing@aazhyorin.com",
};

// Back-calculates taxable values from standard retail prices
export function createInvoiceItem(
  productName: string,
  quantity: number,
  retailPrice: number, // retail price inclusive of GST
  discount = 0
): InvoiceItem {
  const itemTotalWithDiscount = Math.max(0, (retailPrice - discount) * quantity);
  const gstRate = 18;
  const cgstRate = 9;
  const sgstRate = 9;

  // Back-calculate base price: Base * 1.18 = Retail
  // Base = Retail / 1.18
  const basePricePerUnit = retailPrice / (1 + gstRate / 100);
  const discountPerUnit = discount / (1 + gstRate / 100);
  
  const unitPrice = parseFloat(basePricePerUnit.toFixed(2));
  const baseDiscount = parseFloat((discountPerUnit * quantity).toFixed(2));
  
  const taxableAmount = parseFloat(((unitPrice - discountPerUnit) * quantity).toFixed(2));
  
  const cgstAmount = parseFloat((taxableAmount * (cgstRate / 100)).toFixed(2));
  const sgstAmount = parseFloat((taxableAmount * (sgstRate / 100)).toFixed(2));
  
  // Clean rounding adjustments
  const total = parseFloat((taxableAmount + cgstAmount + sgstAmount).toFixed(2));

  return {
    productName,
    quantity,
    unitPrice,
    discount: baseDiscount,
    gstRate,
    cgstRate,
    sgstRate,
    cgstAmount,
    sgstAmount,
    total,
  };
}

function calculateInvoiceTotals(invoice: Omit<Invoice, "subtotal" | "discountTotal" | "cgstTotal" | "sgstTotal" | "gstTotal" | "totalAmount" | "outstandingAmount">): Invoice {
  let subtotal = 0;
  let discountTotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;

  invoice.items.forEach((item) => {
    const itemTaxable = (item.unitPrice * item.quantity) - item.discount;
    subtotal += itemTaxable;
    discountTotal += item.discount;
    cgstTotal += item.cgstAmount;
    sgstTotal += item.sgstAmount;
  });

  subtotal = parseFloat(subtotal.toFixed(2));
  discountTotal = parseFloat(discountTotal.toFixed(2));
  cgstTotal = parseFloat(cgstTotal.toFixed(2));
  sgstTotal = parseFloat(sgstTotal.toFixed(2));
  const gstTotal = parseFloat((cgstTotal + sgstTotal).toFixed(2));
  
  const totalAmount = parseFloat((subtotal + gstTotal + invoice.deliveryCharges).toFixed(2));
  const outstandingAmount = parseFloat((totalAmount - invoice.paidAmount).toFixed(2));

  return {
    ...invoice,
    subtotal,
    discountTotal,
    cgstTotal,
    sgstTotal,
    gstTotal,
    totalAmount,
    outstandingAmount: outstandingAmount < 0.05 ? 0 : outstandingAmount,
  } as Invoice;
}

export function getInvoices(): Invoice[] {
  if (typeof window === "undefined") return [];
  
  // Load existing
  let stored = localStorage.getItem(INVOICES_KEY);
  let invoices: Invoice[] = stored ? JSON.parse(stored) : [];

  // Get active session user
  const userStr = localStorage.getItem("aazhyorin_auth_user");
  const user = userStr ? JSON.parse(userStr) : null;

  if (!user) return [];

  // Seed default data if empty
  if (invoices.length === 0) {
    invoices = seedDefaultInvoices(user.customerId, user.name, user.mobile);
    localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
  }

  // Sync with active bookings in the system
  const bookings = getBookings();
  const userBookings = bookings.filter((b) => b.customerId === user.customerId);
  
  let updated = false;
  
  userBookings.forEach((booking) => {
    // Check if invoice already exists for this booking ID
    const exists = invoices.some((inv) => inv.orderNumber === booking.bookingId);
    if (!exists) {
      const newInv = generateInvoiceFromBooking(booking, user);
      invoices.unshift(newInv);
      updated = true;
    } else {
      // Sync payment statuses if booking is cancelled/refunded
      const invIndex = invoices.findIndex((inv) => inv.orderNumber === booking.bookingId);
      if (invIndex !== -1) {
        const inv = invoices[invIndex];
        let paymentStatus: Invoice["paymentStatus"] = inv.paymentStatus;
        let refundStatus = inv.refundStatus;

        const isPaidMatch = String(booking.paymentStatus).toUpperCase() === "PAID" || String(booking.paymentStatus).toUpperCase() === "COMPLETED";
        const isRefundMatch = String(booking.paymentStatus).toUpperCase() === "REFUNDED";

        if (isPaidMatch && inv.paymentStatus === "Pending") {
          paymentStatus = "Paid";
          inv.paidAmount = inv.totalAmount;
          inv.outstandingAmount = 0;
          updated = true;
        } else if (isRefundMatch && inv.paymentStatus !== "Refunded") {
          paymentStatus = "Refunded";
          refundStatus = "Completed";
          inv.outstandingAmount = 0;
          updated = true;
          
          // Generate a mock refund record if not exists
          triggerMockRefund(inv.invoiceNumber, inv.totalAmount);
        }

        if (paymentStatus !== inv.paymentStatus || refundStatus !== inv.refundStatus) {
          invoices[invIndex] = { ...inv, paymentStatus, refundStatus };
          updated = true;
        }
      }
    }
  });

  if (updated) {
    localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
  }

  return invoices;
}

export function getTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(TRANSACTIONS_KEY);
  return stored ? JSON.parse(stored) : seedDefaultTransactions();
}

export function getRefunds(): Refund[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(REFUNDS_KEY);
  return stored ? JSON.parse(stored) : seedDefaultRefunds();
}

export function getOutstandingBalance(): number {
  const invoices = getInvoices();
  const balance = invoices.reduce((acc, inv) => {
    if (inv.paymentStatus === "Pending" || inv.paymentStatus === "Overdue" || inv.paymentStatus === "Partially Paid") {
      return acc + inv.outstandingAmount;
    }
    return acc;
  }, 0);
  return parseFloat(balance.toFixed(2));
}

export function payInvoice(
  invoiceNumber: string,
  paymentMethod: string,
  amountPaid?: number
): { success: boolean; error?: string; transaction?: Transaction } {
  if (typeof window === "undefined") return { success: false, error: "Window not active" };
  
  const invoices = getInvoices();
  const idx = invoices.findIndex((inv) => inv.invoiceNumber === invoiceNumber);
  
  if (idx === -1) {
    return { success: false, error: "Invoice not found" };
  }

  const invoice = invoices[idx];
  const payAmt = amountPaid !== undefined ? amountPaid : invoice.outstandingAmount;
  
  if (payAmt <= 0) {
    return { success: false, error: "Amount must be greater than zero" };
  }

  // Update invoice paid & outstanding amounts
  invoice.paidAmount = parseFloat((invoice.paidAmount + payAmt).toFixed(2));
  invoice.outstandingAmount = parseFloat((invoice.totalAmount - invoice.paidAmount).toFixed(2));

  if (invoice.outstandingAmount <= 0) {
    invoice.paymentStatus = "Paid";
  } else {
    invoice.paymentStatus = "Partially Paid";
  }

  invoices[idx] = invoice;
  localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));

  // Sync back to bookings
  const bookingPaymentStatus = invoice.paymentStatus === "Paid" ? "Paid" : "Pending";
  updateBooking(invoice.orderNumber, { paymentStatus: bookingPaymentStatus });

  // Sync with backend API to persist PAID status
  try {
    const rawTarget = invoice.orderNumber.replace(/^BK-/, '');
    const apiUrl = (id: string) => `http://localhost:8082/api/v1/cylinder-bookings/${id}/pay?paymentStatus=PAID&paymentMode=${encodeURIComponent(paymentMethod)}`;
    fetch(apiUrl(invoice.orderNumber), { method: 'PATCH' })
      .catch(() => {
        if (rawTarget && rawTarget !== invoice.orderNumber) {
          fetch(apiUrl(rawTarget), { method: 'PATCH' }).catch(() => {});
        }
      });
  } catch (err) {
    console.error("Failed to sync payment with backend:", err);
  }

  // Generate transaction log
  const txId = `TX-${Math.floor(100000 + Math.random() * 900000)}`;
  const transaction: Transaction = {
    transactionId: txId,
    invoiceNumber: invoice.invoiceNumber,
    orderNumber: invoice.orderNumber,
    amount: payAmt,
    paymentMethod,
    transactionDate: new Date().toISOString(),
    status: "Success",
    referenceNumber: `${paymentMethod.toUpperCase()}${Math.floor(100000000 + Math.random() * 900000000)}`,
  };

  const transactions = getTransactions();
  transactions.unshift(transaction);
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));

  return { success: true, transaction };
}

export function payOutstandingBalance(paymentMethod: string): { success: boolean; transactions: Transaction[] } {
  const invoices = getInvoices();
  const unpaid = invoices.filter(
    (inv) => inv.paymentStatus === "Pending" || inv.paymentStatus === "Overdue" || inv.paymentStatus === "Partially Paid"
  );
  
  const transactions: Transaction[] = [];

  unpaid.forEach((invoice) => {
    const res = payInvoice(invoice.invoiceNumber, paymentMethod);
    if (res.success && res.transaction) {
      transactions.push(res.transaction);
    }
  });

  return { success: true, transactions };
}

function triggerMockRefund(invoiceNumber: string, amount: number) {
  const refunds = getRefunds();
  const exists = refunds.some((r) => r.invoiceNumber === invoiceNumber);
  if (exists) return;

  const refundId = `RF-${Math.floor(100000 + Math.random() * 900000)}`;
  const newRefund: Refund = {
    refundId,
    invoiceNumber,
    originalTransactionId: `TX-${Math.floor(100000 + Math.random() * 900000)}`,
    amount,
    refundDate: new Date().toISOString(),
    status: "Completed",
    reason: "Order cancellation by customer",
  };

  refunds.unshift(newRefund);
  localStorage.setItem(REFUNDS_KEY, JSON.stringify(refunds));
}

// ------------------------------------------------------------------
// Mock Seeding Logic
// ------------------------------------------------------------------

function generateInvoiceFromBooking(booking: Booking, user: any): Invoice {
  let retailPrice = 1499;
  let productName = "EcoFuel Standard Cylinder Refill (14.2 KG)";
  
  if (booking.cylinderType.toLowerCase().includes("5")) {
    retailPrice = 599;
    productName = "EcoFuel Light Cylinder Refill (5 KG)";
  } else if (booking.cylinderType.toLowerCase().includes("19")) {
    retailPrice = 1899;
    productName = "EcoFuel Commercial Cylinder Refill (19 KG)";
  }

  const quantity = booking.quantity || 1;
  const item = createInvoiceItem(productName, quantity, retailPrice, 0);

  const deliveryCharges = retailPrice >= 1499 ? 0 : 50; // free delivery for larger orders
  const paidAmount = booking.paymentStatus === "Paid" ? retailPrice * quantity + deliveryCharges : 0;
  
  const rawInvoice: Omit<Invoice, "subtotal" | "discountTotal" | "cgstTotal" | "sgstTotal" | "gstTotal" | "totalAmount" | "outstandingAmount"> = {
    invoiceNumber: `INV-${booking.bookingId.replace("BK-", "")}`,
    orderNumber: booking.bookingId,
    invoiceDate: booking.createdAt.split("T")[0],
    dueDate: generateEstimatedDelivery(booking.createdAt),
    paymentTerms: "Due on Receipt",
    companyInfo: DEFAULT_COMPANY_INFO,
    customerInfo: {
      customerId: booking.customerId,
      name: user.name,
      billingAddress: user.billingAddress || booking.deliveryAddress,
      deliveryAddress: booking.deliveryAddress,
      contactNumber: user.mobile,
    },
    items: [item],
    deliveryCharges,
    paidAmount,
    paymentStatus: booking.paymentStatus === "Paid" ? "Paid" : (booking.paymentStatus === "Refunded" ? "Refunded" : "Pending"),
    refundStatus: booking.paymentStatus === "Refunded" ? "Completed" : "None",
  };

  return calculateInvoiceTotals(rawInvoice);
}

function seedDefaultInvoices(customerId: string, customerName: string, customerMobile: string): Invoice[] {
  return [];
}

function seedDefaultTransactions(): Transaction[] {
  return [];
}

function seedDefaultRefunds(): Refund[] {
  return [];
}
