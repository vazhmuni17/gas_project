import React from 'react';
import { AlertTriangle, Info, CheckCircle, HelpCircle, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string | React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info' | 'success';
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning'
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  // Type-specific styles
  let headerBg = 'bg-slate-50';
  let iconColor = 'text-amber-500 bg-amber-50 border-amber-100';
  let Icon = HelpCircle;
  let confirmBtnClass = 'bg-amber-600 hover:bg-amber-700 shadow-amber-900/10 focus:ring-amber-500';

  if (type === 'danger') {
    headerBg = 'bg-red-50/50';
    iconColor = 'text-red-600 bg-red-50 border-red-100';
    Icon = AlertTriangle;
    confirmBtnClass = 'bg-[#DC2626] hover:bg-red-700 shadow-red-900/10 focus:ring-red-500';
  } else if (type === 'success') {
    headerBg = 'bg-emerald-50/50';
    iconColor = 'text-[#16A34A] bg-emerald-50 border-emerald-100';
    Icon = CheckCircle;
    confirmBtnClass = 'bg-[#16A34A] hover:bg-emerald-700 shadow-green-900/10 focus:ring-emerald-500';
  } else if (type === 'info') {
    headerBg = 'bg-blue-50/50';
    iconColor = 'text-blue-600 bg-blue-50 border-blue-100';
    Icon = Info;
    confirmBtnClass = 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/10 focus:ring-blue-500';
  }

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-55 p-4 animate-in fade-in duration-200" id="confirmation-dialog-modal">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 w-full max-w-md overflow-hidden transform transition-all scale-100">
        
        {/* Header */}
        <div className={`p-4 border-b border-slate-100 flex items-center justify-between ${headerBg}`}>
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg border flex items-center justify-center shrink-0 ${iconColor}`}>
              <Icon className="h-4 w-4" />
            </div>
            <span className="font-bold text-slate-800 text-sm tracking-tight">{title}</span>
          </div>
          <button 
            onClick={onCancel} 
            className="p-1 hover:bg-slate-200/60 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
            id="confirmation-close-btn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 text-xs text-slate-600 leading-relaxed space-y-2">
          {typeof message === 'string' ? <p className="font-semibold text-slate-600">{message}</p> : message}
        </div>

        {/* Actions Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-1.5 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer"
            id="confirmation-cancel-btn"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-3.5 py-1.5 text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 ${confirmBtnClass}`}
            id="confirmation-confirm-btn"
          >
            {confirmText}
          </button>
        </div>

      </div>
    </div>
  );
}
