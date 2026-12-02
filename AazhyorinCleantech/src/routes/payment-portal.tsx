import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import {
  CreditCard,
  Wallet,
  Building2,
  Banknote,
  Truck,
  CheckCircle2,
  Download,
  Printer,
  AlertCircle,
  Calendar,
  IndianRupee,
  FileText,
  History,
  RefreshCcw,
  Lock,
  ShieldCheck,
  Check,
  QrCode,
  Phone,
  Mail,
  User,
  ArrowRight,
  ChevronRight,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import {
  getInvoices,
  getTransactions,
  getRefunds,
  getOutstandingBalance,
  payInvoice,
  payOutstandingBalance,
  type Invoice,
  type Transaction,
  type Refund,
} from "@/lib/invoices";

export type PaymentPortalSearch = {
  invoice?: string;
  redirect?: string;
};

export const Route = createFileRoute("/payment-portal")({
  head: () => ({
    meta: [
      { title: "Customer Payment Portal — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Manage your pending payments, download professional GST invoices, view transaction history, and pay outstanding balances securely.",
      },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): PaymentPortalSearch => ({
    invoice: search.invoice ? (search.invoice as string) : undefined,
    redirect: search.redirect ? (search.redirect as string) : undefined,
  }),
  component: PaymentPortalPage,
});

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

function PaymentPortalPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { invoice, redirect } = useSearch({ from: "/payment-portal" });
  
  // Local state
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [outstandingBalance, setOutstandingBalance] = useState<number>(0);
  
  const [activeTab, setActiveTab] = useState<"pending" | "paid" | "refunds" | "history">("pending");
  const [mounted, setMounted] = useState(false);

  // Modals state
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<{ type: "single" | "all"; invoice?: Invoice } | null>(null);
  const [redirectOnSuccess, setRedirectOnSuccess] = useState<string | undefined>();

  // Sync / refresh logic
  const refreshData = () => {
    setInvoices(getInvoices());
    setTransactions(getTransactions());
    setRefunds(getRefunds());
    setOutstandingBalance(getOutstandingBalance());
  };

  useEffect(() => {
    setMounted(true);
    const storedUser = localStorage.getItem("aazhyorin_auth_user");
    if (!storedUser) {
      toast.info("Please login to access the Customer Payment Portal.");
      navigate({
        to: "/login",
        search: { redirect: "/payment-portal" },
      });
      return;
    }

    refreshData();

    if (invoice) {
      const existingInvoices = getInvoices();
      const invoiceItem = existingInvoices.find((inv) => inv.invoiceNumber === invoice);
      if (invoiceItem) {
        setActiveTab("pending");
        setCheckoutTarget({ type: "single", invoice: invoiceItem });
        setShowCheckoutModal(true);
      } else {
        toast.error("Requested invoice not found. Please open the portal from your booking summary.");
      }
    }

    if (redirect) {
      setRedirectOnSuccess(redirect);
    }
  }, [invoice, navigate, redirect]);

  if (!mounted || (typeof window !== "undefined" && !localStorage.getItem("aazhyorin_auth_user"))) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-4 border-[color:var(--primary)] border-t-transparent animate-spin" />
          <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
            Loading Portal...
          </span>
        </div>
      </div>
    );
  }

  const pendingInvoices = invoices.filter(
    (inv) => inv.paymentStatus === "Pending" || inv.paymentStatus === "Overdue" || inv.paymentStatus === "Partially Paid"
  );
  
  const paidInvoices = invoices.filter(
    (inv) => inv.paymentStatus === "Paid"
  );

  const handleOpenCheckout = (type: "single" | "all", invoice?: Invoice) => {
    setCheckoutTarget({ type, invoice });
    setShowCheckoutModal(true);
  };

  const handleInvoiceClick = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceModal(true);
  };

  const handleDownloadInvoiceTXT = (invoice: Invoice) => {
    // Standard text download fallback
    const itemsText = invoice.items
      .map(
        (item) =>
          `${item.productName.padEnd(45)} x ${item.quantity}   ₹${item.total.toFixed(2)}`
      )
      .join("\n");
      
    const bill = [
      "===========================================================",
      "               AAZHYORIN CLEANTECH PVT. LTD.               ",
      "                       TAX INVOICE                         ",
      "===========================================================",
      `GSTIN: ${invoice.companyInfo.gstNumber}     Email: ${invoice.companyInfo.email}`,
      `Invoice No: ${invoice.invoiceNumber}       Date: ${invoice.invoiceDate}`,
      `Order Ref:  ${invoice.orderNumber}       Due:  ${invoice.dueDate}`,
      "-----------------------------------------------------------",
      "CUSTOMER DETAILS:",
      `Name: ${invoice.customerInfo.name} (${invoice.customerInfo.customerId})`,
      `Billing: ${invoice.customerInfo.billingAddress}`,
      `Contact: ${invoice.customerInfo.contactNumber}`,
      "-----------------------------------------------------------",
      "ITEMS:",
      itemsText,
      "-----------------------------------------------------------",
      `Subtotal:                                       ₹${invoice.subtotal.toFixed(2)}`,
      `GST (18%):                                      ₹${invoice.gstTotal.toFixed(2)}`,
      invoice.deliveryCharges ? `Delivery Charges:                               ₹${invoice.deliveryCharges.toFixed(2)}` : "",
      "-----------------------------------------------------------",
      `TOTAL AMOUNT:                                   ₹${invoice.totalAmount.toFixed(2)}`,
      `PAID AMOUNT:                                    ₹${invoice.paidAmount.toFixed(2)}`,
      `OUTSTANDING BALANCE:                            ₹${invoice.outstandingAmount.toFixed(2)}`,
      "===========================================================",
      "             Thank you for supporting green energy!         ",
      "===========================================================",
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([bill], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoice.invoiceNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Invoice ${invoice.invoiceNumber} text copy downloaded.`);
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* ============================================================ */}
      {/* PORTAL HERO BANNER                                            */}
      {/* ============================================================ */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[color:var(--sage)]/50 to-slate-50 py-10 md:py-12 border-b border-slate-200/60">
        <div className="container-page">
          <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#0B6B37]/80 mb-2">
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#084E2A]">Payment Portal</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="font-display font-extrabold text-[color:var(--primary-dark)] leading-tight text-3xl uppercase">
                Customer Payment Portal
              </h1>
              <p className="mt-2 text-muted-foreground text-sm max-w-lg leading-relaxed">
                Welcome back, <span className="font-semibold text-slate-800">{user?.name}</span>. Access invoices, process secure online payments, and review transactions.
              </p>
            </div>
            {outstandingBalance > 0 && (
              <button
                onClick={() => handleOpenCheckout("all")}
                className="btn-primary btn-primary-hover shadow-md flex items-center gap-2 h-fit"
              >
                <CreditCard className="h-4 w-4" />
                <span>Pay Outstanding Balance</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* STATISTICS CARDS SECTION                                     */}
      {/* ============================================================ */}
      <div className="container-page mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Outstanding Balance Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Outstanding Balance
              </span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-2xl font-condensed font-bold tracking-tight text-slate-800">
                  ₹{outstandingBalance.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span
                className={`inline-flex h-2.5 w-2.5 rounded-full ${
                  outstandingBalance > 0 ? "bg-amber-500 animate-pulse" : "bg-green-500"
                }`}
              />
              <span className="text-xs text-slate-600 font-medium">
                {outstandingBalance > 0 ? "Payment Required" : "Account Settled"}
              </span>
            </div>
          </div>

          {/* Total Paid Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Total Paid (Portal)
              </span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-2xl font-condensed font-bold tracking-tight text-slate-800">
                  ₹{invoices.reduce((acc, inv) => acc + inv.paidAmount, 0).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-[color:var(--primary-dark)] font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              <span>Verified Settlements</span>
            </div>
          </div>

          {/* Pending Bills Counter */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Pending Invoices
              </span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-2xl font-condensed font-bold tracking-tight text-slate-800">
                  {pendingInvoices.length}
                </span>
              </div>
            </div>
            <div className="mt-4 text-xs text-slate-600 font-medium">
              {pendingInvoices.some(i => i.paymentStatus === "Overdue") ? (
                <span className="text-red-600 font-bold flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  Contains Overdue Bills
                </span>
              ) : (
                <span>Within credit limits</span>
              )}
            </div>
          </div>

          {/* Refund Status Counter */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Refund Requests
              </span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-2xl font-condensed font-bold tracking-tight text-slate-800">
                  {refunds.length}
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs text-blue-600 font-semibold">
              <RefreshCcw className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: "8s" }} />
              <span>{refunds.filter(r => r.status === "Processing").length} Active Refunds</span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* TABS NAVIGATION                                              */}
      {/* ============================================================ */}
      <div className="container-page mt-12">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200">
          {/* Tab Buttons */}
          <div className="flex flex-wrap gap-1.5 -mb-px">
            {[
              { id: "pending", label: "Pending Payments", icon: AlertCircle, badge: pendingInvoices.length },
              { id: "paid", label: "Paid Invoices", icon: CheckCircle2, badge: paidInvoices.length },
              { id: "refunds", label: "Refund Status", icon: RefreshCcw, badge: refunds.length },
              { id: "history", label: "Transaction History", icon: History, badge: transactions.length },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 py-3 px-4 font-display text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                    isActive
                      ? "border-[color:var(--primary)] text-[color:var(--primary)] bg-white/70 rounded-t-xl"
                      : "border-transparent text-muted-foreground hover:text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.badge > 0 && (
                    <span
                      className={`ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                        isActive
                          ? "bg-[color:var(--primary)] text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider py-2">
            Customer ID: {user?.customerId}
          </span>
        </div>

        {/* ============================================================ */}
        {/* TAB CONTENTS                                                 */}
        {/* ============================================================ */}
        <div className="mt-8">
          
          {/* PENDING PAYMENTS TAB */}
          {activeTab === "pending" && (
            <div>
              {pendingInvoices.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center max-w-2xl mx-auto shadow-sm">
                  <div className="h-14 w-14 rounded-full bg-green-50 text-[color:var(--primary)] grid place-items-center mx-auto mb-4 border border-green-100">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-800 uppercase tracking-wide">
                    All Settled!
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                    You have no outstanding payments at this moment. Excellent! Any new cylinder bookings or connection bills will show up here dynamically.
                  </p>
                  <Link
                    to="/ecofuel-cylinders"
                    className="btn-primary btn-primary-hover mt-6 inline-flex items-center gap-2"
                  >
                    <span>Book a Cylinder</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {pendingInvoices.map((inv) => {
                    const isOverdue = inv.paymentStatus === "Overdue";
                    return (
                      <div
                        key={inv.invoiceNumber}
                        className={`bg-white rounded-2xl border ${
                          isOverdue ? "border-red-200 bg-red-50/10" : "border-slate-200/80"
                        } shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow`}
                      >
                        {/* Header Status */}
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
                          <div className="flex items-center gap-2">
                            <span className="font-display font-extrabold text-xs text-slate-800 uppercase tracking-wider">
                              Invoice: {inv.invoiceNumber}
                            </span>
                            {isOverdue && (
                              <span className="bg-red-100 text-red-700 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border border-red-200 animate-pulse">
                                Overdue
                              </span>
                            )}
                          </div>
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
                              inv.paymentStatus === "Pending"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-red-50 text-red-700 border-red-200"
                            }`}
                          >
                            {inv.paymentStatus}
                          </span>
                        </div>

                        {/* Invoice Metadata */}
                        <div className="p-5 flex-1 space-y-4">
                          <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 text-xs">
                            <div>
                              <span className="text-muted-foreground font-medium block">Order Number</span>
                              <span className="font-semibold text-slate-800">{inv.orderNumber}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground font-medium block">Customer Name</span>
                              <span className="font-semibold text-slate-800 truncate block">{inv.customerInfo.name}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground font-medium block">Invoice Date</span>
                              <span className="font-semibold text-slate-800">{inv.invoiceDate}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground font-medium block">Due Date</span>
                              <span className={`font-bold ${isOverdue ? "text-red-600" : "text-slate-800"}`}>
                                {inv.dueDate}
                              </span>
                            </div>
                          </div>

                          <div className="h-px bg-slate-100 my-4" />

                          {/* Financials Summary */}
                          <div className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-50 rounded-xl border border-slate-100">
                            <div>
                              <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                                Total
                              </span>
                              <span className="font-display text-sm font-bold text-slate-700">
                                ₹{inv.totalAmount.toFixed(0)}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                                Paid
                              </span>
                              <span className="font-display text-sm font-bold text-green-600">
                                ₹{inv.paidAmount.toFixed(0)}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                                Balance
                              </span>
                              <span className="font-display text-sm font-extrabold text-amber-600">
                                ₹{inv.outstandingAmount.toFixed(0)}
                              </span>
                            </div>
                          </div>

                          {/* Supported Payment Logos */}
                          <div className="pt-2">
                            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block mb-1.5">
                              Supported Payment Methods
                            </span>
                            <div className="flex flex-wrap gap-2 text-[10px] font-semibold text-slate-600">
                              <span className="px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200">UPI</span>
                              <span className="px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200">Card</span>
                              <span className="px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200">Net Banking</span>
                              <span className="px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200">COD / COD Cash</span>
                              <span className="px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200">Bank Transfer</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/30 grid grid-cols-2 gap-3">
                          <button
                            onClick={() => handleInvoiceClick(inv)}
                            className="inline-flex items-center justify-center border-2 border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            <FileText className="h-3.5 w-3.5 shrink-0 mr-1.5 text-slate-500" />
                            <span>View Invoice</span>
                          </button>
                          <button
                            onClick={() => handleOpenCheckout("single", inv)}
                            className="inline-flex items-center justify-center bg-[color:var(--primary)] hover:bg-[color:var(--primary-dark)] text-white px-4 py-2.5 rounded-xl font-display text-xs font-bold uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
                          >
                            <CreditCard className="h-3.5 w-3.5 shrink-0 mr-1.5" />
                            <span>Pay Now</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PAID INVOICES TAB */}
          {activeTab === "paid" && (
            <div>
              {paidInvoices.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center max-w-2xl mx-auto shadow-sm">
                  <div className="h-14 w-14 rounded-full bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-4">
                    <FileText className="h-6 w-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-800 uppercase tracking-wide">
                    No Paid Invoices
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                    Once you complete a transaction, the paid receipt and downloadable invoice will be cataloged here for GST compliance.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {paidInvoices.map((inv) => (
                    <div
                      key={inv.invoiceNumber}
                      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
                    >
                      {/* Header Status */}
                      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
                        <span className="font-display font-extrabold text-xs text-slate-800 uppercase tracking-wider">
                          Invoice: {inv.invoiceNumber}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border bg-green-50 text-green-700 border-green-200">
                          <Check className="h-3 w-3 mr-1" />
                          Paid
                        </span>
                      </div>

                      {/* Content */}
                      <div className="p-5 flex-1 space-y-4">
                        <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 text-xs">
                          <div>
                            <span className="text-muted-foreground font-medium block">Order Number</span>
                            <span className="font-semibold text-slate-800">{inv.orderNumber}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground font-medium block">Customer Name</span>
                            <span className="font-semibold text-slate-800 truncate block">{inv.customerInfo.name}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground font-medium block">Invoice Date</span>
                            <span className="font-semibold text-slate-800">{inv.invoiceDate}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground font-medium block">Paid Date</span>
                            <span className="font-semibold text-slate-800">
                              {inv.invoiceDate} {/* Assume same date for simplicity */}
                            </span>
                          </div>
                        </div>

                        <div className="h-px bg-slate-100 my-4" />

                        {/* Totals */}
                        <div className="flex justify-between items-center py-2 px-4 bg-green-50/30 rounded-xl border border-green-100/50">
                          <span className="text-xs font-semibold text-slate-700">Total Amount Settled</span>
                          <span className="font-display text-sm font-extrabold text-green-700">
                            ₹{inv.totalAmount.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/30 grid grid-cols-2 gap-3">
                        <button
                          onClick={() => handleInvoiceClick(inv)}
                          className="inline-flex items-center justify-center border-2 border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0 mr-1.5 text-slate-500" />
                          <span>View Invoice</span>
                        </button>
                        <button
                          onClick={() => handleDownloadInvoiceTXT(inv)}
                          className="inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0 mr-1.5 text-slate-500" />
                          <span>Save Invoice</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* REFUNDS TAB */}
          {activeTab === "refunds" && (
            <div>
              {refunds.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center max-w-2xl mx-auto shadow-sm">
                  <div className="h-14 w-14 rounded-full bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-4">
                    <RefreshCcw className="h-6 w-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-800 uppercase tracking-wide">
                    No Refunds Registered
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                    If you cancel a booking or qualify for a cylinder deposit refund, processing updates will be tracked in real-time in this tab.
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                          <th className="py-4 px-6">Refund ID</th>
                          <th className="py-4 px-6">Invoice Number</th>
                          <th className="py-4 px-6">Date</th>
                          <th className="py-4 px-6">Reason</th>
                          <th className="py-4 px-6">Amount</th>
                          <th className="py-4 px-6 text-right">Refund Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {refunds.map((ref) => (
                          <tr key={ref.refundId} className="hover:bg-slate-50/50">
                            <td className="py-4 px-6 font-semibold text-slate-800">{ref.refundId}</td>
                            <td className="py-4 px-6 text-slate-600">{ref.invoiceNumber}</td>
                            <td className="py-4 px-6 text-slate-500">
                              {new Date(ref.refundDate).toLocaleDateString("en-IN")}
                            </td>
                            <td className="py-4 px-6 text-slate-600 max-w-xs truncate">{ref.reason}</td>
                            <td className="py-4 px-6 font-semibold text-slate-800">
                              ₹{ref.amount.toLocaleString("en-IN")}
                            </td>
                            <td className="py-4 px-6 text-right">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                  ref.status === "Completed"
                                    ? "bg-green-50 text-green-700 border-green-200"
                                    : ref.status === "Processing"
                                    ? "bg-blue-50 text-blue-700 border-blue-200"
                                    : "bg-red-50 text-red-700 border-red-200"
                                }`}
                              >
                                {ref.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TRANSACTION HISTORY TAB */}
          {activeTab === "history" && (
            <div>
              {transactions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center max-w-2xl mx-auto shadow-sm">
                  <div className="h-14 w-14 rounded-full bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-4">
                    <History className="h-6 w-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-800 uppercase tracking-wide">
                    No Transaction Logs
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                    Make dynamic portal payments using Credit Cards, UPI, or Net Banking to populate transaction ledger logs.
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                          <th className="py-4 px-6">Transaction ID</th>
                          <th className="py-4 px-6">Reference No</th>
                          <th className="py-4 px-6">Invoice Number</th>
                          <th className="py-4 px-6">Method</th>
                          <th className="py-4 px-6">Date</th>
                          <th className="py-4 px-6">Amount</th>
                          <th className="py-4 px-6 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {transactions.map((tx) => (
                          <tr key={tx.transactionId} className="hover:bg-slate-50/50">
                            <td className="py-4 px-6 font-semibold text-slate-800">{tx.transactionId}</td>
                            <td className="py-4 px-6 text-slate-500 font-mono">{tx.referenceNumber}</td>
                            <td className="py-4 px-6 text-slate-600 font-semibold">{tx.invoiceNumber}</td>
                            <td className="py-4 px-6 text-slate-600">{tx.paymentMethod}</td>
                            <td className="py-4 px-6 text-slate-500">
                              {new Date(tx.transactionDate).toLocaleString("en-IN", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </td>
                            <td className="py-4 px-6 font-semibold text-slate-800">
                              ₹{tx.amount.toLocaleString("en-IN")}
                            </td>
                            <td className="py-4 px-6 text-right">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border bg-green-50 text-green-700 border-green-200">
                                {tx.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* ============================================================ */}
      {/* GST TAX INVOICE VISUALIZER MODAL                              */}
      {/* ============================================================ */}
      {showInvoiceModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white w-full max-w-[850px] rounded-2xl shadow-2xl overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col">
            
            {/* Modal Navigation Control Header (Hidden during printing) */}
            <div className="print:hidden px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[color:var(--primary-dark)]" />
                <h3 className="font-display font-extrabold text-sm text-slate-800 uppercase tracking-wide">
                  GST-Compliant Tax Invoice
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center bg-[color:var(--primary)] hover:bg-[color:var(--primary-dark)] text-white px-3.5 py-1.5 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Printer className="h-4 w-4 mr-1.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  onClick={() => setShowInvoiceModal(false)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3.5 py-1.5 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Print Container Wrapper */}
            <div className="flex-1 overflow-y-auto p-8 bg-white" id="printable-invoice-area">
              
              <style dangerouslySetInnerHTML={{__html: `
                @media print {
                  body * {
                    visibility: hidden;
                  }
                  #printable-invoice-area, #printable-invoice-area * {
                    visibility: visible;
                  }
                  #printable-invoice-area {
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: 100% !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    box-shadow: none !important;
                    border: none !important;
                  }
                  .print\\:hidden {
                    display: none !important;
                  }
                }
              `}} />

              {/* Invoice Layout */}
              <div className="space-y-6">
                
                {/* 1. Logo & Tax Invoice Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pb-6 border-b border-slate-200">
                  <div className="space-y-3">
                    {/* CSS Custom Green Logo representing Aazhyorin */}
                    <div className="flex items-center gap-2">
                      <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-green-600 to-emerald-800 grid place-items-center text-white shadow-sm border border-green-700">
                        <span className="font-display font-extrabold text-base tracking-tighter">Az</span>
                      </div>
                      <span className="font-display font-extrabold text-slate-800 text-lg uppercase tracking-wide">
                        Aazhyorin Cleantech
                      </span>
                    </div>
                    <div className="text-slate-500 text-[11px] leading-relaxed max-w-[280px]">
                      <p className="font-bold text-slate-700">{selectedInvoice.companyInfo.name}</p>
                      <p>{selectedInvoice.companyInfo.address}</p>
                      <p>Phone: {selectedInvoice.companyInfo.phone}</p>
                      <p>Email: {selectedInvoice.companyInfo.email}</p>
                      <p className="font-bold text-slate-800 mt-1">GSTIN: {selectedInvoice.companyInfo.gstNumber}</p>
                    </div>
                  </div>

                  <div className="sm:text-right space-y-2 w-full sm:w-auto">
                    <h2 className="font-condensed font-extrabold text-2xl tracking-wide text-slate-800 uppercase">
                      TAX INVOICE
                    </h2>
                    <div className="inline-grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-600 sm:text-right">
                      <span className="font-medium text-slate-400">Invoice Number:</span>
                      <span className="font-bold text-slate-800">{selectedInvoice.invoiceNumber}</span>
                      <span className="font-medium text-slate-400">Invoice Date:</span>
                      <span className="font-semibold text-slate-800">{selectedInvoice.invoiceDate}</span>
                      <span className="font-medium text-slate-400">Due Date:</span>
                      <span className="font-bold text-slate-800">{selectedInvoice.dueDate}</span>
                      <span className="font-medium text-slate-400">Order Number:</span>
                      <span className="font-semibold text-slate-800">{selectedInvoice.orderNumber}</span>
                      <span className="font-medium text-slate-400">Payment Terms:</span>
                      <span className="font-semibold text-slate-800">{selectedInvoice.paymentTerms}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Customer & Address details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-2">
                      Bill To:
                    </span>
                    <div className="text-xs text-slate-700 space-y-1">
                      <p className="font-bold text-slate-900">{selectedInvoice.customerInfo.name}</p>
                      <p className="text-slate-500 font-semibold">Customer ID: {selectedInvoice.customerInfo.customerId}</p>
                      <p className="leading-relaxed">{selectedInvoice.customerInfo.billingAddress}</p>
                      <p>Mobile: {selectedInvoice.customerInfo.contactNumber}</p>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-2">
                      Ship / Deliver To:
                    </span>
                    <div className="text-xs text-slate-700 space-y-1">
                      <p className="font-bold text-slate-900">{selectedInvoice.customerInfo.name}</p>
                      <p className="leading-relaxed">{selectedInvoice.customerInfo.deliveryAddress}</p>
                      <p>Mobile: {selectedInvoice.customerInfo.contactNumber}</p>
                      <p className="font-bold text-slate-800 mt-1">
                        GSTIN: {selectedInvoice.customerInfo.gstNumber || "N/A - Retail Consumer"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3. Products Table */}
                <div className="overflow-hidden border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-800 text-white font-bold uppercase text-[9px] tracking-wider divide-x divide-slate-700">
                        <th className="py-3 px-4">Item Details</th>
                        <th className="py-3 px-3 text-center w-12">Qty</th>
                        <th className="py-3 px-3 text-right w-24">Rate (₹)</th>
                        <th className="py-3 px-3 text-right w-20">Discount</th>
                        <th className="py-3 px-3 text-center w-16">GST %</th>
                        <th className="py-3 px-3 text-right w-20">CGST (9%)</th>
                        <th className="py-3 px-3 text-right w-20">SGST (9%)</th>
                        <th className="py-3 px-4 text-right w-24">Total (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-700">
                      {selectedInvoice.items.map((item, i) => (
                        <tr key={i} className="hover:bg-slate-50/40 divide-x divide-slate-100">
                          <td className="py-3.5 px-4 font-semibold text-slate-900">
                            {item.productName}
                            <span className="block text-[9px] text-slate-400 font-medium mt-0.5">HSN Code: 27111900</span>
                          </td>
                          <td className="py-3.5 px-3 text-center font-bold text-slate-800">{item.quantity}</td>
                          <td className="py-3.5 px-3 text-right text-slate-600">
                            ₹{item.unitPrice.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-3 text-right text-slate-600 font-medium">
                            {item.discount > 0 ? `-₹${item.discount.toFixed(2)}` : "₹0.00"}
                          </td>
                          <td className="py-3.5 px-3 text-center text-slate-500 font-bold">18%</td>
                          <td className="py-3.5 px-3 text-right text-slate-600">
                            ₹{item.cgstAmount.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-3 text-right text-slate-600">
                            ₹{item.sgstAmount.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                            ₹{item.total.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* 4. Invoice Calculation Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                  {/* Terms / QR code */}
                  <div className="flex flex-col justify-between space-y-4">
                    <div className="flex items-start gap-4">
                      {/* Interactive CSS simulated QR Code */}
                      <div className="h-24 w-24 border border-slate-200 p-1.5 bg-white rounded-xl shadow-sm shrink-0 flex flex-col justify-between items-center">
                        <QrCode className="h-full w-full text-slate-800" />
                        <span className="text-[7px] text-slate-400 font-bold uppercase tracking-wider">Scan to Pay</span>
                      </div>
                      <div className="text-[10px] text-slate-500 space-y-1">
                        <p className="font-bold text-slate-700">UPI Instant Settlement QR</p>
                        <p>UPI ID: pay@aazhyorin</p>
                        <p className="leading-normal">Scan with GPay, PhonePe, Paytm, or BHIM UPI to settle billing transactions instantly.</p>
                      </div>
                    </div>
                    <div className="text-[9px] text-slate-400 space-y-1 leading-relaxed border-t border-slate-100 pt-3">
                      <p className="font-bold text-slate-500 uppercase tracking-wide">Terms & Conditions</p>
                      <p>1. All payments are strictly subject to terms detailed in client contract schedules.</p>
                      <p>2. Cylinder deposits are fully refundable upon return of cylinders in standard inspectable condition.</p>
                      <p>3. Disputes, if any, subject exclusively to Coimbatore jurisdiction courts.</p>
                    </div>
                  </div>

                  {/* Calculations breakdown */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-150 text-xs space-y-2.5">
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal (Taxable Value):</span>
                      <span className="font-semibold text-slate-800">₹{selectedInvoice.subtotal.toFixed(2)}</span>
                    </div>
                    {selectedInvoice.discountTotal > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Scheme Discount:</span>
                        <span className="font-semibold">-₹{selectedInvoice.discountTotal.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-500">
                      <span>Central GST (CGST @ 9%):</span>
                      <span className="font-semibold text-slate-800">₹{selectedInvoice.cgstTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>State GST (SGST @ 9%):</span>
                      <span className="font-semibold text-slate-800">₹{selectedInvoice.sgstTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Doorstep Delivery Charges:</span>
                      <span className="font-semibold text-slate-800">
                        {selectedInvoice.deliveryCharges > 0
                          ? `₹${selectedInvoice.deliveryCharges.toFixed(2)}`
                          : "₹0.00 (Free)"}
                      </span>
                    </div>
                    <div className="h-px bg-slate-200 my-2" />
                    
                    <div className="flex justify-between text-sm font-extrabold text-slate-900">
                      <span>Total Amount (Net):</span>
                      <span>₹{selectedInvoice.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-green-700 font-semibold">
                      <span>Total Paid Amount:</span>
                      <span>₹{selectedInvoice.paidAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-amber-700 font-extrabold bg-amber-50 p-1.5 rounded-lg border border-amber-100">
                      <span>Outstanding Balance:</span>
                      <span>₹{selectedInvoice.outstandingAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* 5. Footer Sign & Support Contacts */}
                <div className="flex flex-col sm:flex-row justify-between items-end gap-6 pt-10 border-t border-slate-200">
                  <div className="text-[10px] text-slate-500 space-y-1.5">
                    <p className="font-bold text-slate-700">Need support regarding this billing statement?</p>
                    <div className="flex flex-col gap-1">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3 text-slate-400" /> support@aazhyorin.com
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3 text-slate-400" /> 1800-419-7221 (Toll-Free)
                      </span>
                    </div>
                  </div>

                  <div className="text-center space-y-1.5 w-full sm:w-auto self-end">
                    <div className="h-10 flex items-center justify-center font-cursive text-slate-700 text-sm font-semibold select-none pr-4">
                      {/* Beautiful handwritten style mock signature */}
                      <span style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }} className="border-b border-slate-300 pb-1.5 px-4 font-bold text-slate-600">
                        K. Subramanian
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">
                      Authorized Signatory
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SECURE CHECKOUT PAYMENT GATEWAY MODAL                          */}
      {/* ============================================================ */}
      {showCheckoutModal && checkoutTarget && (
        <CheckoutGatewayModal
          target={checkoutTarget}
          onClose={() => {
            setShowCheckoutModal(false);
            setCheckoutTarget(null);
          }}
          onSuccess={() => {
            refreshData();
            setShowCheckoutModal(false);
            setCheckoutTarget(null);
            if (redirectOnSuccess) {
              navigate({ to: redirectOnSuccess });
            }
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Checkout Gateway Sub-Component                                    */
/* ------------------------------------------------------------------ */

interface CheckoutGatewayModalProps {
  target: { type: "single" | "all"; invoice?: Invoice };
  onClose: () => void;
  onSuccess: () => void;
}

function CheckoutGatewayModal({ target, onClose, onSuccess }: CheckoutGatewayModalProps) {
  const [step, setStep] = useState<"method" | "details" | "processing" | "success">("method");
  const [method, setMethod] = useState<
    "upi" | "card" | "netbanking" | "wallet" | "cash" | "cod" | "banktransfer"
  >("upi");

  // Form states
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [bank, setBank] = useState("");
  const [wallet, setWallet] = useState("");

  // Loading animation state messages
  const [loaderMessage, setLoaderMessage] = useState("Initiating secure connection...");
  const [txDetails, setTxDetails] = useState<Transaction | null>(null);

  // Compute payment amount
  const payAmount =
    target.type === "single"
      ? target.invoice!.outstandingAmount
      : getOutstandingBalance();

  const handleNext = () => {
    if (step === "method") {
      // direct transitions for cash, cod, bank transfer
      if (method === "cash" || method === "cod" || method === "banktransfer") {
        triggerPayment();
      } else {
        setStep("details");
      }
    } else if (step === "details") {
      // Validate inputs
      if (method === "upi") {
        if (!upiId || !upiId.includes("@")) {
          toast.error("Please enter a valid UPI ID (e.g., name@okaxis).");
          return;
        }
      } else if (method === "card") {
        const cleanCard = cardNumber.replace(/\s+/g, "");
        if (cleanCard.length < 15 || cleanCard.length > 19) {
          toast.error("Please enter a valid Card Number.");
          return;
        }
        if (!cardExpiry || !cardExpiry.includes("/")) {
          toast.error("Please enter expiry date (MM/YY).");
          return;
        }
        if (cardCvv.length < 3 || cardCvv.length > 4) {
          toast.error("Please enter a valid 3-4 digit CVV.");
          return;
        }
      } else if (method === "netbanking") {
        if (!bank) {
          toast.error("Please select a bank.");
          return;
        }
      } else if (method === "wallet") {
        if (!wallet) {
          toast.error("Please select a digital wallet.");
          return;
        }
      }
      triggerPayment();
    }
  };

  const triggerPayment = () => {
    setStep("processing");
    
    // Animate secure load states
    const messages = [
      "Contacting secure payment nodes...",
      "Validating credential encryption...",
      "Awaiting merchant gateway handshake...",
      "Authorizing ledger entry...",
    ];

    let msgIndex = 0;
    const interval = setInterval(() => {
      if (msgIndex < messages.length) {
        setLoaderMessage(messages[msgIndex]);
        msgIndex++;
      }
    }, 800);

    setTimeout(() => {
      clearInterval(interval);
      
      // Call API
      let tx: Transaction | undefined;
      const methodName = getMethodLabel();
      
      if (target.type === "single") {
        const res = payInvoice(target.invoice!.invoiceNumber, methodName);
        if (res.success && res.transaction) {
          tx = res.transaction;
        }
      } else {
        const res = payOutstandingBalance(methodName);
        if (res.success && res.transactions.length > 0) {
          tx = res.transactions[0]; // grab first transaction for confirmation layout
        }
      }

      if (tx) {
        setTxDetails(tx);
        setStep("success");
        toast.success("Payment completed successfully!");
      } else {
        toast.error("An error occurred while processing the payment.");
        onClose();
      }
    }, 3500);
  };

  const getMethodLabel = () => {
    switch (method) {
      case "upi":
        return `UPI (${upiId || "GPay"})`;
      case "card":
        return `Card (ends in ${cardNumber.slice(-4) || "4321"})`;
      case "netbanking":
        return `Net Banking (${bank})`;
      case "wallet":
        return `Wallet (${wallet})`;
      case "cash":
        return "Cash payment";
      case "cod":
        return "Cash on Delivery";
      case "banktransfer":
        return "Bank Transfer";
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white w-full max-w-[460px] rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        
        {/* Header (Hide in processing/success) */}
        {step !== "processing" && step !== "success" && (
          <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-display font-extrabold text-[13px] text-slate-800 uppercase tracking-wide">
                Secure Checkout Gateway
              </h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">Secure 256-bit SSL Connection</p>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 text-xs font-bold uppercase tracking-wider"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Modal content */}
        <div className="p-6">
          
          {/* STEP 1: SELECT PAYMENT METHOD */}
          {step === "method" && (
            <div className="space-y-5">
              <div className="text-center py-2 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-muted-foreground font-bold uppercase block tracking-wider">
                  Amount Payable
                </span>
                <span className="font-display text-2xl font-extrabold text-slate-800">
                  ₹{payAmount.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="space-y-2.5">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                  Select payment instrument
                </span>

                {/* Instrument selectors */}
                <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-1">
                  {[
                    { id: "upi", label: "UPI (GPay / PhonePe / Paytm)", icon: QrCode, desc: "Instant checkout using UPI" },
                    { id: "card", label: "Credit Card / Debit Card", icon: CreditCard, desc: "Visa, Mastercard, RuPay, Amex" },
                    { id: "netbanking", label: "Net Banking", icon: Building2, desc: "Pay directly from your bank account" },
                    { id: "wallet", label: "Digital Wallets", icon: Wallet, desc: "Paytm Wallet, Amazon Pay, PhonePe Wallet" },
                    { id: "cod", label: "Cash on Delivery (COD)", icon: Truck, desc: "Pay when cylinder is delivered" },
                    { id: "banktransfer", label: "Direct Bank Transfer", icon: Banknote, desc: "IMPS / NEFT / RTGS transfer details" },
                    { id: "cash", label: "Cash (Office counter)", icon: Banknote, desc: "Walk-in cash receipt payment" },
                  ].map((inst) => {
                    const Icon = inst.icon;
                    const isSelected = method === inst.id;
                    return (
                      <button
                        key={inst.id}
                        onClick={() => setMethod(inst.id as any)}
                        className={`flex items-center gap-3.5 p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[color:var(--primary)]/5 border-[color:var(--primary)] text-[color:var(--primary)] shadow-sm"
                            : "border-slate-200 hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <div
                          className={`h-9 w-9 rounded-xl grid place-items-center ${
                            isSelected ? "bg-[color:var(--primary)] text-white" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">{inst.label}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{inst.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Secure Checkout Indicator */}
              <div className="flex items-center justify-center gap-1.5 text-green-700 font-semibold text-[10px] bg-green-50 p-2.5 rounded-xl border border-green-100">
                <Lock className="h-3.5 w-3.5" />
                <span>PCI-DSS Compliant Secure Gateway Connection</span>
              </div>

              <button
                onClick={handleNext}
                className="w-full bg-[color:var(--primary)] hover:bg-[color:var(--primary-dark)] text-white py-3 rounded-2xl font-display text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Continue</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* STEP 2: FILL INSTRUMENT DETAILS */}
          {step === "details" && (
            <div className="space-y-5">
              
              {/* UPI Form */}
              {method === "upi" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1.5">
                      Enter UPI Address
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="username@bank"
                      className="w-full h-11 px-4 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[color:var(--primary)]"
                    />
                    <p className="text-[9px] text-slate-400 mt-1 leading-normal">
                      Acceptable handles include: @okaxis, @okhdfcbank, @okicici, @paytm, @ybl etc. A collect request notification will be sent.
                    </p>
                  </div>
                </div>
              )}

              {/* Card Form */}
              {method === "card" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1.5">
                      Card Number
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4111 2222 3333 4444"
                      maxLength={19}
                      className="w-full h-11 px-4 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[color:var(--primary)]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1.5">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="w-full h-11 px-4 text-center text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[color:var(--primary)]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1.5">
                        CVV / CVC
                      </label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="•••"
                        maxLength={4}
                        className="w-full h-11 px-4 text-center text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[color:var(--primary)]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Net banking Form */}
              {method === "netbanking" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1.5">
                      Select Your Bank
                    </label>
                    <select
                      value={bank}
                      onChange={(e) => setBank(e.target.value)}
                      className="w-full h-11 px-4 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[color:var(--primary)]"
                    >
                      <option value="">-- Choose Bank --</option>
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="State Bank of India">State Bank of India (SBI)</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Wallet Form */}
              {method === "wallet" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1.5">
                      Select Digital Wallet
                    </label>
                    <select
                      value={wallet}
                      onChange={(e) => setWallet(e.target.value)}
                      className="w-full h-11 px-4 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[color:var(--primary)]"
                    >
                      <option value="">-- Choose Wallet --</option>
                      <option value="Paytm Wallet">Paytm Wallet</option>
                      <option value="Amazon Pay">Amazon Pay</option>
                      <option value="PhonePe Wallet">PhonePe Wallet</option>
                      <option value="MobiKwik">MobiKwik</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => setStep("method")}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-2xl font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handleNext}
                  className="bg-[color:var(--primary)] hover:bg-[color:var(--primary-dark)] text-white py-3 rounded-2xl font-display text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span>Authorize</span>
                  <ShieldCheck className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PROCESSING STATE */}
          {step === "processing" && (
            <div className="py-10 text-center space-y-6">
              <div className="relative h-16 w-16 mx-auto">
                {/* Modern nested loaders */}
                <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
                <div className="absolute inset-0 rounded-full border-4 border-[color:var(--primary)] border-t-transparent animate-spin" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-display font-extrabold text-sm text-slate-800 uppercase tracking-wide">
                  Securing Transaction
                </h4>
                <p className="text-xs text-muted-foreground transition-all duration-300 font-semibold animate-pulse">
                  {loaderMessage}
                </p>
              </div>
              <p className="text-[10px] text-slate-400 max-w-[260px] mx-auto leading-relaxed">
                Do not refresh this screen or click the browser's back navigation button. Your payment session is highly secure.
              </p>
            </div>
          )}

          {/* STEP 4: SUCCESS STATE */}
          {step === "success" && txDetails && (
            <div className="text-center py-4 space-y-6">
              {/* Success Tick Animation */}
              <div className="h-16 w-16 rounded-full bg-green-50 text-[color:var(--primary)] border border-green-150 grid place-items-center mx-auto shadow-sm">
                <Check className="h-7 w-7 animate-bounce" />
              </div>

              <div className="space-y-1">
                <h4 className="font-display font-extrabold text-base text-slate-800 uppercase tracking-wide">
                  Payment Successful!
                </h4>
                <p className="text-xs text-muted-foreground font-medium">
                  Reference: {txDetails.referenceNumber}
                </p>
              </div>

              {/* Settlement stats */}
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs space-y-2 max-w-[320px] mx-auto text-left">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Invoice reference:</span>
                  <span className="font-bold text-slate-800">{txDetails.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Payment method:</span>
                  <span className="font-semibold text-slate-700">{txDetails.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Date & Time:</span>
                  <span className="font-semibold text-slate-700">
                    {new Date(txDetails.transactionDate).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="h-px bg-slate-200 my-2" />
                <div className="flex justify-between text-sm font-extrabold text-slate-900">
                  <span>Amount Settled:</span>
                  <span>₹{txDetails.amount.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Virtual Account Bank Transfer Instructions */}
              {method === "banktransfer" && (
                <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl text-left text-[11px] leading-relaxed max-w-[320px] mx-auto text-blue-800 space-y-2">
                  <span className="font-bold flex items-center gap-1 text-xs">
                    <Info className="h-4 w-4 shrink-0" /> Wire Transfer Account details
                  </span>
                  <p>Please initiate transfer to the virtual accounts node below. Invoice status registers "Paid" upon banking confirmation.</p>
                  <div className="space-y-1 pt-1 font-mono text-[10px]">
                    <p><strong>Beneficiary:</strong> Aazhyorin Cleantech Pvt Ltd</p>
                    <p><strong>Bank Name:</strong> ICICI Bank Limited</p>
                    <p><strong>Account:</strong> AZH93057193</p>
                    <p><strong>IFSC Code:</strong> ICIC0000104</p>
                  </div>
                </div>
              )}

              <button
                onClick={onSuccess}
                className="w-full bg-[color:var(--primary)] hover:bg-[color:var(--primary-dark)] text-white py-3 rounded-2xl font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
