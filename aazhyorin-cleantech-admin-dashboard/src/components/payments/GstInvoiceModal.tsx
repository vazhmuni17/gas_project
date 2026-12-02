import React from 'react';
import { Invoice } from '../../types/payments';
import { X } from 'lucide-react';
import InvoiceTemplate from './InvoiceTemplate';

interface GstInvoiceModalProps {
  invoice: Invoice;
  isOpen: boolean;
  onClose: () => void;
  onIssueCreditNote?: (invoiceId: string) => void;
  onIssueDebitNote?: (invoiceId: string) => void;
}

export default function GstInvoiceModal({ 
  invoice, 
  isOpen, 
  onClose,
  onIssueCreditNote,
  onIssueDebitNote
}: GstInvoiceModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm md:text-base">GST Tax Invoice Viewer</h3>
          <button 
            id="close-invoice-btn"
            onClick={onClose} 
            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Invoice Printable Viewport */}
        <div className="flex-1 overflow-y-auto">
          <InvoiceTemplate
            invoice={invoice}
            showActions={true}
            onIssueCreditNote={onIssueCreditNote}
            onIssueDebitNote={onIssueDebitNote}
            className="rounded-none border-0"
          />
        </div>

      </div>
    </div>
  );
}
