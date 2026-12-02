import React from 'react';
import { Invoice } from '../../types/payments';
import { generateInvoicePdf } from '../../utils/pdfGenerator';
import { 
  CheckCircle, 
  Clock, 
  X, 
  RefreshCw, 
  ShieldCheck, 
  CornerDownRight, 
  Download, 
  Printer 
} from 'lucide-react';

interface InvoiceTemplateProps {
  /** The transaction or invoice record to render */
  invoice: Invoice;
  /** Whether to show the bottom action buttons (Download PDF, Print) inside this component */
  showActions?: boolean;
  /** Optional click handler for issuing credit notes (if available in this context) */
  onIssueCreditNote?: (invoiceId: string) => void;
  /** Optional click handler for issuing debit notes (if available in this context) */
  onIssueDebitNote?: (invoiceId: string) => void;
  /** Optional CSS class name for the wrapper */
  className?: string;
  /** Custom action bar children, in case extra actions are needed */
  extraActions?: React.ReactNode;
}

export default function InvoiceTemplate({
  invoice,
  showActions = true,
  onIssueCreditNote,
  onIssueDebitNote,
  className = "",
  extraActions
}: InvoiceTemplateProps) {
  
  // Render Status Badge
  const getStatusBadge = (status: Invoice['status']) => {
    switch (status) {
      case 'Paid':
        return (
          <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
            <CheckCircle className="h-3 w-3" /> Paid
          </span>
        );
      case 'Pending':
        return (
          <span className="bg-amber-50 text-amber-600 border border-amber-200 text-[10px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
            <Clock className="h-3 w-3" /> Pending
          </span>
        );
      case 'Partially Paid':
        return (
          <span className="bg-indigo-50 text-indigo-600 border border-indigo-200 text-[10px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
            <Clock className="h-3 w-3" /> Partially Paid
          </span>
        );
      case 'Processing':
        return (
          <span className="bg-blue-50 text-blue-600 border border-blue-200 text-[10px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1 animate-pulse">
            <RefreshCw className="h-3 w-3" /> Processing
          </span>
        );
      case 'Failed':
        return (
          <span className="bg-red-50 text-red-600 border border-red-200 text-[10px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
            <X className="h-3 w-3" /> Failed
          </span>
        );
      case 'Refunded':
        return (
          <span className="bg-purple-50 text-purple-600 border border-purple-200 text-[10px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
            <RefreshCw className="h-3 w-3" /> Refunded
          </span>
        );
      default:
        return (
          <span className="bg-slate-50 text-slate-500 border border-slate-200 text-[10px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
            <X className="h-3 w-3" /> Cancelled
          </span>
        );
    }
  };

  const downloadPdf = () => {
    generateInvoicePdf(invoice);
  };

  const printInvoice = () => {
    window.print();
  };

  return (
    <div id={`invoice-template-${invoice.id}`} className={`bg-white rounded-2xl flex flex-col ${className}`}>
      
      {/* Top Banner with status information */}
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <span className="font-mono font-bold text-slate-800 text-xs">STATUS SUMMARY:</span>
          {getStatusBadge(invoice.status)}
          {invoice.isCreditNote && (
            <span className="bg-red-50 text-red-700 border border-red-200 text-[10px] px-2.5 py-1 rounded-full font-mono font-bold flex items-center gap-1">
              <CornerDownRight className="h-3.5 w-3.5" /> Credit Note
            </span>
          )}
          {invoice.isDebitNote && (
            <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] px-2.5 py-1 rounded-full font-mono font-bold flex items-center gap-1">
              <CornerDownRight className="h-3.5 w-3.5" /> Debit Note
            </span>
          )}
        </div>
        <div className="text-slate-400 text-[10px] font-mono">
          Last Updated: {invoice.invoiceDate}
        </div>
      </div>

      {/* Invoice View Area */}
      <div className="p-6 md:p-8 space-y-8 font-sans text-xs text-slate-600 leading-relaxed bg-white">
        
        {/* Company and Brand Header */}
        <div className="flex flex-col sm:flex-row justify-between gap-6 border-b border-slate-100 pb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="bg-emerald-600 text-white p-1.5 rounded-lg flex items-center justify-center">
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                </svg>
              </div>
              <span className="font-bold text-slate-800 text-base tracking-tight">Aazhyorin Cleantech</span>
            </div>
            <p className="font-semibold text-slate-800">Aazhyorin Cleantech Pvt. Ltd.</p>
            <p>GSTIN: <span className="font-mono font-bold text-slate-800">24AAHCA4218N1ZP</span></p>
            <p>Plot No. 42, Cleantech Hub, Okhla Phase III, New Delhi, India</p>
            <p>Phone: +91 98765 43210 | Email: finance@aazhyorin.com</p>
          </div>
          
          <div className="text-left sm:text-right flex flex-col sm:items-end">
            <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase bg-emerald-50 px-2.5 py-1 rounded-md self-start sm:self-auto">
              {invoice.isCreditNote ? 'Credit Note' : invoice.isDebitNote ? 'Debit Note' : 'Tax Invoice'}
            </span>
            <h2 className="text-xl font-black text-slate-800 mt-2 font-mono">{invoice.id}</h2>
            
            <div className="mt-2 space-y-1 font-mono text-slate-500">
              <p>Invoice Date: <span className="font-bold text-slate-700">{invoice.invoiceDate}</span></p>
              <p>Due Date: <span className="font-bold text-slate-700">{invoice.dueDate}</span></p>
              <p>Order Ref: <span className="text-slate-700">{invoice.orderNumber}</span></p>
              <p>Terms: <span className="font-sans font-semibold text-slate-700">{invoice.paymentTerms}</span></p>
            </div>
          </div>
        </div>

        {/* Billing & Shipping split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
          <div>
            <h4 className="font-bold text-slate-800 uppercase tracking-wider mb-2 text-[10px] text-emerald-600">Client / Billing Details</h4>
            <p className="font-bold text-slate-800 text-sm mb-1">{invoice.customerName}</p>
            <p className="font-mono">Customer ID: <span className="font-semibold">{invoice.customerId}</span></p>
            {invoice.customerGst && (
              <p>GSTIN: <span className="font-mono font-bold text-slate-700">{invoice.customerGst}</span></p>
            )}
            <p className="mt-1.5 text-slate-500">{invoice.billingAddress}</p>
            <p className="mt-1 text-slate-500">Contact: {invoice.customerPhone} | {invoice.customerEmail}</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 uppercase tracking-wider mb-2 text-[10px] text-emerald-600">Delivery Location</h4>
            <p className="font-bold text-slate-700 mb-1">{invoice.customerName}</p>
            <p className="mt-1 text-slate-500">{invoice.deliveryAddress}</p>
            <div className="mt-3 text-[10px] text-slate-400 flex items-center gap-1.5 bg-white p-2 rounded-lg border border-slate-100 self-start">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Safe cylinder offload & installation validated</span>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                  <th className="p-3 w-8 text-center">S.No</th>
                  <th className="p-3">Product Particulars</th>
                  <th className="p-3">HSN Code</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Unit Price</th>
                  <th className="p-3 text-right">Discount</th>
                  <th className="p-3 text-right">GST Rate</th>
                  <th className="p-3 text-right">Item Tax</th>
                  <th className="p-3 text-right">Total (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {invoice.items.map((item, idx) => {
                  const discMultiplier = 1 - (item.discountPercent / 100);
                  const discAmt = item.unitPrice * (item.discountPercent / 100);
                  const netPrice = item.unitPrice - discAmt;
                  const taxAmt = netPrice * (item.gstPercent / 100) * item.quantity;
                  const itemTotal = (netPrice * item.quantity) + taxAmt;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/40">
                      <td className="p-3 text-center font-mono text-slate-400">{idx + 1}</td>
                      <td className="p-3">
                        <p className="font-semibold text-slate-800">{item.name}</p>
                        <span className="text-[10px] text-slate-400 font-mono">Item ID: {item.id}</span>
                      </td>
                      <td className="p-3 font-mono text-slate-500">{item.hsnCode}</td>
                      <td className="p-3 text-center font-mono font-bold text-slate-800">{item.quantity}</td>
                      <td className="p-3 text-right font-mono">₹{item.unitPrice.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right font-mono text-emerald-600">
                        {item.discountPercent > 0 ? `${item.discountPercent}%` : '-'}
                      </td>
                      <td className="p-3 text-right font-mono text-slate-500">{item.gstPercent}%</td>
                      <td className="p-3 text-right font-mono text-slate-500">₹{taxAmt.toLocaleString('en-IN', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-800">₹{itemTotal.toLocaleString('en-IN', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Calculations Summary block */}
        <div className="flex flex-col md:flex-row justify-between gap-8 pt-4 border-t border-slate-100">
          
          <div className="max-w-md space-y-4 flex-1">
            <div>
              <h5 className="font-bold text-slate-800 uppercase text-[9px] tracking-wider mb-1 text-slate-500">Tax Analysis (HSN Summary)</h5>
              <p className="text-[10px] text-slate-400">
                LPG systems are subject to local CGST and SGST splits, while interstate dispatch is processed via integrated IGST rules.
              </p>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2 font-mono text-[10px] text-slate-600">
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="font-bold">GST Component Breakdown</span>
                <span className="font-bold">Tax Charge</span>
              </div>
              
              {invoice.igstAmount > 0 ? (
                <div className="flex justify-between">
                  <span>Integrated GST (IGST @ 18%):</span>
                  <span className="font-bold text-slate-700">₹{invoice.igstAmount.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span>Central GST (CGST @ 9%):</span>
                    <span className="font-bold text-slate-700">₹{invoice.cgstAmount.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>State GST (SGST @ 9%):</span>
                    <span className="font-bold text-slate-700">₹{invoice.sgstAmount.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}</span>
                  </div>
                </>
              )}
              
              <div className="flex justify-between border-t border-slate-200/60 pt-1.5 text-emerald-700 font-bold">
                <span>Total Tax Vol:</span>
                <span>₹{(invoice.cgstAmount + invoice.sgstAmount + invoice.igstAmount).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          <div className="w-full md:w-80 space-y-2 font-mono text-slate-500 text-right">
            <div className="flex justify-between text-xs pb-1 border-b border-slate-100">
              <span>Subtotal:</span>
              <span className="text-slate-800">₹{invoice.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            {invoice.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount Applied:</span>
                <span>-₹{invoice.discountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>GST Total:</span>
              <span className="text-slate-800">₹{(invoice.cgstAmount + invoice.sgstAmount + invoice.igstAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            {invoice.deliveryCharges > 0 && (
              <div className="flex justify-between">
                <span>Logistics & Delivery:</span>
                <span className="text-slate-800">₹{invoice.deliveryCharges.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            )}
            
            <div className="border-t border-slate-200 my-2 pt-2 flex justify-between font-bold text-slate-800 text-sm">
              <span>Grand Total:</span>
              <span className="text-slate-900">₹{invoice.totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}</span>
            </div>
            
            <div className="flex justify-between text-[11px] text-emerald-600 border-t border-slate-100 pt-1.5">
              <span>Paid Amount:</span>
              <span className="font-bold">₹{invoice.paidAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            
            <div className="flex justify-between text-red-600 font-bold border-t border-dashed border-slate-200 pt-1.5 text-xs">
              <span>Outstanding Dues:</span>
              <span>₹{invoice.outstandingAmount.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        {/* Footer block: Terms, QR code, and Signatures */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100 items-end">
          <div>
            <p className="font-bold text-slate-800 text-[10px] mb-1.5 uppercase tracking-wider text-slate-500">Declaration & Terms</p>
            <ol className="list-decimal pl-3.5 space-y-1 text-[9px] text-slate-400 font-sans">
              <li>Disputes are subject to standard local state judicial jurisdictions only.</li>
              <li>Gas cylinder pressure testing and valve verification is required prior to signing.</li>
              <li>Outstanding finance dues block active IoT dispatch and cylinder scheduling.</li>
              <li>A penalty rate of 12% p.a. will apply on invoices overdue past Net payment limits.</li>
            </ol>
          </div>
          
          <div className="flex flex-col items-center justify-center text-center py-2 bg-slate-50/50 rounded-2xl border border-slate-100">
            {/* Custom styled SVG QR Code representing a real GSTR-1 QR code */}
            <div className="bg-white p-2 border border-slate-200 rounded-xl shadow-sm hover:scale-105 transition-transform duration-200">
              <svg className="h-16 w-16 text-slate-800" viewBox="0 0 24 24" fill="currentColor">
                {/* Outer corners */}
                <rect x="2" y="2" width="6" height="6"/>
                <rect x="3" y="3" width="4" height="4" fill="white"/>
                <rect x="4" y="4" width="2" height="2"/>
                
                <rect x="16" y="2" width="6" height="6"/>
                <rect x="17" y="3" width="4" height="4" fill="white"/>
                <rect x="18" y="4" width="2" height="2"/>
                
                <rect x="2" y="16" width="6" height="6"/>
                <rect x="3" y="17" width="4" height="4" fill="white"/>
                <rect x="4" y="18" width="2" height="2"/>
                
                {/* Micro pixels */}
                <rect x="10" y="2" width="2" height="2"/>
                <rect x="10" y="6" width="4" height="2"/>
                <rect x="14" y="10" width="2" height="4"/>
                <rect x="18" y="14" width="4" height="2"/>
                <rect x="10" y="16" width="2" height="6"/>
                <rect x="16" y="18" width="6" height="2"/>
                <rect x="2" y="10" width="4" height="2"/>
              </svg>
            </div>
            <span className="text-[9px] text-slate-400 mt-1.5 font-mono">Scan for GSTR Clearance Check</span>
          </div>

          <div className="text-right flex flex-col items-end">
            <div className="h-10 w-36 border-b border-slate-300 text-emerald-700/80 font-mono text-[9px] flex items-center justify-center italic bg-slate-50/30 rounded-t-lg">
              Authorized Signature Init
            </div>
            <p className="font-bold text-slate-800 mt-1">Authorized Signatory</p>
            <p className="text-[9px] text-slate-400 font-mono">Aazhyorin Cleantech Finance Node</p>
          </div>
        </div>

      </div>

      {/* Reusable Action Area */}
      {showActions && (
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3 justify-between rounded-b-2xl">
          <div className="flex gap-2">
            {onIssueCreditNote && (
              <button
                id={`issue-credit-note-btn-${invoice.id}`}
                onClick={() => onIssueCreditNote(invoice.id)}
                className="px-3 py-1.5 border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <span>Issue Credit Note</span>
              </button>
            )}
            {onIssueDebitNote && (
              <button
                id={`issue-debit-note-btn-${invoice.id}`}
                onClick={() => onIssueDebitNote(invoice.id)}
                className="px-3 py-1.5 border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <span>Issue Debit Note</span>
              </button>
            )}
            {extraActions}
          </div>
          
          <div className="flex gap-2 justify-end">
            <button
              id={`print-invoice-btn-${invoice.id}`}
              onClick={printInvoice}
              className="px-4 py-2 border border-slate-200 hover:border-slate-300 bg-white text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="h-4 w-4 text-slate-500" />
              <span>Print Layout</span>
            </button>
            
            <button
              id={`download-pdf-btn-${invoice.id}`}
              onClick={downloadPdf}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
