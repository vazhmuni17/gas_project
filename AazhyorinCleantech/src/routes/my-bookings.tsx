import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Package,
  Calendar,
  CheckCircle2,
  Truck,
  XCircle,
  Download,
  Flame,
  ArrowRight,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { websiteApi } from "@/lib/api";
import { generateReferenceId } from "@/lib/reference";
import type { Booking } from "@/lib/gas-connection";

export const Route = createFileRoute("/my-bookings")({
  head: () => ({
    meta: [
      { title: "My Bookings — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "View your EcoFuel cylinder booking history, track delivery status, cancel bookings, and download receipts.",
      },
    ],
  }),
  component: MyBookingsPage,
});

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

function MyBookingsPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [filterService, setFilterService] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  // Report Issue / Complaint modal state
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportBooking, setReportBooking] = useState<any | null>(null);
  const [reportName, setReportName] = useState('');
  const [reportEmail, setReportEmail] = useState('');
  const [reportPhone, setReportPhone] = useState('');
  const [reportSubject, setReportSubject] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);

  // Auth redirect + fetch bookings
  useEffect(() => {
    setMounted(true);
    const storedUser = localStorage.getItem("aazhyorin_auth_user");
    if (!storedUser) {
      toast.info("Please login to view your bookings.");
      navigate({
        to: "/login",
        search: { redirect: "/my-bookings" },
      });
      return;
    }

    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const customerId = parsedUser?.customerId || parsedUser?.id;
    const userEmail = parsedUser?.email;
    const userPhone = parsedUser?.phone || parsedUser?.mobile || parsedUser?.mobileNumber;
    if (!customerId && !userEmail && !userPhone) {
      setLoading(false);
      return;
    }

    // Fetch cylinder bookings, pickups, connection applications, and support tickets, then combine
    Promise.all([
      websiteApi.getBookings(customerId || userEmail).catch((e) => {
        console.error('Failed to load cylinder bookings', e);
        return [] as any[];
      }),
      websiteApi.getPickups(customerId || userEmail).catch((e) => {
        console.error('Failed to load pickups', e);
        return [] as any[];
      }),
      websiteApi.getConnections().catch((e) => {
        console.error('Failed to load connections', e);
        return [] as any[];
      }),
      websiteApi.getSupportTickets({ customerId, email: userEmail, phone: userPhone }).catch((e) => {
        console.error('Failed to load support tickets', e);
        return [] as any[];
      }),
    ])
      .then(([cylinders, pickups, connections, backendTickets]) => {
        // Filter connections by email when possible
        const filteredConnections = Array.isArray(connections)
          ? connections.filter((c: any) => (userEmail ? c.email === userEmail : true))
          : [];

        // Normalize into a unified bookings array with a `service` field
        const normalizedCylinders = (cylinders || []).map((c: any) => ({
          id: c.bookingId || c.id,
          service: 'Cylinder',
          raw: c,
          createdAt: c.createdAt || c.createdAt,
        }));

        const normalizedPickups = (pickups || []).map((p: any) => ({
          id: p.pickupNumber || p.id,
          service: 'Pickup',
          raw: p,
          createdAt: p.createdAt || p.scheduledDate || p.createdAt,
        }));

        const normalizedConnections = (filteredConnections || []).map((a: any) => ({
          id: a.applicationNumber || a.id,
          service: 'Connection',
          raw: a,
          createdAt: a.createdAt || a.submittedAt,
        }));

        // Filter backend tickets for this user if returned
        const userTickets = Array.isArray(backendTickets)
          ? backendTickets.filter((t: any) => {
              if (userEmail && t.email && t.email.toLowerCase() === userEmail.toLowerCase()) return true;
              if (customerId && (t.customerId === customerId || t.id === customerId)) return true;
              if (userPhone && t.phone && (t.phone === userPhone || String(t.phone).replace(/\D/g, '') === String(userPhone).replace(/\D/g, ''))) return true;
              return true; // Endpoint already filtered by customerId/email/phone
            })
          : [];

        // Load mock complaints from localStorage
        const storedMockComplaints: any[] = (() => {
          try {
            const raw = localStorage.getItem('mockComplaints');
            return raw ? JSON.parse(raw) : [];
          } catch (e) {
            return [];
          }
        })();

        // Merge backend tickets and mock complaints so real-time status updates (like IN_PROGRESS / RESOLVED) reflect
        const ticketMap = new Map<string, any>();

        // Add mock complaints first
        storedMockComplaints.forEach((c: any) => {
          const key = c.id || c.backendId || c.subject;
          ticketMap.set(key, {
            id: c.id,
            backendId: c.backendId || c.id,
            service: 'Support',
            raw: {
              ...c,
              status: c.status || 'Open',
              subject: c.subject,
              message: c.message || c.description,
            },
            createdAt: c.createdAt || new Date().toISOString(),
          });
        });

        // Overlay with backend tickets (which have real database status e.g. IN_PROGRESS, RESOLVED)
        userTickets.forEach((t: any) => {
          const rawSt = String(t.status || '').toUpperCase().replace(/ /g, '_');
          const statusFormatted =
            rawSt === 'RESOLVED' ? 'Resolved' :
            rawSt === 'CLOSED' ? 'Closed' :
            (rawSt === 'IN_PROGRESS' || rawSt === 'INPROGRESS') ? 'In Progress' :
            'Open';

          let matchKey = t.ticketNumber || t.id;
          for (const [k, v] of ticketMap.entries()) {
            if (
              v.id === t.ticketNumber ||
              v.id === t.id ||
              v.backendId === t.id ||
              v.raw?.backendId === t.id ||
              (t.ticketNumber && v.id === t.ticketNumber) ||
              (t.subject && v.raw?.subject && v.raw.subject.trim().toLowerCase() === t.subject.trim().toLowerCase())
            ) {
              matchKey = k;
              break;
            }
          }
          ticketMap.set(matchKey, {
            id: t.ticketNumber || t.id,
            backendId: t.id,
            service: 'Support',
            raw: {
              ...t,
              status: statusFormatted,
              subject: t.subject,
              message: t.description || t.message,
            },
            createdAt: t.createdAt || new Date().toISOString(),
          });
        });

        // Keep mockComplaints in localStorage updated with the latest backend status
        try {
          const raw = localStorage.getItem('mockComplaints');
          if (raw) {
            const list = JSON.parse(raw);
            let hasUpdate = false;
            for (const item of list) {
              const matchedTicket = userTickets.find((t: any) =>
                t.ticketNumber === item.id ||
                t.id === item.backendId ||
                t.id === item.id ||
                (t.subject && item.subject && t.subject.trim().toLowerCase() === item.subject.trim().toLowerCase())
              );
              if (matchedTicket) {
                const rawSt = String(matchedTicket.status || '').toUpperCase().replace(/ /g, '_');
                const newSt =
                  rawSt === 'RESOLVED' ? 'Resolved' :
                  rawSt === 'CLOSED' ? 'Closed' :
                  (rawSt === 'IN_PROGRESS' || rawSt === 'INPROGRESS') ? 'In Progress' :
                  'Open';
                if (item.status !== newSt) {
                  item.status = newSt;
                  hasUpdate = true;
                }
              }
            }
            if (hasUpdate) {
              localStorage.setItem('mockComplaints', JSON.stringify(list));
            }
          }
        } catch (_) {}

        const normalizedComplaints = Array.from(ticketMap.values());

        const combined = [...normalizedCylinders, ...normalizedPickups, ...normalizedConnections, ...normalizedComplaints]
          .sort((x: any, y: any) => new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime());

        setBookings(combined as any);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  // Loading state
  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-4 border-[color:var(--primary)] border-t-transparent animate-spin" />
          <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
            Verifying session...
          </span>
        </div>
      </div>
    );
  }

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      await websiteApi.cancelBooking(bookingId);
      setBookings((prev) => prev.map((b: any) => (b.id === bookingId ? { ...b, raw: { ...b.raw, status: 'Cancelled', paymentStatus: 'Refunded' } } : b)));
      toast.success(
        `Booking ${bookingId} has been cancelled. Refund will be processed within 5-7 business days.`,
      );
    } catch (error: any) {
      toast.error(error?.message || 'Unable to cancel booking. Please try again.');
    } finally {
      setCancellingId(null);
    }
  };

  const handleDownloadReceipt = (booking: Booking) => {
    const displayRefId = (booking.bookingId && booking.bookingId.startsWith('AZR-'))
      ? booking.bookingId
      : generateReferenceId('RF');

    const receipt = [
      "═══════════════════════════════════════",
      "       AAZHYORIN CLEANTECH PVT. LTD.",
      "           BOOKING RECEIPT",
      "═══════════════════════════════════════",
      "",
      `Booking ID:        ${displayRefId}`,
      `Date:              ${new Date(booking.createdAt).toLocaleDateString("en-IN")}`,
      `Customer ID:       ${booking.customerId}`,
      `Consumer No:       ${booking.consumerNumber}`,
      "",
      "───────────────────────────────────────",
      "  ORDER DETAILS",
      "───────────────────────────────────────",
      "",
      `Cylinder Type:     ${booking.cylinderType || booking.cylinderSize || 'Standard Refill'}`,
      `Quantity:          ${booking.quantity || 1}`,
      `Delivery Address:  ${booking.deliveryAddress}`,
      `Preferred Date:    ${booking.preferredDate}`,
      `Est. Delivery:     ${booking.estimatedDelivery}`,
      "",
      "───────────────────────────────────────",
      "  STATUS",
      "───────────────────────────────────────",
      "",
      `Booking Status:    ${booking.status}`,
      `Payment Status:    ${booking.paymentStatus}`,
      booking.specialInstructions ? `Instructions:      ${booking.specialInstructions}` : "",
      "",
      "═══════════════════════════════════════",
      "  Thank you for choosing Aazhyorin!",
      "  support@aazhyorin.com | 1800-XXX-XXXX",
      "═══════════════════════════════════════",
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([receipt], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${displayRefId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Receipt downloaded successfully.");
  };

  const normalizeValue = (value: any) => String(value ?? '').trim();

  const getRawStatus = (raw: any) => {
    const status = normalizeValue(raw?.status ?? raw?.applicationStatus ?? raw?.bookingStatus ?? raw?.stageStatus);
    if (!status) return '';

    const normalized = status.toLowerCase();
    if (normalized === 'resolved' || normalized.includes('resolved')) return 'Resolved';
    if (normalized === 'closed' || normalized.includes('closed')) return 'Closed';
    if (normalized === 'in progress' || normalized === 'in_progress' || normalized.includes('in progress') || normalized.includes('in_progress')) return 'In Progress';
    if (normalized === 'open' || normalized.includes('open')) return 'Open';
    if (normalized.includes('payment completed')) return 'Payment Completed';
    if (normalized.includes('payment pending')) return 'Payment Pending';
    if (normalized.includes('connection completed')) return 'Connection Completed';
    if (normalized.includes('approval pending')) return 'Approval Pending';
    if (normalized.includes('documents verification')) return 'Documents Verification';
    if (normalized.includes('under review')) return 'Under Review';
    return status;
  };

  const getRawPaymentStatus = (raw: any, service?: string) => {
    const paymentStatusRaw = raw?.paymentStatus ?? raw?.payment?.paymentStatus ?? raw?.payment?.status ?? raw?.payment;
    const paymentStatus = normalizeValue(paymentStatusRaw);
    if (paymentStatus) {
      const normalized = paymentStatus.toLowerCase();
      if (normalized.includes('completed') || normalized === 'paid') return 'Paid';
      if (normalized.includes('pending')) return 'Pending';
      if (normalized.includes('overdue')) return 'Overdue';
      if (normalized.includes('refunded')) return 'Refunded';
      if (normalized.includes('partially')) return 'Partially Paid';
      return paymentStatus;
    }

    if (service === 'Support') {
      return 'N/A';
    }

    if (service === 'Connection') {
      const status = normalizeValue(raw?.status ?? raw?.applicationStatus ?? raw?.bookingStatus ?? raw?.stageStatus);
      const lower = status.toLowerCase();
      if (lower.includes('payment completed') || lower === 'paid') return 'Paid';
      if (lower.includes('payment pending')) return 'Pending';
      if (lower.includes('approved') || lower.includes('active') || lower.includes('connection completed')) {
        return 'Approved';
      }
      if (lower.includes('submitted') || lower.includes('under review')) return 'Submitted';
      if (lower.includes('rejected') || lower.includes('cancelled')) return 'Rejected';
      return status ? (status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()) : 'Submitted';
    }

    if (service === 'Pickup') {
      return raw?.payoutStatus ? normalizeValue(raw.payoutStatus) : 'Pending';
    }

    return 'Pending';
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      Confirmed: "bg-green-50 text-green-700 border-green-200",
      Delivered: "bg-blue-50 text-blue-700 border-blue-200",
      Completed: "bg-blue-50 text-blue-700 border-blue-200",
      Received: "bg-green-50 text-green-700 border-green-200",
      Submitted: "bg-amber-50 text-amber-700 border-amber-200",
      Pending: "bg-amber-50 text-amber-700 border-amber-200",
      Open: "bg-blue-50 text-blue-700 border-blue-200",
      "In Progress": "bg-amber-100 text-amber-800 border-amber-300",
      Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
      Closed: "bg-slate-50 text-slate-700 border-slate-200",
      "Payment Pending": "bg-amber-50 text-amber-700 border-amber-200",
      "Approval Pending": "bg-amber-50 text-amber-700 border-amber-200",
      "Documents Verification": "bg-amber-50 text-amber-700 border-amber-200",
      "Under Review": "bg-amber-50 text-amber-700 border-amber-200",
      "Payment Completed": "bg-green-50 text-green-700 border-green-200",
      "Connection Completed": "bg-green-50 text-green-700 border-green-200",
      Approved: "bg-green-50 text-green-700 border-green-200",
      Rejected: "bg-rose-50 text-rose-700 border-rose-200",
      Cancelled: "bg-red-50 text-red-700 border-red-200",
    };
    return map[status] || "bg-slate-50 text-slate-600 border-slate-200";
  };

  const paymentBadge = (status: string) => {
    const map: Record<string, string> = {
      Paid: "bg-green-50 text-green-700 border-green-200",
      Pending: "bg-amber-50 text-amber-700 border-amber-200",
      "Partially Paid": "bg-amber-50 text-amber-700 border-amber-200",
      Overdue: "bg-rose-50 text-rose-700 border-rose-200",
      Refunded: "bg-slate-50 text-slate-600 border-slate-200",
      "N/A": "bg-slate-100 text-slate-700 border-slate-200",
      Completed: "bg-green-50 text-green-700 border-green-200",
    };
    return map[status] || "bg-slate-50 text-slate-600 border-slate-200";
  };

  const getBookingSearchText = (b: any) => {
    return [
      b.id,
      b.raw?.cylinderType || b.raw?.cylinderSize,
      b.raw?.wasteCategory,
      b.raw?.typeOfWaste,
      b.raw?.connectionType,
      b.raw?.city,
      b.raw?.subject,
      b.raw?.message,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  };

  const filteredBookings = bookings.filter((b: any) => {
    if (filterService !== 'All' && b.service !== filterService) return false;

    const status = getRawStatus(b.raw);
    if (filterStatus !== 'All' && !status.toLowerCase().includes(filterStatus.toLowerCase())) return false;

    if (fromDate || toDate) {
      const created = b.createdAt ? new Date(b.createdAt) : new Date(b.raw?.createdAt || b.raw?.submittedAt || '');
      if (!isNaN(created.getTime())) {
        if (fromDate && created < new Date(`${fromDate}T00:00:00`)) return false;
        if (toDate && created > new Date(`${toDate}T23:59:59`)) return false;
      }
    }

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      return getBookingSearchText(b).includes(query);
    }

    return true;
  });

  const statusIcon = (status: string) => {
    switch (status) {
      case "Confirmed":
      case "Resolved":
        return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
      case "In Progress":
        return <Clock className="h-4 w-4 text-amber-600" />;
      case "Delivered":
        return <Truck className="h-4 w-4 text-blue-600" />;
      case "Cancelled":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* ============================================================ */}
      {/* HERO SECTION                                                  */}
      {/* ============================================================ */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[color:var(--sage)] to-background py-10 md:py-12 border-b border-border/40">
        <div className="container-page">
          <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#0B6B37]/80 mb-2">
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link to="/ecofuel-cylinders" className="hover:underline">
              Cylinder Booking
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#084E2A]">My Bookings</span>
          </div>
          <h1 className="font-display font-extrabold text-[color:var(--primary-dark)] leading-tight text-3xl uppercase">
            My Bookings
          </h1>
          <p className="mt-3 text-muted-foreground text-sm max-w-lg leading-relaxed">
            View your cylinder booking history, track delivery status, and manage your orders.
          </p>
        </div>
      </section>

      <div className="container-page mt-14">
        {!isAuthenticated ? (
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-sm text-muted-foreground">Please log in to view your bookings.</p>
            <Link
              to="/login"
              search={{ redirect: "/my-bookings" }}
              className="btn-primary btn-primary-hover mt-4 inline-flex items-center gap-2"
            >
              <ArrowRight className="h-4 w-4" />
              Login
            </Link>
          </div>
        ) : bookings.length === 0 ? (
          /* ============================================================ */
          /* EMPTY STATE                                                   */
          /* ============================================================ */
          <div className="max-w-2xl mx-auto">
            <div className="rounded-[20px] bg-[#EEF8EE]/60 border border-[#D8E2DA] p-8 md:p-10 text-center shadow-sm">
              <div className="mx-auto h-16 w-16 rounded-full bg-[color:var(--sage)] grid place-items-center mb-5">
                <Package className="h-8 w-8 text-[color:var(--primary)]/50" />
              </div>
              <h2 className="font-display font-extrabold text-[color:var(--primary-dark)] text-xl uppercase tracking-wide">
                No Bookings Yet
              </h2>
              <p className="text-sm text-muted-foreground mt-3 max-w-md mx-auto">
                You haven't placed any cylinder bookings yet. Book your first EcoFuel cylinder and
                enjoy clean cooking energy delivered to your doorstep.
              </p>
              <div className="mt-8">
                <Link
                  to="/ecofuel-cylinders"
                  className="btn-primary btn-primary-hover flex items-center gap-2 justify-center max-w-xs mx-auto"
                >
                  <Flame className="h-4 w-4" />
                  Book a Cylinder
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* ============================================================ */
          /* BOOKING HISTORY                                               */
          /* ============================================================ */
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="eyebrow">Order History</span>
                <h2 className="section-title mt-1">YOUR BOOKINGS</h2>
              </div>
              <div className="flex items-center gap-3">
                <Link to="/ecofuel-cylinders" className="btn-primary btn-primary-hover text-xs flex items-center gap-2">
                  <Flame className="h-3.5 w-3.5" />
                  New Cylinder
                </Link>
                <Link to="/book-pickup" className="btn-outline btn-outline-hover text-xs flex items-center gap-2">
                  <Truck className="h-3.5 w-3.5" />
                  Schedule Pickup
                </Link>
                <Link to="/new-gas-connection" className="btn-outline btn-outline-hover text-xs flex items-center gap-2">
                  <Package className="h-3.5 w-3.5" />
                  New Connection
                </Link>
              </div>
            </div>

            {/* Filters */}
            <div className="mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                {/* Service Filter Buttons (Replaced dropdown) */}
                <div className="flex items-center gap-1.5 bg-[#EEF8EE]/60 p-1 rounded-xl border border-[#D8E2DA]">
                  {[
                   /* { label: 'All Services', value: 'All' }, */
                    { label: 'Cylinder', value: 'Cylinder' },
                    { label: 'Pickup', value: 'Pickup' },
                    { label: 'Connection', value: 'Connection' },
                  ].map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setFilterService(s.value)}
                      className={`h-9 px-3.5 rounded-lg text-xs font-bold transition-all ${
                        filterService === s.value
                          ? 'bg-[color:var(--primary-dark)] text-white shadow-sm'
                          : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <select
                  className="h-10 rounded-lg border border-[#D8E2DA] bg-white px-3 text-sm"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Received">Received</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Open">Open</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Pending">Pending</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Submitted">Submitted</option>
                </select>

                <input
                  type="search"
                  placeholder="Search ID or details"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 rounded-lg border border-[#D8E2DA] bg-white px-3 text-sm"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="h-10 rounded-lg border border-[#D8E2DA] bg-white px-3 text-sm"
                />
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="h-10 rounded-lg border border-[#D8E2DA] bg-white px-3 text-sm"
                />
                <button
                  onClick={() => {
                    setFilterService('All');
                    setFilterStatus('All');
                    setSearchQuery('');
                    setFromDate('');
                    setToDate('');
                  }}
                  className="h-10 px-3 rounded-lg border border-border text-sm"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* ---- Desktop Table ---- */}
            <div className="hidden md:block rounded-2xl border border-border overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[color:var(--sage)]/50 border-b border-border">
                    {[
                      "Booking ID",
                      "Service",
                      "Details",
                      "Date",
                      "Status",
                      "Payment",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="py-3.5 px-4 text-[10px] font-bold text-[#084E2A] uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b: any) => (
                    <tr
                      key={b.id}
                      className="border-b border-border/40 hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-xs font-bold text-[color:var(--primary)]">{b.id}</td>
                      <td className="py-3.5 px-4 text-xs text-foreground">{b.service}</td>
                      <td className="py-3.5 px-4 text-xs text-foreground">
                        {b.service === 'Cylinder' && `${b.raw?.cylinderType || b.raw?.cylinderSize || 'Standard Refill'} x${b.raw?.quantity || 1}`}
                        {b.service === 'Pickup' && `${b.raw.wasteCategory || b.raw.typeOfWaste} • ${b.raw.estimatedWeight || ''}kg`}
                        {b.service === 'Connection' && `${b.raw.connectionType || ''} • ${b.raw.city || ''}`}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-foreground">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {(() => {
                          const bookingStatus = getRawStatus(b.raw);
                          return (
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${statusBadge(bookingStatus)}`}>
                              {statusIcon(bookingStatus)}
                              {bookingStatus || 'Unknown'}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="py-3.5 px-4">
                        {(() => {
                          const paymentStatus = getRawPaymentStatus(b.raw, b.service);
                          return (
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${paymentBadge(paymentStatus)}`}>
                              {paymentStatus}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          {b.service === 'Support' && (
                            <button
                              onClick={async () => {
                                const confirmRemove = window.confirm("Are you sure you want to remove this support ticket from your view?");
                                if (!confirmRemove) return;
                                try {
                                  if (b.backendId || b.id) {
                                    await websiteApi.deleteSupportTicket(b.backendId || b.id).catch(() => {});
                                  }
                                  try {
                                    const stored = JSON.parse(localStorage.getItem('mockComplaints') || '[]');
                                    const updated = stored.filter((c: any) => c.id !== b.id && c.id !== b.backendId);
                                    localStorage.setItem('mockComplaints', JSON.stringify(updated));
                                  } catch (e) {}

                                  setBookings((prev) => prev.filter((item) => item.id !== b.id));
                                  toast.success("Support ticket removed successfully.");
                                } catch (err: any) {
                                  toast.error("Failed to remove ticket.");
                                }
                              }}
                              className="text-[10px] font-bold text-red-600 hover:text-red-700 uppercase tracking-wider cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                          {b.service === 'Cylinder' && b.raw?.status === 'Confirmed' && (
                            <button onClick={() => handleCancel(b.id)} disabled={cancellingId === b.id} className="text-[10px] font-bold text-red-600 hover:text-red-700 uppercase tracking-wider disabled:opacity-50 cursor-pointer">
                              {cancellingId === b.id ? 'Cancelling...' : 'Cancel'}
                            </button>
                          )}
                          {b.service === 'Pickup' && b.raw?.status !== 'CANCELLED' && b.raw?.status !== 'COMPLETED' && (
                            <button
                              onClick={async () => {
                                setCancellingId(b.id);
                                try {
                                  await websiteApi.cancelPickup(b.id);
                                  setBookings((prev) => prev.map((x: any) => x.id === b.id ? { ...x, raw: { ...x.raw, status: 'CANCELLED', payoutStatus: 'Cancelled' } } : x));
                                  toast.success(`Pickup ${b.id} cancelled successfully.`);
                                } catch (err: any) {
                                  toast.error(err?.message || 'Unable to cancel pickup.');
                                } finally {
                                  setCancellingId(null);
                                }
                              }}
                              disabled={cancellingId === b.id}
                              className="text-[10px] font-bold text-red-600 hover:text-red-700 uppercase tracking-wider disabled:opacity-50 cursor-pointer"
                            >
                              {cancellingId === b.id ? 'Cancelling...' : 'Cancel Pickup'}
                            </button>
                          )}
                          {/* Report Issue button for undelivered/pending non-support orders */}
                          {(() => {
                            if (b.service === 'Support') return null;
                            const statusStr = (b.raw?.status || b.raw?.bookingStatus || b.raw?.applicationStatus || '').toString().toLowerCase();
                            const isDelivered = statusStr.includes('delivered') || statusStr.includes('completed');
                            const isCancelled = statusStr.includes('cancel');
                            if (!isDelivered && !isCancelled) {
                              return (
                                <button
                                  onClick={() => {
                                    const storedUser = localStorage.getItem('aazhyorin_auth_user');
                                    const parsed = storedUser ? JSON.parse(storedUser) : null;

                                    const isValidPhone = (val: any) => typeof val === 'string' && val.trim() !== '' && !val.includes('@') && /[\d+\-\s()]{7,}/.test(val);
                                    const gasConn = (() => {
                                      try {
                                        const raw = localStorage.getItem('aazhyorin_gas_connection');
                                        return raw ? JSON.parse(raw) : null;
                                      } catch (e) {
                                        return null;
                                      }
                                    })();

                                    const foundPhone = [
                                      parsed?.mobile,
                                      parsed?.phone,
                                      parsed?.mobileNumber,
                                      parsed?.phoneNumber,
                                      user?.mobile,
                                      (user as any)?.phone,
                                      gasConn?.phone,
                                      gasConn?.mobile,
                                      b.raw?.phone,
                                      b.raw?.mobile,
                                      b.raw?.customerPhone,
                                      b.raw?.phoneNo,
                                      b.raw?.contactNumber,
                                      b.raw?.applicantPhone,
                                      b.raw?.mobileNumber,
                                      b.raw?.userMobile,
                                    ].find(isValidPhone) || '+91 98765 43210';

                                    setReportName(parsed?.name || parsed?.fullName || user?.name || 'Customer');
                                    setReportEmail(parsed?.email || user?.email || '');
                                    setReportPhone(foundPhone);
                                    setReportBooking(b);
                                    setReportSubject('');
                                    setReportMessage('');
                                    setShowReportModal(true);
                                  }}
                                  className="text-[10px] font-bold text-rose-600 hover:text-rose-700 uppercase tracking-wider cursor-pointer"
                                >
                                  Report Issue
                                </button>
                              );
                            }
                            return null;
                          })()}
                          {b.service !== 'Support' && (
                            <button onClick={() => handleDownloadReceipt(b.raw)} className="text-[10px] font-bold text-[color:var(--primary)] hover:text-[color:var(--primary-dark)] uppercase tracking-wider flex items-center gap-1 cursor-pointer">
                              <Download className="h-3 w-3" />
                              Receipt
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ---- Mobile Cards ---- */}
            <div className="md:hidden space-y-4">
              {filteredBookings.map((b) => {
                const displayStatus = getRawStatus(b.raw);
                const displayPaymentStatus = getRawPaymentStatus(b.raw, b.service);
                const isCancelable = b.service === 'Cylinder' && displayStatus === 'Confirmed';
                const quantityLabel = b.service === 'Pickup' ? 'Weight' : b.service === 'Connection' ? 'Connection Type' : 'Quantity';
                const quantityValue = b.service === 'Cylinder'
                  ? b.raw?.quantity || '1'
                  : b.service === 'Pickup'
                  ? `${b.raw?.estimatedWeight || b.raw?.weightKg || '1'} kg`
                  : b.service === 'Connection'
                  ? b.raw?.connectionType || b.raw?.city || 'Connection'
                  : '-';

                const estimatedDeliveryLabel = b.service === 'Pickup' ? 'Scheduled' : 'Est. Delivery';
                const estimatedDeliveryValue = b.raw?.estimatedDelivery || b.raw?.scheduledDate || b.raw?.submittedAt || '-';

                return (
                  <div
                    key={b.id}
                    className="rounded-xl border border-border bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-xs font-bold text-[color:var(--primary)]">
                          {b.id}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {new Date(b.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${statusBadge(displayStatus)}`}
                      >
                        {statusIcon(displayStatus)}
                        {displayStatus || 'Unknown'}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{b.service}</span>
                        <span className="font-semibold">
                          {b.service === 'Cylinder'
                            ? b.raw?.cylinderType || b.raw?.cylinderSize || 'Cylinder'
                            : b.service === 'Pickup'
                            ? b.raw?.wasteCategory || b.raw?.typeOfWaste || 'Pickup'
                            : b.service === 'Connection'
                            ? b.raw?.connectionType || b.raw?.city || 'Connection'
                            : 'Support'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{quantityLabel}</span>
                        <span className="font-semibold">{quantityValue}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{estimatedDeliveryLabel}</span>
                        <span className="font-semibold">
                          {estimatedDeliveryValue && !isNaN(new Date(estimatedDeliveryValue).getTime())
                            ? new Date(estimatedDeliveryValue).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : estimatedDeliveryValue ?? '-'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Payment</span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${paymentBadge(displayPaymentStatus)}`}
                        >
                          {displayPaymentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-4 pt-3 border-t border-border/40">
                      {b.service === 'Support' && (
                        <button
                          onClick={async () => {
                            const confirmRemove = window.confirm("Are you sure you want to remove this support ticket from your view?");
                            if (!confirmRemove) return;
                            try {
                              if (b.backendId || b.id) {
                                await websiteApi.deleteSupportTicket(b.backendId || b.id).catch(() => {});
                              }
                              try {
                                const stored = JSON.parse(localStorage.getItem('mockComplaints') || '[]');
                                const updated = stored.filter((c: any) => c.id !== b.id && c.id !== b.backendId);
                                localStorage.setItem('mockComplaints', JSON.stringify(updated));
                              } catch (e) {}

                              setBookings((prev) => prev.filter((item) => item.id !== b.id));
                              toast.success("Support ticket removed successfully.");
                            } catch (err: any) {
                              toast.error("Failed to remove ticket.");
                            }
                          }}
                          className="text-[10px] font-bold text-red-600 hover:text-red-700 uppercase tracking-wider cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                      {isCancelable && (
                        <button
                          onClick={() => handleCancel(b.id)}
                          disabled={cancellingId === b.id}
                          className="text-[10px] font-bold text-red-600 hover:text-red-700 uppercase tracking-wider disabled:opacity-50 cursor-pointer"
                        >
                          {cancellingId === b.id ? 'Cancelling...' : 'Cancel Booking'}
                        </button>
                      )}
                      {b.service !== 'Support' && (
                        <button
                          onClick={() => handleDownloadReceipt(b.raw)}
                          className="text-[10px] font-bold text-[color:var(--primary)] hover:text-[color:var(--primary-dark)] uppercase tracking-wider flex items-center gap-1 cursor-pointer ml-auto"
                        >
                          <Download className="h-3 w-3" />
                          Download Receipt
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Report Issue Modal */}
            {showReportModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={() => setShowReportModal(false)} />
                <div className="relative bg-white rounded-xl w-full max-w-2xl p-6 shadow-xl z-10 font-sans">
                  <h3 className="font-bold text-lg mb-4 text-slate-800">Report Issue for Booking {reportBooking?.id}</h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Your Name</label>
                      <input className="h-10 border border-slate-200 px-3 rounded w-full bg-slate-100 text-slate-600 font-semibold cursor-not-allowed select-none" value={reportName} readOnly placeholder="Your name" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Email Address</label>
                      <input className="h-10 border border-slate-200 px-3 rounded w-full bg-slate-100 text-slate-600 font-semibold cursor-not-allowed select-none" value={reportEmail} readOnly placeholder="Email" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Phone Number</label>
                      <input className="h-10 border border-slate-200 px-3 rounded w-full bg-slate-100 text-slate-600 font-semibold cursor-not-allowed select-none" value={reportPhone || 'N/A'} readOnly placeholder="Phone" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Issue Subject</label>
                      <input className="h-10 border border-slate-300 px-3 rounded w-full bg-white text-slate-800 font-medium focus:ring-2 focus:ring-[color:var(--primary)]/20 outline-none" placeholder="Subject" value={reportSubject} onChange={(e) => setReportSubject(e.target.value)} />
                    </div>
                  </div>
                  <div className="mt-3">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Description / Issue Details</label>
                    <textarea className="w-full h-28 border border-slate-300 px-3 py-2 rounded text-slate-800 font-medium focus:ring-2 focus:ring-[color:var(--primary)]/20 outline-none" placeholder="Describe the issue in detail..." value={reportMessage} onChange={(e) => setReportMessage(e.target.value)} />
                  </div>
                  <div className="flex items-center justify-end gap-3 mt-5 pt-3 border-t border-slate-100">
                    <button onClick={() => setShowReportModal(false)} className="px-4 py-2 rounded border border-slate-300 text-slate-600 text-xs font-bold hover:bg-slate-50">Cancel</button>
                    <button
                      onClick={async () => {
                        if (!reportSubject.trim() || !reportMessage.trim()) {
                          toast.error('Please provide subject and message for the complaint.');
                          return;
                        }
                        setReportSubmitting(true);
                        try {
                          const storedUser = localStorage.getItem('aazhyorin_auth_user');
                          const customerId = storedUser ? JSON.parse(storedUser)?.customerId : undefined;

                          const createdTicket = await websiteApi.submitSupportTicket({
                            customerId: customerId,
                            customerName: reportName,
                            email: reportEmail,
                            phone: reportPhone,
                            subject: reportSubject,
                            description: `${reportMessage}\n\nBooking Reference: ${reportBooking?.id}`,
                            category: 'COMPLAINT',
                            priority: 'HIGH',
                            status: 'OPEN',
                          });

                          // persist mock complaint locally
                          try {
                            const stored = JSON.parse(localStorage.getItem('mockComplaints') || '[]');
                            const item = {
                              id: createdTicket?.ticketNumber || `CMP-${Date.now()}`,
                              backendId: createdTicket?.id,
                              subject: reportSubject,
                              message: reportMessage,
                              email: reportEmail,
                              phone: reportPhone,
                              relatedBooking: reportBooking?.id,
                              status: 'Open',
                              createdAt: new Date().toISOString(),
                            };
                            stored.unshift(item);
                            localStorage.setItem('mockComplaints', JSON.stringify(stored.slice(0, 50)));
                            // insert into bookings shown on page so user sees it immediately
                            setBookings((prev) => ([{ id: item.id, backendId: item.backendId, service: 'Support', raw: item, createdAt: item.createdAt }, ...prev] as any));
                          } catch (e) {
                            // ignore storage errors
                          }

                          toast.success('Complaint submitted. Our team will contact you.');
                          setShowReportModal(false);
                        } catch (err: any) {
                          toast.error(err?.message || 'Failed to submit complaint.');
                        } finally {
                          setReportSubmitting(false);
                        }
                      }}
                      disabled={reportSubmitting}
                      className="px-4 py-2 rounded bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold shadow-sm disabled:opacity-60"
                    >
                      {reportSubmitting ? 'Sending...' : 'Send Complaint'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ============================================================ */}
        {/* CTA BANNER                                                    */}
        {/* ============================================================ */}
        {isAuthenticated && (
          <section className="mt-20 rounded-2xl bg-[color:var(--primary-dark)] text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-5 mix-blend-overlay"
              style={{
                backgroundImage: `url(/images/hero/home-banner.webp)`,
              }}
            />
            <div className="z-10 text-left">
              <h3 className="font-display font-extrabold text-white text-lg md:text-2xl uppercase tracking-wide">
                Need a New Gas Connection?
              </h3>
              <p className="text-white/70 text-xs md:text-sm mt-2 max-w-xl">
                Apply online for a new EcoFuel gas connection — quick approval, professional
                installation, and transparent pricing.
              </p>
            </div>
            <div className="z-10 shrink-0">
              <Link
                to="/new-gas-connection"
                className="btn-primary btn-primary-hover bg-[#FFC629] text-[#123D27] flex items-center gap-2"
              >
                <Flame className="h-4.5 w-4.5" />
                Apply Now
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
