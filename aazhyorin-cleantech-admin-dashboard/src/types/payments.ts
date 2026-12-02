export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number; // e.g. 10 for 10%
  gstPercent: number; // e.g. 5, 12, 18
  hsnCode: string;
}

export interface Invoice {
  id: string; // e.g. INV-2026-0001
  orderNumber: string; // e.g. ORD-98122
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerGst?: string;
  billingAddress: string;
  deliveryAddress: string;
  invoiceDate: string;
  dueDate: string;
  paymentTerms: 'Due on Receipt' | 'Net 15' | 'Net 30' | 'Net 45';
  items: InvoiceItem[];
  subtotal: number;
  discountAmount: number;
  cgstAmount: number; // CGST = GST/2
  sgstAmount: number; // SGST = GST/2
  igstAmount: number; // IGST = GST if interstate
  deliveryCharges: number;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  status: 'Pending' | 'Paid' | 'Partially Paid' | 'Processing' | 'Failed' | 'Refunded' | 'Cancelled';
  notes?: string;
  isCreditNote?: boolean;
  isDebitNote?: boolean;
  originalInvoiceId?: string; // For credit/debit notes
  
  invoiceType?: 
    | 'New Connection Invoice' 
    | 'Refill Invoice' 
    | 'Commercial Supply Invoice' 
    | 'Plastic Collection Invoice' 
    | 'Service Invoice' 
    | 'Delivery Invoice' 
    | 'Manual Invoice' 
    | 'Credit Invoice' 
    | 'Debit Invoice';

  timeline?: {
    user: string;
    date: string;
    time: string;
    action: string;
    remarks?: string;
  }[];
}

export interface SecurityDeposit {
  id: string;
  customerId: string;
  customerName: string;
  depositType: 'Cylinder' | 'Regulator' | 'New Connection' | 'Refundable';
  amountPaid: number;
  amountUtilized: number;
  balance: number;
  status: 'Paid' | 'Utilized' | 'Refunded';
  paidDate: string;
  refundDate?: string;
}

export interface RefundRequest {
  id: string;
  invoiceId: string;
  customerName: string;
  amount: number;
  reason: 'Defective Cylinder Valve' | 'Double Charged' | 'Service Delayed' | 'Order Cancelled' | 'Incorrect Item Shipped';
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
  processedAt?: string;
  reasonDetail?: string;
  transactionId?: string;
}

export interface CreditProfile {
  customerId: string;
  customerName: string;
  creditLimit: number;
  outstandingBalance: number;
  creditUsage: number; // percent or raw amount
  status: 'Approved' | 'Under Review' | 'Suspended' | 'None';
  history: {
    id: string;
    date: string;
    amount: number;
    type: 'Charges' | 'Payments' | 'Limit Changed';
    description: string;
  }[];
}

export interface RecurringSubscription {
  id: string;
  customerId: string;
  customerName: string;
  planName: 'Monthly Starter LPG' | 'Quarterly Premium Care' | 'Annual Commercial Circle';
  billingInterval: 'Monthly' | 'Quarterly' | 'Annual';
  amount: number;
  status: 'Active' | 'Paused' | 'Expired';
  nextBillingDate: string;
  autoRenewal: boolean;
  autoBilling: boolean;
}

export interface FinanceRolePermission {
  role: 'Super Admin' | 'Finance Admin' | 'Branch Manager' | 'Accountant' | 'Customer Support';
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canApprove: boolean;
  canExport: boolean;
  canPrint: boolean;
}

export interface NotificationLog {
  id: string;
  type: 'Email' | 'SMS' | 'WhatsApp' | 'Push Notification';
  event: 'Payment Success' | 'Payment Failure' | 'Payment Reminder' | 'Due Date Reminder' | 'Invoice Generated' | 'Invoice Paid' | 'Refund Processed';
  recipient: string;
  message: string;
  timestamp: string;
  status: 'Delivered' | 'Failed';
}
