import React, { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { adminApi } from '../utils/api';
import { Invoice, RefundRequest, CreditProfile, RecurringSubscription, FinanceRolePermission, NotificationLog, SecurityDeposit } from '../types/payments';
import GstInvoiceModal from './payments/GstInvoiceModal';
import InvoiceBuilderModal from './payments/InvoiceBuilderModal';

// Lucide icons
import { 
  IndianRupee, 
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw, 
  Printer, 
  Search, 
  Filter, 
  FileText, 
  Download, 
  ChevronDown, 
  FileSpreadsheet,
  Plus,
  Trash2,
  CreditCard,
  Lock,
  Coins,
  Sparkles,
  Shield,
  Activity,
  Send,
  Bell,
  Settings,
  HelpCircle,
  TrendingUp,
  PlusCircle,
  Eye,
  Repeat,
  FileCheck,
  AlertTriangle,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  DollarSign
} from 'lucide-react';

export default function PaymentsView() {
  // Theme state
  const isDarkMode = false;

  // Core Entity States
  const [invoices, setInvoices] = useState<any[]>([]);
  const [refunds, setRefunds] = useState<any[]>([]);
  const [creditProfiles, setCreditProfiles] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [rolePermissions, setRolePermissions] = useState<any[]>([]);
  const [notificationLogs, setNotificationLogs] = useState<any[]>([]);
  const [securityDeposits, setSecurityDeposits] = useState<any[]>([]);

  useEffect(() => {
    adminApi.getInvoices().then(setInvoices).catch(() => {});
    adminApi.getRefunds().then(setRefunds).catch(() => {});
    adminApi.getCreditProfiles().then(setCreditProfiles).catch(() => {});
    adminApi.getSubscriptions().then(setSubscriptions).catch(() => {});
    adminApi.getSecurityDeposits().then(setSecurityDeposits).catch(() => {});
  }, []);

  const [currentAdmin, setCurrentAdmin] = useState<any>({ name: 'Admin' });
  useEffect(() => {
    adminApi.getCurrentUser().then(setCurrentAdmin).catch(() => {});
  }, []);

  const logAction = async (module: string, action: string, details: string) => {
    await adminApi.createAuditLog({ module, action, details, performedBy: currentAdmin.name, timestamp: new Date().toISOString() }).catch(() => {});
  };

  // Navigation states
  const [adminTab, setAdminTab] = useState<'dashboard' | 'invoices' | 'payments' | 'refunds' | 'credit' | 'deposits' | 'outstanding' | 'logs' | 'rbac'>('dashboard');
  const [activeSimulatingRole, setActiveSimulatingRole] = useState<FinanceRolePermission['role']>('Super Admin');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  
  // Modals state
  const [showBuilderModal, setShowBuilderModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoiceForGst, setSelectedInvoiceForGst] = useState<Invoice | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Search & Multi-Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Pagination & Sorting States
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<string>('invoiceDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const itemsPerPage = 8;

  // New Payment Form input states
  const [payCustId, setPayCustId] = useState('');
  const [payInvoiceId, setPayInvoiceId] = useState('');
  const [payCategory, setPayCategory] = useState('Refill Payment');
  const [payAmount, setPayAmount] = useState<number>(3000);
  const [payTax, setPayTax] = useState<number>(540);
  const [payDiscount, setPayDiscount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<'Cash' | 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Bank Transfer' | 'Cheque' | 'Wallet'>('UPI');
  const [payTxnId, setPayTxnId] = useState('');
  const [payNotes, setPayNotes] = useState('');

  // New Refund form inputs
  const [refInvoiceId, setRefInvoiceId] = useState('');
  const [refAmount, setRefAmount] = useState<number>(1000);
  const [refReason, setRefReason] = useState<RefundRequest['reason']>('Defective Cylinder Valve');
  const [refDetails, setRefDetails] = useState('');

  const saveInvoices = (_data: any[]) => {
    // backend persistence should be handled by adminApi where available
  };
  const saveRefunds = (_data: any[]) => {
    // backend persistence should be handled by adminApi where available
  };
  const saveCreditProfiles = (_data: any[]) => {
    // backend persistence should be handled by adminApi where available
  };
  const saveNotificationLogs = (_data: any[]) => {
    // backend persistence should be handled by adminApi where available
  };
  const saveSecurityDeposits = (_data: any[]) => {
    // backend persistence should be handled by adminApi where available
  };

  // Credit configuration state
  const [editCreditCustId, setEditCreditCustId] = useState('CUST-9021');
  const [editCreditLimit, setEditCreditLimit] = useState<number>(50000);

  // Outstanding reminders state
  const [reminderNote, setReminderNote] = useState('');

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // RBAC clearance checking
  const checkPermission = (action: 'canView' | 'canCreate' | 'canEdit' | 'canDelete' | 'canApprove' | 'canExport' | 'canPrint'): boolean => {
    const profile = rolePermissions.find(p => p.role === activeSimulatingRole);
    if (!profile) return false;
    return !!profile[action];
  };

  // Compute metrics
  const kpis = useMemo(() => {
    // Total Revenue (sum of paid amounts)
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10); // 'YYYY-MM-DD'
    const totalRev = invoices.filter(inv => inv.status === 'Paid').reduce((sum, inv) => sum + Number(inv.paidAmount ?? 0), 0);
    // Today's revenue (computed from invoice dates)
    const todayRev = invoices.filter(inv => inv.status === 'Paid' && String(inv.invoiceDate || '').startsWith(todayStr)).reduce((sum, inv) => sum + Number(inv.paidAmount ?? 0), 0);
    // Monthly revenue (current month)
    const monthPrefix = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`; // e.g., '2026-08'
    const monthlyRev = invoices.filter(inv => inv.status === 'Paid' && String(inv.invoiceDate || '').startsWith(monthPrefix)).reduce((sum, inv) => sum + Number(inv.paidAmount ?? 0), 0);
    // Total Outstanding Amount
    const outstanding = invoices.reduce((sum, inv) => sum + Number(inv.outstandingAmount ?? 0), 0);
    // Counts
    const pending = invoices.filter(inv => inv.status === 'Pending').length;
    const paidCount = invoices.filter(inv => inv.status === 'Paid').length;
    
    // Overdue count (Pending and past due date)
    const overdue = invoices.filter(inv => inv.status === 'Pending' && String(inv.dueDate || '') < todayStr).length;

    // Refunded totals
    const refunded = refunds.filter(r => r.status === 'Approved').reduce((sum, r) => sum + r.amount, 0);
    
    // Security deposits held
    const security = securityDeposits.filter(d => d.status === 'Paid').reduce((sum, d) => sum + d.balance, 0);
    
    // Credit outstanding sum
    const creditOutstanding = creditProfiles.reduce((sum, p) => sum + p.outstandingBalance, 0);

    return {
      totalRev,
      todayRev,
      monthlyRev,
      outstanding,
      pending,
      paidCount,
      overdue,
      refunded,
      security,
      creditOutstanding
    };
  }, [invoices, refunds, securityDeposits, creditProfiles]);

  // Monthly collection yields (last 7 months) computed from invoices
  const monthlyYields = useMemo(() => {
    const months: { label: string; val: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleString('default', { month: 'short' });
      months.push({ label, val: 0 });
    }

    const monthIndex = (dateStr: string) => {
      try {
        const dt = new Date(dateStr);
        const diffMonths = (dt.getFullYear() - now.getFullYear()) * 12 + (dt.getMonth() - now.getMonth());
        // index mapped from -6..0 -> 0..6
        const idx = 6 + diffMonths;
        return idx;
      } catch {
        return -1;
      }
    };

    invoices.forEach(inv => {
      const idx = monthIndex(inv.invoiceDate || inv.createdAt || '');
      const amt = Number(inv.paidAmount ?? inv.totalAmount ?? 0);
      if (idx >= 0 && idx < months.length) months[idx].val += amt / 1000; // convert to thousands
    });

    return months;
  }, [invoices]);

  // Payment method distribution computed from invoices/payments
  const paymentMethodStats = useMemo(() => {
    const totals: Record<string, number> = {};
    let grand = 0;
    invoices.forEach(inv => {
      const method = (inv.paymentMethod || inv.method || inv.payMethod || 'Unknown').toString();
      const amt = Number(inv.paidAmount ?? inv.totalAmount ?? 0);
      totals[method] = (totals[method] || 0) + amt;
      grand += amt;
    });
    const entries = Object.keys(totals).map(k => ({ method: k, amount: totals[k], pct: grand > 0 ? Math.round((totals[k] / grand) * 100) : 0 }));
    // sort by amount desc
    entries.sort((a, b) => b.amount - a.amount);
    return entries;
  }, [invoices]);

  // Financial health: GST collected this month
  const gstCollectedThisMonth = useMemo(() => {
    const now = new Date();
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`; // e.g., 2026-08
    return invoices.filter(inv => (inv.invoiceDate || '').startsWith(monthPrefix)).reduce((sum, inv) => {
      const cgst = Number(inv.cgstAmount ?? 0);
      const sgst = Number(inv.sgstAmount ?? 0);
      const igst = Number(inv.igstAmount ?? 0);
      return sum + cgst + sgst + igst;
    }, 0);
  }, [invoices]);

  // Sliced filtered invoices
  const filteredAndSortedInvoices = useMemo(() => {
    let result = invoices.map(inv => {
      const isCommercial = inv.customerGst ? 'Commercial' : 'Domestic';
      return {
        ...inv,
        customerType: isCommercial,
        gstTotal: inv.cgstAmount + inv.sgstAmount + inv.igstAmount
      };
    }).filter(inv => {
      const searchStr = searchTerm.trim().toLowerCase();
      const matchesSearch = !searchStr ||
        inv.id.toLowerCase().includes(searchStr) ||
        inv.orderNumber.toLowerCase().includes(searchStr) ||
        inv.customerName.toLowerCase().includes(searchStr) ||
        inv.customerPhone.toLowerCase().includes(searchStr);

      const matchesStatus = statusFilter === 'All' || inv.status === statusFilter;
      const matchesType = typeFilter === 'All' || inv.customerType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });

    result.sort((a, b) => {
      let valA: any = a[sortBy as keyof typeof a];
      let valB: any = b[sortBy as keyof typeof b];

      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;

      if (typeof valA === 'string') {
        return sortOrder === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        return sortOrder === 'asc' 
          ? valA - valB 
          : valB - valA;
      }
    });

    return result;
  }, [invoices, searchTerm, statusFilter, typeFilter, sortBy, sortOrder]);

  const paginatedInvoices = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedInvoices.slice(start, start + itemsPerPage);
  }, [filteredAndSortedInvoices, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedInvoices.length / itemsPerPage);

  const selectedInvoice = useMemo(() => {
    if (!selectedInvoiceId) return null;
    return invoices.find(inv => inv.id === selectedInvoiceId) || null;
  }, [invoices, selectedInvoiceId]);

  // Record manual cash / UPI payment
  const handleCreatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkPermission('canCreate')) {
      triggerToast('Permission Blocked: Simulating role lacks payment logging authority.', 'error');
      return;
    }

    if (payAmount <= 0) {
      alert("Validation Error: Paid amount must be greater than zero.");
      return;
    }

    // Check if invoice exists and validate payment amount
    const targetInvoice = invoices.find(inv => inv.id === payInvoiceId);
    if (payInvoiceId && !targetInvoice) {
      alert("Validation Error: Reference Invoice ID not found in database.");
      return;
    }

    if (targetInvoice && payAmount > targetInvoice.outstandingAmount) {
      alert(`Validation Blocker: Payment amount (Rs. ${payAmount}) exceeds the invoice outstanding balance (Rs. ${targetInvoice.outstandingAmount}).`);
      return;
    }

    // Update referenced invoice status
    let updatedInvoices = [...invoices];
    if (targetInvoice) {
      updatedInvoices = invoices.map(inv => {
        if (inv.id === targetInvoice.id) {
          const newPaid = inv.paidAmount + payAmount;
          const newOut = inv.totalAmount - newPaid;
          const timelineLogs = inv.timeline || [];
          const newTimeline = [
            ...timelineLogs,
            {
              user: currentAdmin.name,
              date: new Date().toISOString().split('T')[0],
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              action: 'Payment Recorded',
              remarks: `Recorded payment of Rs. ${payAmount} via ${payMethod}. Transaction ID: ${payTxnId}`
            }
          ];
          return {
            ...inv,
            paidAmount: newPaid,
            outstandingAmount: newOut,
            status: newOut === 0 ? 'Paid' as const : 'Partially Paid' as const,
            timeline: newTimeline
          };
        }
        return inv;
      });
      setInvoices(updatedInvoices);
      saveInvoices(updatedInvoices);
    }

    // Write to audit log and simulated WhatsApp notices
    const alertId = `NTF-${Math.floor(100000 + Math.random() * 900000)}`;
    const newAlert: NotificationLog = {
      id: alertId,
      type: 'WhatsApp',
      event: 'Payment Success',
      recipient: targetInvoice?.customerPhone || '+234 812 345 6789',
      message: `✅ Thank you! We have received Rs. ${payAmount} for invoice ${payInvoiceId || 'Manual Settlement'}. Reference Ref: ${payTxnId}.`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Delivered'
    };
    const updatedAlerts = [newAlert, ...notificationLogs];
    setNotificationLogs(updatedAlerts);
    saveNotificationLogs(updatedAlerts);

    logAction('Finance Management', 'RECORD_PAYMENT', `Logged payment of Rs. ${payAmount} for Invoice ${payInvoiceId}. Transaction: ${payTxnId}`);
    triggerToast("Payment successfully logged!");
    setShowPaymentModal(false);
  };

  // Submit Refund Request
  const handleProcessRefund = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkPermission('canApprove')) {
      triggerToast('Permission Blocked: Simulating role lacks refund authorization.', 'error');
      return;
    }

    const targetInvoice = invoices.find(inv => inv.id === refInvoiceId);
    if (!targetInvoice) {
      alert("Validation Error: Referenced Invoice ID does not exist.");
      return;
    }

    if (refAmount > targetInvoice.paidAmount) {
      alert("Validation Error: Refund value cannot exceed the total amount paid on this invoice.");
      return;
    }

    const newRefundId = `RFD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRefund: RefundRequest = {
      id: newRefundId,
      invoiceId: refInvoiceId,
      customerName: targetInvoice.customerName,
      amount: refAmount,
      reason: refReason,
      status: 'Pending',
      requestedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      reasonDetail: refDetails
    };

    const updatedRefunds = [newRefund, ...refunds];
    setRefunds(updatedRefunds);
    saveRefunds(updatedRefunds);

    logAction('Finance Management', 'SUBMIT_REFUND', `Submitted refund request ${newRefundId} for Invoice ${refInvoiceId}`);
    triggerToast("Refund request logged for approval!");
    
    setRefInvoiceId('');
    setRefDetails('');
  };

  const handleApproveRefund = (refund: RefundRequest) => {
    if (!checkPermission('canApprove')) {
      triggerToast('Permission Blocked: Simulating role lacks refund approval authority.', 'error');
      return;
    }

    const updated = refunds.map(r => {
      if (r.id === refund.id) {
        return {
          ...r,
          status: 'Approved' as const,
          processedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          transactionId: `TXN-RFD-${Math.floor(100000 + Math.random() * 900000)}`
        };
      }
      return r;
    });

    setRefunds(updated);
    saveRefunds(updated);

    // Update referenced invoice status to Refunded (or Partially Refunded if needed)
    const targetInvoice = invoices.find(inv => inv.id === refund.invoiceId);
    if (targetInvoice) {
      const updatedInvoices = invoices.map(inv => {
        if (inv.id === targetInvoice.id) {
          const newPaid = inv.paidAmount - refund.amount;
          const timelineLogs = inv.timeline || [];
          const newTimeline = [
            ...timelineLogs,
            {
              user: currentAdmin.name,
              date: new Date().toISOString().split('T')[0],
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              action: 'Refund Processed',
              remarks: `Refund of Rs. ${refund.amount} approved and processed. Reason: ${refund.reason}`
            }
          ];
          return {
            ...inv,
            paidAmount: newPaid,
            outstandingAmount: inv.totalAmount - newPaid,
            status: newPaid === 0 ? 'Refunded' as const : 'Partially Paid' as const,
            timeline: newTimeline
          };
        }
        return inv;
      });
      setInvoices(updatedInvoices);
      saveInvoices(updatedInvoices);
    }

    logAction('Finance Management', 'APPROVE_REFUND', `Approved refund request ${refund.id}. Volume: Rs. ${refund.amount}`);
    triggerToast("Refund request approved!");
  };

  // Adjust credit limit
  const handleUpdateCreditLimit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkPermission('canEdit')) {
      triggerToast('Permission Blocked: Simulating role lacks authority to adjust credit limits.', 'error');
      return;
    }

    const updated = creditProfiles.map(p => {
      if (p.customerId === editCreditCustId) {
        const hist = p.history || [];
        const newHist = [
          ...hist,
          {
            id: `CH-${Math.floor(10 + Math.random() * 90)}`,
            date: new Date().toISOString().split('T')[0],
            amount: editCreditLimit,
            type: 'Limit Changed' as const,
            description: `Credit limit updated to Rs. ${editCreditLimit} by ${currentAdmin.name}`
          }
        ];
        return {
          ...p,
          creditLimit: editCreditLimit,
          creditUsage: (p.outstandingBalance / editCreditLimit) * 100,
          history: newHist
        };
      }
      return p;
    });

    setCreditProfiles(updated);
    saveCreditProfiles(updated);
    logAction('Finance Management', 'UPDATE_CREDIT', `Adjusted credit limit for ${editCreditCustId} to Rs. ${editCreditLimit}`);
    triggerToast("Credit limit updated!");
  };

  // Toggle credit profile status (Suspend / Enable)
  const handleToggleCreditStatus = (profile: CreditProfile) => {
    if (!checkPermission('canEdit')) {
      triggerToast('Permission Blocked: Simulating role lacks authority to adjust credit profiles.', 'error');
      return;
    }

    const nextStatus = profile.status === 'Suspended' ? 'Approved' : 'Suspended';
    const updated = creditProfiles.map(p => {
      if (p.customerId === profile.customerId) {
        const hist = p.history || [];
        const newHist = [
          ...hist,
          {
            id: `CH-${Math.floor(10 + Math.random() * 90)}`,
            date: new Date().toISOString().split('T')[0],
            amount: p.creditLimit,
            type: 'Limit Changed' as const,
            description: `Credit status switched to ${nextStatus} by ${currentAdmin.name}`
          }
        ];
        return { ...p, status: nextStatus as any, history: newHist };
      }
      return p;
    });

    setCreditProfiles(updated);
    saveCreditProfiles(updated);
    logAction('Finance Management', 'TOGGLE_CREDIT_STATUS', `Toggled credit status of ${profile.customerId} to ${nextStatus}`);
    triggerToast(`Credit profile status updated to ${nextStatus}`);
  };

  // Dispatch payment reminder notifications
  const handleSendReminder = (invoice: Invoice) => {
    const alertId = `NTF-${Math.floor(100000 + Math.random() * 900000)}`;
    const newAlert: NotificationLog = {
      id: alertId,
      type: 'WhatsApp',
      event: 'Payment Reminder',
      recipient: invoice.customerPhone,
      message: `⚠️ Friendly Reminder: Your Aazhyorin payment invoice ${invoice.id} of Rs. ${invoice.outstandingAmount} is outstanding. Due date: ${invoice.dueDate}. Please settle to avoid service disruption.`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Delivered'
    };

    const updatedAlerts = [newAlert, ...notificationLogs];
    setNotificationLogs(updatedAlerts);
    saveNotificationLogs(updatedAlerts);

    const updatedInvoices = invoices.map(inv => {
      if (inv.id === invoice.id) {
        const timelineLogs = inv.timeline || [];
        const newTimeline = [
          ...timelineLogs,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Reminder Dispatched',
            remarks: `Simulated WhatsApp payment notice sent to ${invoice.customerPhone}`
          }
        ];
        return { ...inv, timeline: newTimeline };
      }
      return inv;
    });
    setInvoices(updatedInvoices);
    saveInvoices(updatedInvoices);

    logAction('Finance Management', 'SEND_REMINDER', `Dispatched WhatsApp billing reminder notice to ${invoice.customerName} for ${invoice.id}`);
    triggerToast("Payment reminder dispatched successfully!");
  };

  // Process manual refund of security deposits
  const handleRefundDeposit = (deposit: SecurityDeposit) => {
    if (!checkPermission('canApprove')) {
      triggerToast('Permission Blocked: Simulating role lacks deposit refund authority.', 'error');
      return;
    }

    const updated = securityDeposits.map(d => {
      if (d.id === deposit.id) {
        return {
          ...d,
          status: 'Refunded' as const,
          balance: 0,
          refundDate: new Date().toISOString().split('T')[0]
        };
      }
      return d;
    });

    setSecurityDeposits(updated);
    saveSecurityDeposits(updated);
    logAction('Finance Management', 'REFUND_DEPOSIT', `Refunded security deposit ${deposit.id} of Rs. ${deposit.balance} to ${deposit.customerName}`);
    triggerToast("Security deposit refunded successfully!");
  };

  // Add manually generated credit note
  const handleSaveInvoice = (newInvoice: Invoice) => {
    const updated = [newInvoice, ...invoices];
    setInvoices(updated);
    saveInvoices(updated);
    triggerToast(`Invoice ${newInvoice.id} created successfully!`);
    setShowBuilderModal(false);
  };

  const handleExportCSV = () => {
    let headers = 'Invoice ID,Order Ref,Customer,Type,Subtotal,Total Amount,Paid Amount,Outstanding,Status,Date\n';
    let rows = filteredAndSortedInvoices.map(inv => 
      `"${inv.id}","${inv.orderNumber}","${inv.customerName}","${inv.customerType}","${inv.subtotal}","${inv.totalAmount}","${inv.paidAmount}","${inv.outstandingAmount}","${inv.status}","${inv.invoiceDate}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `invoices_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('Finance Management', 'EXPORT_CSV', 'Exported invoices list to CSV');
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  const getStatusBadge = (status: Invoice['status']) => {
    switch (status) {
      case 'Paid':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Partially Paid':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Processing':
        return 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse';
      case 'Failed':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'Refunded':
        return 'bg-purple-50 text-purple-700 border-purple-250';
      default:
        return 'bg-slate-50 text-slate-500 border-slate-200';
    }
  };

  return (
    <div className={`p-6 space-y-6 rounded-3xl transition-all duration-300 font-sans ${
      isDarkMode ? 'bg-[#0B0F19] text-slate-350 min-h-screen border border-slate-800' : 'bg-slate-50 text-slate-600'
    }`}>
      
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-4 py-3.5 rounded-2xl flex items-center gap-2.5 shadow-lg border text-[11px] font-bold ${
          toast.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-slate-200/60 dark:border-slate-800">
        <div>
          <h2 className={`text-xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            Financial Accounts Ledger
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
            track customer GST invoices, manage security deposits, approve refunds, configure commercial credit limits, and issue billing reminders.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {selectedInvoiceId && (
            <button
              onClick={() => setSelectedInvoiceId(null)}
              className={`px-3 py-2 rounded-xl border font-bold text-[10px] flex items-center gap-2 transition-all ${
                isDarkMode ? 'border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Back to Directory</span>
            </button>
          )}


          <select
            value={activeSimulatingRole}
            onChange={(e) => {
              setActiveSimulatingRole(e.target.value as any);
              triggerToast(`Simulating active perspective: ${e.target.value}`, 'success');
            }}
            className={`px-3 py-2 border rounded-xl text-[10px] font-bold focus:outline-none cursor-pointer ${
              isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-750'
            }`}
          >
            <option value="Super Admin">Super Admin</option>
            <option value="Finance Admin">Finance Admin</option>
            <option value="Branch Manager">Branch Manager</option>
            <option value="Accountant">Accountant</option>
            <option value="Customer Support">Customer Support</option>
          </select>

          {!selectedInvoiceId && (
            <button
              onClick={() => setShowBuilderModal(true)}
              className="bg-[#16A34A] hover:bg-[#15803d] text-white px-4 py-2.5 rounded-xl font-bold text-[10px] flex items-center justify-center gap-2 shadow-md transition-all w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Create Invoice</span>
            </button>
          )}
        </div>
      </div>

      {/* MODULE TAB SELECTORS */}
      {!selectedInvoiceId && (
        <div className="flex border-b border-slate-200/60 dark:border-slate-800 pb-px overflow-x-auto">
          {(['dashboard', 'invoices', 'payments', 'refunds', 'credit', 'deposits', 'outstanding', 'logs'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => {
                setAdminTab(tab);
                setCurrentPage(1);
              }}
              className={`px-5 py-3 border-b-2 font-bold text-[11px] capitalize tracking-wide transition-all shrink-0 ${
                adminTab === tab 
                  ? 'border-[#16A34A] text-[#16A34A] font-extrabold' 
                  : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-400 hover:text-slate-655'
              }`}
            >
              {tab === 'dashboard' ? 'Finance Intelligence' : tab === 'deposits' ? 'Security deposits' : tab === 'credit' ? 'Credit limits' : tab === 'outstanding' ? 'Overdue Reminders' : tab === 'logs' ? 'Comms notifications' : tab}
            </button>
          ))}
        </div>
      )}

      {/* RENDER VIEW TAB */}
      {selectedInvoice ? (
        // ==========================================
        // INDIVIDUAL INVOICE DETAILS
        // ==========================================
        <div className="space-y-6 animate-fade-in font-sans">
          
          <div className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl flex items-center justify-center bg-green-50 text-[#16A34A]">
                <FileText className="h-8 w-8 animate-bounce-slow" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Invoice {selectedInvoice.id}
                  </h3>
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${getStatusBadge(selectedInvoice.status)}`}>
                    {selectedInvoice.status}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1 font-mono font-bold">
                  Client ID: {selectedInvoice.customerId} | Name: {selectedInvoice.customerName}
                </span>
                <span className="text-[10px] text-indigo-650 font-bold block mt-0.5">
                  Due: {selectedInvoice.dueDate} | Terms: {selectedInvoice.paymentTerms}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => {
                  setSelectedInvoiceForGst(selectedInvoice);
                }}
                className={`px-3 py-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                  isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>GST Tax Template</span>
              </button>

              <button
                onClick={() => handleSendReminder(selectedInvoice)}
                disabled={selectedInvoice.status === 'Paid'}
                className={`px-3 py-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                  selectedInvoice.status === 'Paid'
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed dark:border-slate-800'
                    : 'border-amber-250 hover:bg-amber-50 text-amber-700'
                }`}
              >
                <Bell className="h-3.5 w-3.5" />
                <span>Send WhatsApp Reminder</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Invoice specifications */}
            <div className={`p-6 rounded-2xl border shadow-sm md:col-span-2 space-y-6 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                Line items & GST splits
              </span>

              <div className="overflow-x-auto text-[11px] font-semibold text-slate-655 dark:text-slate-350">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[9px] uppercase">
                      <th className="pb-2">Description</th>
                      <th className="pb-2 text-center">Qty</th>
                      <th className="pb-2 text-right">Unit Price</th>
                      <th className="pb-2 text-right">Discount</th>
                      <th className="pb-2 text-right">GST %</th>
                      <th className="pb-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selectedInvoice.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 font-bold text-slate-800 dark:text-slate-200">{item.name}</td>
                        <td className="py-2.5 text-center">{item.quantity}</td>
                        <td className="py-2.5 text-right">Rs. {item.unitPrice}</td>
                        <td className="py-2.5 text-right">{item.discountPercent}%</td>
                        <td className="py-2.5 text-right">{item.gstPercent}%</td>
                        <td className="py-2.5 text-right font-extrabold text-slate-850 dark:text-white">
                          Rs. {(item.quantity * item.unitPrice * (1 - item.discountPercent/100)).toFixed(0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800 grid grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                  <span className="text-slate-400 block text-[9px]">BILLING ADDRESS</span>
                  <span>{selectedInvoice.billingAddress}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px]">DELIVERY ADDRESS</span>
                  <span>{selectedInvoice.deliveryAddress}</span>
                </div>
              </div>
            </div>

            {/* Invoice payment summary ledger */}
            <div className={`p-6 rounded-2xl border shadow-sm flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="space-y-4">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Accounting Ledgers Summary
                </span>

                <div className="space-y-2 text-xs font-semibold text-slate-655 dark:text-slate-350">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>Rs. {selectedInvoice.subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount</span>
                    <span>-Rs. {selectedInvoice.discountAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CGST + SGST (Intrastate)</span>
                    <span>Rs. {(selectedInvoice.cgstAmount + selectedInvoice.sgstAmount).toFixed(1)}</span>
                  </div>
                  {selectedInvoice.igstAmount > 0 && (
                    <div className="flex justify-between">
                      <span>IGST (Interstate)</span>
                      <span>Rs. {selectedInvoice.igstAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery charges</span>
                    <span>Rs. {selectedInvoice.deliveryCharges}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-slate-850 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>Total Amount</span>
                    <span>Rs. {selectedInvoice.totalAmount}</span>
                  </div>
                  <div className="flex justify-between font-black text-emerald-600">
                    <span>Paid Amount</span>
                    <span>Rs. {selectedInvoice.paidAmount}</span>
                  </div>
                  <div className="flex justify-between font-black text-rose-600">
                    <span>Outstanding Due</span>
                    <span>Rs. {selectedInvoice.outstandingAmount}</span>
                  </div>
                </div>
              </div>

              {selectedInvoice.status !== 'Paid' && (
                <button
                  onClick={() => {
                    setPayInvoiceId(selectedInvoice.id);
                    setPayCustId(selectedInvoice.customerId);
                    setPayAmount(selectedInvoice.outstandingAmount);
                    setShowPaymentModal(true);
                  }}
                  className="mt-6 w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs"
                >
                  Record partial / full payment
                </button>
              )}
            </div>

          </div>

          {/* Timeline Audit log of invoice */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
              Invoice workflow timeline & reminders history
            </span>

            <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-3.5 space-y-4 font-semibold text-xs">
              {selectedInvoice.timeline && selectedInvoice.timeline.length > 0 ? (
                selectedInvoice.timeline.map((t, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute left-[-31.5px] top-0 bg-[#16A34A] text-white p-1 rounded-full border-4 border-white dark:border-[#151D30]">
                      <Clock className="h-3 w-3" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 dark:text-white">{t.action}</span>
                        <span className="text-[9px] text-slate-400">{t.date} at {t.time}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">{t.remarks}</p>
                      <span className="text-[9px] text-[#16A34A] block mt-0.5">Operator: {t.user}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-slate-450 py-4 text-center">
                  Invoice initialized and sent. Awaiting timeline logs updates.
                </div>
              )}
            </div>
          </div>

        </div>
      ) : (
        // ==========================================
        // MAIN TABLE DIRECTORIES OR STATS
        // ==========================================
        <div className="space-y-6">
          
          {adminTab === 'dashboard' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* KPI CARDS */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
                {[
                  { label: "TOTAL REVENUE", val: kpis.totalRev, color: "text-emerald-700", prefix: "Rs. " },
                  { label: "TODAY'S REVENUE", val: kpis.todayRev, color: "text-emerald-600", prefix: "Rs. " },
                  { label: "MONTHLY REVENUE", val: kpis.monthlyRev, color: "text-emerald-600", prefix: "Rs. " },
                  { label: "OUTSTANDING AMOUNT", val: kpis.outstanding, color: "text-rose-600 animate-pulse-slow", prefix: "Rs. " },
                  { label: "PENDING PAYMENTS", val: kpis.pending, color: "text-amber-500", prefix: "" },
                  { label: "PAID INVOICES", val: kpis.paidCount, color: "text-slate-800 dark:text-white", prefix: "" },
                  { label: "OVERDUE INVOICES", val: kpis.overdue, color: "text-red-600 font-black", prefix: "" },
                  { label: "REFUNDS PROCESSED", val: kpis.refunded, color: "text-purple-600", prefix: "Rs. " },
                  { label: "SECURITY DEPOSITS", val: kpis.security, color: "text-indigo-650", prefix: "Rs. " },
                  { label: "CREDIT OUTSTANDING", val: kpis.creditOutstanding, color: "text-slate-800 dark:text-white", prefix: "Rs. " }
                ].map((t, idx) => (
                  <div key={idx} className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
                    isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <span className="text-slate-400 text-[8px] block uppercase leading-tight">{t.label}</span>
                    <span className={`text-base font-black mt-1.5 block ${t.color}`}>
                      {t.prefix}{Math.round(t.val).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              {/* DYNAMIC SVG CHARTS */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Monthly Revenue chart */}
                <div className={`p-4 rounded-2xl border shadow-sm lg:col-span-2 ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Monthly collection yields (Rs. Thousands)</span>
                  <div className="h-28 flex items-end justify-between font-bold text-[8px] pt-4">
                    {monthlyYields.map((d, idx) => {
                      const maxVal = Math.max(...monthlyYields.map(m => m.val), 1);
                      const heightP = Math.min((d.val / maxVal) * 100, 100);
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-slate-400 font-mono">{Math.round(d.val)}k</span>
                          <div 
                            style={{ height: `${heightP}px` }} 
                            className="w-5 bg-[#16A34A] rounded-t hover:bg-[#15803d] transition-all"
                          />
                          <span className="text-slate-400">{d.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Donut distribution method */}
                <div className={`p-4 rounded-2xl border shadow-sm ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Payment Method Distribution</span>
                  <div className="h-28 flex flex-col justify-center gap-2 text-[9px] font-bold">
                    {paymentMethodStats.length === 0 ? (
                      <div className="text-slate-400">No payment data</div>
                    ) : (
                      paymentMethodStats.slice(0, 6).map((p, i) => (
                        <div key={i} className="flex justify-between" style={{ color: i === 0 ? '#16A34A' : i === 1 ? '#2563EB' : i === 2 ? '#6D28D9' : '#64748B' }}>
                          <span>{p.method}</span>
                          <span>{p.pct}%</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Overdue outstanding Index */}
                <div className={`p-4 rounded-2xl border shadow-sm ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Financial health statement</span>
                  <div className="h-28 flex flex-col justify-center text-center">
                    <span className="text-[8px] text-slate-400 block uppercase">GST COLLECTED THIS MONTH</span>
                    <span className="text-xl font-black mt-1 text-emerald-600 block">Rs. {Math.round(gstCollectedThisMonth).toLocaleString()}</span>
                    <span className="text-[8px] text-[#16A34A] block mt-1 font-bold">{gstCollectedThisMonth > 0 ? '+Tax Recorded' : 'No tax recorded'}</span>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* GST INVOICES TAB */}
          {adminTab === 'invoices' && (
            <div className="space-y-6">
              
              {/* SEARCH & FILTER BOARD */}
              <div className={`p-4 rounded-2xl border shadow-sm ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-3">
                  Live GST Invoices search and filters board
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  <div className="relative group col-span-1 sm:col-span-2">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-450 group-focus-within:text-[#16A34A]">
                      <Search className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search Invoice #, customer name, mobile..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                      }}
                      className={`w-full pl-8.5 pr-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
                        isDarkMode ? 'bg-slate-850 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="All">All Invoices States</option>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Partially Paid">Partially Paid</option>
                    <option value="Refunded">Refunded</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  <select
                    value={typeFilter}
                    onChange={(e) => {
                      setTypeFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                    }`}
                  >
                    <option value="All">All Customer types</option>
                    <option value="Domestic">Domestic</option>
                    <option value="Commercial">Commercial</option>
                  </select>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleExportCSV}
                      className={`px-3 py-2 border rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all w-full justify-center ${
                        isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>CSV Export</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* DATA TABLE */}
              <div className={`rounded-2xl border shadow-sm overflow-hidden ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left min-w-[1200px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('id')}>Invoice Number</th>
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('invoiceDate')}>Date issued</th>
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('customerName')}>Customer</th>
                        <th className="px-6 py-4">Customer Type</th>
                        <th className="px-6 py-4 text-right">Taxable Subtotal</th>
                        <th className="px-6 py-4 text-right">GST total</th>
                        <th className="px-6 py-4 text-right">Grand Total</th>
                        <th className="px-6 py-4 text-right">Balance Due</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-[11px]">
                      {paginatedInvoices.length > 0 ? (
                        paginatedInvoices.map(inv => (
                          <tr key={inv.id} className={`hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors ${
                            isDarkMode ? 'text-slate-350' : 'text-slate-655'
                          }`}>
                            
                            <td className="px-6 py-3.5 font-mono font-bold text-slate-500">{inv.id}</td>
                            <td className="px-6 py-3.5">{inv.invoiceDate}</td>
                            
                            <td className="px-6 py-3.5">
                              <div>
                                <span className={`block font-extrabold text-[12px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                                  {inv.customerName}
                                </span>
                                <span className="text-[9px] text-slate-400 font-bold block mt-0.5">{inv.customerId}</span>
                              </div>
                            </td>

                            <td className="px-6 py-3.5">
                              <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                                inv.customerType === 'Commercial' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-green-50 text-green-700 border-green-200'
                              }`}>
                                {inv.customerType}
                              </span>
                            </td>

                            <td className="px-6 py-3.5 text-right">Rs. {inv.subtotal.toLocaleString()}</td>
                            <td className="px-6 py-3.5 text-right font-mono text-slate-400">Rs. {inv.gstTotal.toFixed(1)}</td>
                            
                            <td className="px-6 py-3.5 text-right font-extrabold text-slate-850 dark:text-white">
                              Rs. {inv.totalAmount.toLocaleString()}
                            </td>

                            <td className="px-6 py-3.5 text-right font-bold text-rose-650">
                              Rs. {inv.outstandingAmount.toLocaleString()}
                            </td>

                            <td className="px-6 py-3.5">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9px] font-bold ${
                                getStatusBadge(inv.status)
                              }`}>
                                {inv.status}
                              </span>
                            </td>

                            <td className="px-6 py-3.5">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => {
                                    setSelectedInvoiceId(inv.id);
                                  }}
                                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-[#16A34A] rounded-lg border border-transparent"
                                  title="View Details"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>

                                {inv.status !== 'Paid' && (
                                  <button
                                    onClick={() => handleSendReminder(inv)}
                                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-amber-600 rounded-lg"
                                    title="Send WhatsApp notice"
                                  >
                                    <Bell className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>

                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={10} className="px-6 py-12 text-center text-slate-450">
                            <div className="flex flex-col items-center justify-center gap-2.5">
                              <AlertTriangle className="h-8 w-8 text-slate-305 animate-pulse" />
                              <span className="font-bold text-xs text-slate-450">
                                No invoices found matching filters
                              </span>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION PANEL */}
                {totalPages > 1 && (
                  <div className="px-6 py-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400">
                      Showing page {currentPage} of {totalPages} ({filteredAndSortedInvoices.length} total)
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className={`p-1.5 rounded-lg border transition-all ${
                          currentPage === 1 
                            ? 'text-slate-300 border-slate-100 cursor-not-allowed dark:border-slate-800' 
                            : isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className={`p-1.5 rounded-lg border transition-all ${
                          currentPage === totalPages 
                            ? 'text-slate-300 border-slate-100 cursor-not-allowed dark:border-slate-800' 
                            : isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* MANUAL PAYMENTS LOGGING */}
          {adminTab === 'payments' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-6 animate-fade-in ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Record Manual payments collection
                  </h3>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase">
                    Register deposits, late fees, refill cash collect...
                  </span>
                </div>
              </div>

              <form onSubmit={handleCreatePayment} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold">
                
                <div className="space-y-1.5">
                  <label className="text-slate-500">Customer ID Reference *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CUST-9021"
                    value={payCustId}
                    onChange={(e) => setPayCustId(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-705'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Invoice ID Reference *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. INV-2026-0047"
                    value={payInvoiceId}
                    onChange={(e) => setPayInvoiceId(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-705'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Payment Category *</label>
                  <select
                    value={payCategory}
                    onChange={(e) => setPayCategory(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-705'
                    }`}
                  >
                    <option value="New Connection Charges">New Connection Charges</option>
                    <option value="Security Deposit">Security Deposit</option>
                    <option value="Cylinder Deposit">Cylinder Deposit</option>
                    <option value="Refill Payment">Refill Payment</option>
                    <option value="Commercial Bulk Supply">Commercial Bulk Supply</option>
                    <option value="Plastic Collection Settlement">Plastic Collection Settlement</option>
                    <option value="Service Charges">Service Charges</option>
                    <option value="Delivery Charges">Delivery Charges</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Settled Amount (Rs.) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-755'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Transaction ID Reference *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TXN-UPI-990211"
                    value={payTxnId}
                    onChange={(e) => setPayTxnId(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-705'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Payment Method *</label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as any)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-705'
                    }`}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Net Banking">Net Banking</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Wallet">Wallet</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl"
                  >
                    Log payment collection
                  </button>
                </div>

              </form>

            </div>
          )}

          {/* REFUNDS TRIAGE TAB */}
          {adminTab === 'refunds' && (
            <div className="space-y-6">
              
              {/* Process Refund Form */}
              <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  File manual Refund request
                </span>

                <form onSubmit={handleProcessRefund} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold">
                  <div className="space-y-1.5">
                    <label className="text-slate-500">Invoice ID Reference *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. INV-2026-0045"
                      value={refInvoiceId}
                      onChange={(e) => setRefInvoiceId(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Refund Amount (Rs.) *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={refAmount}
                      onChange={(e) => setRefAmount(Number(e.target.value))}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Refund Reason *</label>
                    <select
                      value={refReason}
                      onChange={(e) => setRefReason(e.target.value as any)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-705'
                      }`}
                    >
                      <option value="Defective Cylinder Valve">Defective Cylinder Valve</option>
                      <option value="Double Charged">Double Charged</option>
                      <option value="Service Delayed">Service Delayed</option>
                      <option value="Order Cancelled">Order Cancelled</option>
                      <option value="Incorrect Item Shipped">Incorrect Item Shipped</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl"
                    >
                      Log refund request
                    </button>
                  </div>
                </form>
              </div>

              {/* Refunds Audit Trail */}
              <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Active refunds triage list
                </span>

                <div className="overflow-x-auto text-[11px] font-semibold">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[9px] uppercase">
                        <th className="pb-2">Refund ID</th>
                        <th className="pb-2">Referenced Invoice</th>
                        <th className="pb-2">Customer</th>
                        <th className="pb-2">Reason</th>
                        <th className="pb-2 text-right">Refund Amount</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {refunds.map(r => (
                        <tr key={r.id}>
                          <td className="py-2.5 font-mono text-slate-500">{r.id}</td>
                          <td className="py-2.5 font-mono text-slate-550">{r.invoiceId}</td>
                          <td className="py-2.5 text-slate-800 dark:text-slate-200">{r.customerName}</td>
                          <td className="py-2.5 text-slate-450">{r.reason}</td>
                          <td className="py-2.5 text-right font-extrabold">Rs. {r.amount}</td>
                          <td className="py-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] border font-bold ${
                              r.status === 'Approved' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-250'
                            }`}>
                              {r.status}
                            </span>
                          </td>
                          <td className="py-2.5 text-center">
                            {r.status === 'Pending' && (
                              <button
                                onClick={() => handleApproveRefund(r)}
                                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] rounded font-bold"
                              >
                                Approve Refund
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* CREDIT LIMITS MANAGEMENT */}
          {adminTab === 'credit' && (
            <div className="space-y-6">
              
              {/* Limit Adjustment Form */}
              <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Adjust Commercial Credit limit bounds
                </span>

                <form onSubmit={handleUpdateCreditLimit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs font-semibold">
                  <div className="space-y-1.5">
                    <label className="text-slate-500">Corporate Customer ID *</label>
                    <select
                      value={editCreditCustId}
                      onChange={(e) => setEditCreditCustId(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-705'
                      }`}
                    >
                      {creditProfiles.map(p => (
                        <option key={p.customerId} value={p.customerId}>{p.customerName} ({p.customerId})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Configure Limit (Rs.) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editCreditLimit}
                      onChange={(e) => setEditCreditLimit(Number(e.target.value))}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-750 text-white font-bold rounded-xl"
                    >
                      Update Limit
                    </button>
                  </div>
                </form>
              </div>

              {/* Profiles directory */}
              <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Corporate credit accounts roster
                </span>

                <div className="overflow-x-auto text-[11px] font-semibold">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[9px] uppercase">
                        <th className="pb-2">Corporate ID</th>
                        <th className="pb-2">Company / Customer</th>
                        <th className="pb-2 text-right">Credit limit</th>
                        <th className="pb-2 text-right">outstanding Balance</th>
                        <th className="pb-2 text-right">Utilization Index</th>
                        <th className="pb-2">status</th>
                        <th className="pb-2 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {creditProfiles.map(p => (
                        <tr key={p.customerId}>
                          <td className="py-2.5 font-mono text-slate-500">{p.customerId}</td>
                          <td className="py-2.5 font-bold text-slate-800 dark:text-slate-200">{p.customerName}</td>
                          <td className="py-2.5 text-right">Rs. {p.creditLimit.toLocaleString()}</td>
                          <td className="py-2.5 text-right font-bold text-rose-650">Rs. {p.outstandingBalance.toLocaleString()}</td>
                          <td className="py-2.5 text-right">
                            <span className={`font-mono ${p.creditUsage > 80 ? 'text-rose-600 font-bold' : 'text-slate-500'}`}>
                              {p.creditUsage.toFixed(1)}%
                            </span>
                          </td>
                          <td className="py-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] border font-bold ${
                              p.status === 'Approved' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="py-2.5 text-center">
                            <button
                              onClick={() => handleToggleCreditStatus(p)}
                              className={`px-2 py-1 rounded text-[9px] font-bold text-white ${
                                p.status === 'Suspended' ? 'bg-emerald-600' : 'bg-red-600'
                              }`}
                            >
                              {p.status === 'Suspended' ? 'Enable Credit' : 'Suspend Credit'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* SECURITY DEPOSITS LEDGER */}
          {adminTab === 'deposits' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Security deposits allocations registry
                  </h3>
                  <span className="text-[9px] text-[#94A3B8] font-bold block mt-0.5 uppercase">
                    Cylinder and regulators deposit ledger
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto text-[11px] font-semibold">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[9px] uppercase">
                      <th className="pb-2">Deposit ID</th>
                      <th className="pb-2">Customer ID</th>
                      <th className="pb-2">Name</th>
                      <th className="pb-2">Deposit Type</th>
                      <th className="pb-2 text-right">Amount Paid</th>
                      <th className="pb-2 text-right">Amount Utilized</th>
                      <th className="pb-2 text-right">Ledger Balance</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {securityDeposits.map(d => (
                      <tr key={d.id}>
                        <td className="py-3 font-mono text-slate-500">{d.id}</td>
                        <td className="py-3 font-mono text-slate-550">{d.customerId}</td>
                        <td className="py-3 font-bold text-slate-805 dark:text-slate-200">{d.customerName}</td>
                        <td className="py-3 text-indigo-650">{d.depositType}</td>
                        <td className="py-3 text-right">Rs. {d.amountPaid.toLocaleString()}</td>
                        <td className="py-3 text-right">Rs. {d.amountUtilized.toLocaleString()}</td>
                        <td className="py-3 text-right font-black text-emerald-600">Rs. {d.balance.toLocaleString()}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] border font-bold ${
                            d.status === 'Paid' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-50 text-slate-655 border-slate-250'
                          }`}>
                            {d.status}
                          </span>
                        </td>
                        <td className="py-3 text-center">
                          {d.status === 'Paid' && (
                            <button
                              onClick={() => handleRefundDeposit(d)}
                              className="px-2 py-1 bg-[#16A34A] hover:bg-[#15803d] text-white text-[9px] rounded font-bold"
                            >
                              Refund Deposit
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* OVERDUE REMINDERS & OUTSTANDINGS */}
          {adminTab === 'outstanding' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Overdue Outstanding accounts management
                  </h3>
                  <span className="text-[9px] text-[#94A3B8] font-bold block mt-0.5 uppercase">
                    Dispatched WhatsApp/SMS reminder notices
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto text-[11px] font-semibold">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[9px] uppercase">
                      <th className="pb-2">Invoice #</th>
                      <th className="pb-2">Customer ID</th>
                      <th className="pb-2">Customer Name</th>
                      <th className="pb-2">Due Date</th>
                      <th className="pb-2 text-right">Outstanding Dues</th>
                      <th className="pb-2 text-center">Reminder Status</th>
                      <th className="pb-2 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {invoices.filter(inv => inv.outstandingAmount > 0).map(inv => (
                      <tr key={inv.id}>
                        <td className="py-3 font-mono text-slate-500">{inv.id}</td>
                        <td className="py-3 font-mono text-slate-550">{inv.customerId}</td>
                        <td className="py-3 font-bold text-slate-800 dark:text-slate-250">{inv.customerName}</td>
                        <td className="py-3 font-mono">{inv.dueDate}</td>
                        <td className="py-3 text-right font-black text-rose-650">Rs. {inv.outstandingAmount.toLocaleString()}</td>
                        <td className="py-3 text-center">
                          <span className="text-slate-400">Notice Dispatched</span>
                        </td>
                        <td className="py-3 text-center">
                          <button
                            onClick={() => handleSendReminder(inv)}
                            className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white text-[9px] rounded font-bold"
                          >
                            Send reminder
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AUDIT LOG & COMMS logs */}
          {adminTab === 'logs' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Communication dispatch logs
                  </h3>
                  <span className="text-[9px] text-[#94A3B8] font-bold block mt-0.5 uppercase">
                    Chronological dispatch history of invoices and receipts alerts
                  </span>
                </div>
              </div>

              <div className="space-y-4 font-semibold text-xs max-h-[500px] overflow-y-auto pr-1">
                {notificationLogs.map((log, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3.5 rounded-xl border flex items-start gap-3.5 ${
                      isDarkMode ? 'border-slate-850 bg-slate-850/30' : 'border-slate-100 bg-slate-50'
                    }`}
                  >
                    <div className="h-2 w-2 bg-[#16A34A] rounded-full shrink-0 mt-1.5"></div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-[#16A34A]">{log.type}</span>
                        <span className="text-[9px] text-slate-400 font-bold">{log.event}</span>
                        <span className="text-[9px] text-slate-400">{log.timestamp}</span>
                      </div>
                      <p className="text-[10px] text-slate-450 mt-1 leading-relaxed">
                        {log.message}
                      </p>
                      <span className="text-[9px] font-mono text-slate-400 block mt-0.5">Recipient: {log.recipient}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* CREATE PAYMENT MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-md rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Record manual Payment collection
              </span>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePayment} className="p-5 space-y-4 font-semibold text-xs">
              
              <div className="space-y-1.5">
                <label className="text-slate-500">Customer ID Reference *</label>
                <input
                  type="text"
                  required
                  value={payCustId}
                  onChange={(e) => setPayCustId(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Invoice ID Reference *</label>
                <input
                  type="text"
                  required
                  value={payInvoiceId}
                  onChange={(e) => setPayInvoiceId(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Amount Collected (Rs.) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Payment Category *</label>
                  <select
                    value={payCategory}
                    onChange={(e) => setPayCategory(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                    }`}
                  >
                    <option value="Refill Payment">Refill Payment</option>
                    <option value="Cylinder Deposit">Cylinder Deposit</option>
                    <option value="New Connection Charges">New Connection Charges</option>
                    <option value="Service Charges">Service Charges</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Method *</label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as any)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                    }`}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Transaction ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TXN-UPI-992211"
                    value={payTxnId}
                    onChange={(e) => setPayTxnId(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className={`px-4 py-2 border rounded-xl font-bold text-[10px] ${
                    isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-[10px]"
                >
                  Log payment
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* DYNAMIC BUILDER MODAL */}
      <InvoiceBuilderModal
        isOpen={showBuilderModal}
        onClose={() => setShowBuilderModal(false)}
        onSave={handleSaveInvoice}
      />

      {/* DYNAMIC VIEW GST INVOICE MODAL */}
      {selectedInvoiceForGst && (
        <GstInvoiceModal
          invoice={selectedInvoiceForGst}
          isOpen={!!selectedInvoiceForGst}
          onClose={() => setSelectedInvoiceForGst(null)}
        />
      )}

    </div>
  );
}
