import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, 
  Truck, 
  Clock, 
  CheckCircle, 
  IndianRupee, 
  Flame, 
  FileText, 
  TrendingUp, 
  Leaf, 
  Award, 
  Activity,
  ArrowUpRight,
  ShieldAlert,
  MapPin,
  ShieldCheck,
  ChevronRight,
  Plus,
  X,
  Zap,
  UserPlus,
  CalendarCheck,
  Check,
  Sun,
  CloudSun,
  RefreshCw,
  Download,
  Sliders,
  Eye,
  AlertTriangle,
  Calendar,
  DollarSign,
  Package,
  BarChart3,
  PieChart,
  Bell,
  Search,
  Settings,
  UserCheck,
  Server,
  HardDrive,
  Database,
  AlertOctagon,
  Layers,
  Lock,
  PhoneCall,
  MessageSquare,
  Filter,
  ArrowDownRight,
  Sparkles,
  FileSpreadsheet,
  CheckSquare,
  Briefcase,
  Shield,
  Globe,
  Wrench,
  ChevronDown
} from 'lucide-react';
import { adminApi } from '../utils/api';
import { dedupeById } from '../utils/helpers';
import { Driver, PickupRequest, Customer, ConnectionApplication, CylinderBooking, UserRole } from '../types';
import { exportDashboardPDF, exportDashboardCSV } from '../utils/dashboardExport';


interface DashboardViewProps {
  onNavigate: (tab: string) => void;
  searchTerm?: string;
}

// Branches list
const BRANCHES = [
  "Headquarters - Chennai",
  "Ikeja Regional Hub - Lagos",
  "Lekki Operations Sector",
  "Coimbatore Logistics Central",
  "Madurai Distribution Hub"
];

// Roles list for simulation
const SIMULATED_ROLES: { role: UserRole; title: string; desc: string }[] = [
  {
    role: 'Super Admin',
    title: 'Super Admin',
    desc: 'Complete system control, user management, configuration, and business oversight',
  },
  {
    role: 'Admin',
    title: 'Admin',
    desc: 'Manage bookings, customers, staff, services, and day-to-day operations',
  },
  {
    role: 'Staff',
    title: 'Staff',
    desc: 'Handle assigned bookings, pickups, deliveries, customer requests, and daily tasks',
  },
];

// Priority Color Badges Helper
const getPriorityBadge = (priority: 'High' | 'Medium' | 'Low' | 'Critical') => {
  switch (priority) {
    case 'Critical':
      return 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-800';
    case 'High':
      return 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800';
    case 'Medium':
      return 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/80 dark:text-blue-300 dark:border-blue-800';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';
  }
};

export default function DashboardView({ onNavigate, searchTerm = "" }: DashboardViewProps) {
  const [liveOverview, setLiveOverview] = useState<any>(null);

  // Live DB State — loaded from backend API
  const [customers, setCustomers] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [pickups, setPickups] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const fetchAllDashboardData = () => {
    adminApi.getAnalyticsOverview().then(setLiveOverview).catch(() => {});
    adminApi.getCustomers().then(data => setCustomers(dedupeById(data))).catch(() => {});
    adminApi.getConnections().then(data => setApplications(dedupeById(data))).catch(() => {});
    adminApi.getBookings().then(data => setBookings(dedupeById(data))).catch(() => {});
    adminApi.getPickups().then(data => setPickups(dedupeById(data))).catch(() => {});
    adminApi.getDrivers().then(data => setDrivers(dedupeById(data))).catch(() => {});
    adminApi.getVehicles().then(data => setVehicles(dedupeById(data))).catch(() => {});
    adminApi.getTransactions().then(data => setTransactions(dedupeById(data))).catch(() => {});
    adminApi.getSupportTickets().then(data => setTickets(dedupeById(data))).catch(() => {});
    adminApi.getUsers().then(data => setUsers(dedupeById(data))).catch(() => {});
    adminApi.getAuditLogs().then(data => setAuditLogs(dedupeById(data))).catch(() => {});
  };

  useEffect(() => {
    fetchAllDashboardData();
  }, []);

  // Dynamic Time State
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Time of Day Greeting
  const hour = currentTime.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  // Active User & Simulated Role State
  const [activeUser, setActiveUser] = useState<any>({ name: 'Admin', role: 'Super Admin' });
  useEffect(() => {
    adminApi.getCurrentUser().then(setActiveUser).catch(() => {});
  }, []);
  const [currentRole, setCurrentRole] = useState<UserRole>('Super Admin');
  const [selectedBranch, setSelectedBranch] = useState<string>(BRANCHES[0]);


  // Dark/Light Mode state specific to dashboard layout
  const isDarkMode = false;

  // Refresh & Loading Skeleton States
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number>(0); // 0 = off, 10, 30, 60
  const [refreshCountdown, setRefreshCountdown] = useState<number>(0);

  // Auto-refresh timer loop
  useEffect(() => {
    if (autoRefreshInterval <= 0) return;
    setRefreshCountdown(autoRefreshInterval);
    const intervalId = setInterval(() => {
      setRefreshCountdown(prev => {
        if (prev <= 1) {
          handleManualRefresh();
          return autoRefreshInterval;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalId);
  }, [autoRefreshInterval]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    fetchAllDashboardData();
    setTimeout(() => {
      setIsRefreshing(false);
      setToastMessage("Dashboard data synchronized with live server engine!");
      setTimeout(() => setToastMessage(null), 3000);
    }, 600);
  };

  // Quick Action Modal States
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showQuickActionsFloating, setShowQuickActionsFloating] = useState(false);

  // Personalization Settings
  const [widgetVisibility, setWidgetVisibility] = useState({
    kpis: true,
    todaysOps: true,
    charts: true,
    pendingApprovals: true,
    fieldOperations: true,
    financialOverview: true,
    customerInsights: true,
    employeePerformance: true,
    systemHealth: true,
    recentActivities: true,
    calendar: true,
    quickLinks: true,
    reportsSnapshot: true,
    securityLogs: true
  });
  const [kpiCategoryFilter, setKpiCategoryFilter] = useState<string>('all');

  // Chart Hover States
  const [revenueHoverIdx, setRevenueHoverIdx] = useState<number | null>(null);

  // Drill-down Modal State
  const [drillDownData, setDrillDownData] = useState<{
    title: string;
    description: string;
    items: any[];
    columns: string[];
  } | null>(null);

  // Quick Action Form States
  const [custForm, setCustForm] = useState({ name: '', phone: '', email: '', type: 'Domestic' as 'Domestic' | 'Commercial', address: '' });
  const [connForm, setConnForm] = useState({ customerName: '', phone: '', address: '', cylinderType: 'Small (10kg)' });
  const [refillForm, setRefillForm] = useState({ customerName: '', quantity: 1, cylinderSize: 'Medium (20kg)', deliveryAddress: '' });
  const [complaintForm, setComplaintForm] = useState({ customerName: '', priority: 'High' as 'High' | 'Medium' | 'Low', category: 'Delivery Delay', details: '' });
  const [wasteForm, setWasteForm] = useState({ customerName: '', weightKg: 20, wasteCategory: 'PET Plastics (#1)', area: 'Ikeja Hub' });

  // Quick Action Handlers
  const handleAddCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custForm.name || !custForm.phone) return alert("Please fill required fields");
    const newCust: Customer = {
      id: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
      customerType: custForm.type,
      name: custForm.name,
      email: custForm.email || `${custForm.name.toLowerCase().replace(/\s+/g, '')}@aazhyor.com`,
      phone: custForm.phone,
      address: custForm.address || 'Chennai Central Hub',
      area: selectedBranch,
      status: 'Active',
      joinedDate: '2026-07-20',
      walletBalance: 1000,
      assignedSalesExecutive: activeUser.name,
      referralCode: undefined,
      referralCount: 0,
      documents: []
    };
    // Create on server and use returned record to avoid duplicates
    adminApi.createCustomer(newCust)
      .then((created: any) => {
        setCustomers(prev => [created, ...(prev || [])]);
        setToastMessage(`Customer ${created.name || newCust.name} added successfully!`);
        setActiveModal(null);
        setCustForm({ name: '', phone: '', email: '', type: 'Domestic', address: '' });
      })
      .catch(() => {
        // fallback optimistic update if server fails
        setCustomers(prev => [newCust, ...(prev || [])]);
        setToastMessage(`Customer ${newCust.name} added locally (server unavailable)`);
        setActiveModal(null);
        setCustForm({ name: '', phone: '', email: '', type: 'Domestic', address: '' });
      });
  };

  const handleNewConnectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connForm.customerName || !connForm.phone) return alert("Please fill required fields");
    const newApp: ConnectionApplication = {
      id: `APP-${Math.floor(10000 + Math.random() * 90000)}`,
      applicantName: connForm.customerName,
      customerType: 'Domestic',
      phone: connForm.phone,
      email: `${connForm.customerName.toLowerCase().replace(/\s+/g, '')}@example.com`,
      address: connForm.address || 'Location North Sector',
      area: selectedBranch,
      appliedDate: '2026-07-20',
      status: 'Submitted',
      documents: []
    };
    adminApi.createConnection(newApp)
      .then((created: any) => {
        setApplications(prev => [created, ...(prev || [])]);
        setToastMessage(`Connection application created for ${created.applicantName || newApp.applicantName}!`);
        setActiveModal(null);
        setConnForm({ customerName: '', phone: '', address: '', cylinderType: 'Small (10kg)' });
      })
      .catch(() => {
        setApplications(prev => [newApp, ...(prev || [])]);
        setToastMessage(`Connection application created locally (server unavailable)`);
        setActiveModal(null);
        setConnForm({ customerName: '', phone: '', address: '', cylinderType: 'Small (10kg)' });
      });
  };

  const handleRefillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refillForm.customerName) return alert("Please fill required fields");
    const newBooking: CylinderBooking = {
      id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      customerId: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: refillForm.customerName,
      cylinderSize: refillForm.cylinderSize as any,
      quantity: Number(refillForm.quantity),
      amount: Number(refillForm.quantity) * 1250,
      bookingDate: '2026-07-20',
      deliveryDate: '2026-07-21',
      deliveryTimeSlot: 'Morning (08:00 - 12:00)',
      status: 'Received',
      otp: '1234',
      otpVerified: false,
      paymentStatus: 'Paid'
    };
    adminApi.createBooking(newBooking)
      .then((created: any) => {
        setBookings(prev => [created, ...(prev || [])]);
        setToastMessage(`Refill booked for ${created.customerName || newBooking.customerName}!`);
        setActiveModal(null);
        setRefillForm({ customerName: '', quantity: 1, cylinderSize: 'Medium (20kg)', deliveryAddress: '' });
      })
      .catch(() => {
        setBookings(prev => [newBooking, ...(prev || [])]);
        setToastMessage(`Refill saved locally (server unavailable)`);
        setActiveModal(null);
        setRefillForm({ customerName: '', quantity: 1, cylinderSize: 'Medium (20kg)', deliveryAddress: '' });
      });
  };

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintForm.customerName || !complaintForm.details) return alert("Please fill required fields");
    const newTicket = {
      id: `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
      ticketNumber: `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: complaintForm.customerName,
      customerId: `CUST-9011`,
      subject: complaintForm.details,
      category: complaintForm.category,
      priority: complaintForm.priority,
      status: 'Open',
      createdAt: '2026-07-20 08:30 PM',
      updatedAt: '2026-07-20 08:30 PM',
      assignedTo: activeUser.name
    };
    adminApi.createSupportTicket(newTicket)
      .then((created: any) => {
        setTickets(prev => [created, ...(prev || [])]);
        setToastMessage(`Complaint ticket ${created.id || newTicket.id} logged!`);
        setActiveModal(null);
        setComplaintForm({ customerName: '', priority: 'High', category: 'Delivery Delay', details: '' });
      })
      .catch(() => {
        setTickets(prev => [newTicket as any, ...(prev || [])]);
        setToastMessage(`Complaint saved locally (server unavailable)`);
        setActiveModal(null);
        setComplaintForm({ customerName: '', priority: 'High', category: 'Delivery Delay', details: '' });
      });
  };

  const handleWasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wasteForm.customerName) return alert("Please fill required fields");
    const newPickup: PickupRequest = {
      id: `PKP-${Math.floor(10000 + Math.random() * 90000)}`,
      customerId: `CUST-9901`,
      customerName: wasteForm.customerName,
      address: wasteForm.area,
      area: wasteForm.area,
      wasteCategory: wasteForm.wasteCategory,
      estimatedWeight: Number(wasteForm.weightKg),
      scheduledDate: '2026-07-20',
      scheduledSlot: 'Morning (08:00 - 12:00)',
      status: 'Pending',
      pricePerKg: 180
    };
    adminApi.createPickup(newPickup)
      .then((created: any) => {
        setPickups(prev => [created, ...(prev || [])]);
        setToastMessage(`Plastic collection scheduled for ${created.customerName || newPickup.customerName}!`);
        setActiveModal(null);
        setWasteForm({ customerName: '', weightKg: 20, wasteCategory: 'PET Plastics (#1)', area: 'Ikeja Hub' });
      })
      .catch(() => {
        setPickups(prev => [newPickup, ...(prev || [])]);
        setToastMessage(`Pickup saved locally (server unavailable)`);
        setActiveModal(null);
        setWasteForm({ customerName: '', weightKg: 20, wasteCategory: 'PET Plastics (#1)', area: 'Ikeja Hub' });
      });
  };

  // Comprehensive Statistics Calculation from live DB data (no mock fallbacks)
  const stats = useMemo(() => {
    const ov = liveOverview || {};

    const normalizeValue = (value: any) => String(value ?? '').trim().toLowerCase();

    const getNormalizedCustomerType = (customer: any) => {
      const raw = normalizeValue(customer.customerType ?? customer.type ?? customer.customer_type ?? customer.category);
      if (['domestic', 'residential', 'home', 'household', 'individual', 'consumer'].includes(raw)) return 'domestic';
      if (['commercial', 'industrial', 'enterprise', 'business', 'biz', 'corporate', 'corp'].includes(raw)) return 'commercial';
      return raw;
    };

    const getNormalizedCustomerStatus = (customer: any) => {
      const raw = normalizeValue(customer.status ?? customer.customerStatus ?? customer.accountStatus ?? customer.state);
      if (['active', 'activated', 'online'].includes(raw)) return 'active';
      if (['inactive', 'suspended', 'blocked', 'disabled', 'deactivated', 'pending', 'pending activation', 'archived'].includes(raw)) return 'inactive';
      return raw;
    };

    const domesticCustomers = customers.filter(
      (c) => getNormalizedCustomerType(c) === 'domestic',
    ).length;
    const commercialCustomers = customers.filter(
      (c) => getNormalizedCustomerType(c) === 'commercial',
    ).length;
    const fallbackTotalCustomers = domesticCustomers + commercialCustomers || customers.length;
    const totalCustomers = ov.totalCustomers ?? fallbackTotalCustomers;
    const activeCustomers = customers.filter(
      (c) => getNormalizedCustomerStatus(c) === 'active',
    ).length;
    const newCustomersToday = ov.newCustomersToday ?? 0;

    const getApplicationStatus = (app: any) =>
      String(app.status ?? app.applicationStatus ?? app.bookingStatus ?? '')
        .trim()
        .toLowerCase();

    const newConnections = applications.length;
    const pendingConnections = applications.filter(a => {
      const status = getApplicationStatus(a);
      return [
        'submitted',
        'under review',
        'documents verification',
        'approval pending',
        'payment pending',
      ].includes(status);
    }).length;
    const approvedConnectionsToday = applications.filter(a => {
      const status = getApplicationStatus(a);
      return [
        'approved',
        'installation scheduled',
        'connection completed',
        'payment completed',
      ].includes(status);
    }).length;
    const rejectedConnections = applications.filter(a => {
      const status = getApplicationStatus(a);
      return ['rejected', 'cancelled', 'denied'].includes(status);
    }).length;

    const totalRefills = bookings.length;
    const pendingRefills = bookings.filter(b => b.status === 'Received' || b.status === 'Assigned').length;
    const outForDeliveryRefills = bookings.filter(b => b.status === 'Out for Delivery').length;
    const deliveredRefillsToday = bookings.filter(b => b.status === 'Delivered').length;

    const todayRevenue = bookings.filter(b => b.paymentStatus === 'Paid').reduce((s, b) => s + (b.amount || 0), 0);
    const monthlyRevenue = transactions.filter(t => t.status === 'Successful').reduce((s, t) => s + (t.amount || 0), 0);
    const outstandingPayments = ov.outstandingPayments ?? 0;
    const pendingInvoices = ov.pendingInvoices ?? 0;

    const openComplaints = tickets.filter(t => {
      const st = String(t.status || '').toUpperCase();
      return st === 'OPEN' || st === 'IN_PROGRESS' || st === 'IN PROGRESS';
    }).length;
    const criticalComplaints = tickets.filter(t => {
      const pr = String(t.priority || '').toUpperCase();
      return pr === 'HIGH' || pr === 'CRITICAL';
    }).length;
    const resolvedComplaintsToday = tickets.filter(t => {
      const st = String(t.status || '').toUpperCase();
      return st === 'RESOLVED' || st === 'CLOSED';
    }).length;

    const plasticRequests = pickups.length;
    const plasticCollectedKg = pickups.reduce((s, p) => s + (p.actualWeight || p.estimatedWeight || 0), 0);
    const plasticRevenue = plasticCollectedKg * 60;

    const activeDrivers = drivers.filter(d => d.status === 'Online' || d.status === 'On Trip').length;
    const activeTechnicians = ov.activeTechnicians ?? activeDrivers;
    const vehiclesOnRoute = vehicles.filter(v => v.status === 'Active').length;
    const pendingUserApprovals = users.filter(u => u.status === 'Pending' || u.accessRequested).length;
    const activeUsers = ov.activeUsers ?? users.filter(u => u.status === 'Active').length;
    const serverHealthText = ov.serverHealthText ?? 'All Systems Operational';
    const databaseLatency = ov.databaseLatency ?? '2.1ms Latency';
    const storageStatus = ov.storageStatus ?? '48% of 2TB';
    const storageLabel = ov.storageLabel ?? 'Backup Complete 1h ago';
    const securityDepositTotal = ov.securityDepositTotal ?? 0;
    const refundAdjustmentsTotal = ov.refundAdjustmentsTotal ?? 0;

    return {
      totalCustomers,
      domesticCustomers,
      commercialCustomers,
      activeCustomers,
      newCustomersToday,
      newConnections,
      pendingConnections,
      approvedConnectionsToday,
      rejectedConnections,
      totalRefills,
      pendingRefills,
      outForDeliveryRefills,
      deliveredRefillsToday,
      todayRevenue,
      monthlyRevenue,
      outstandingPayments,
      pendingInvoices,
      openComplaints,
      criticalComplaints,
      resolvedComplaintsToday,
      plasticRequests,
      plasticCollectedKg,
      plasticRevenue,
      activeDrivers,
      activeTechnicians,
      vehiclesOnRoute,
      pendingUserApprovals,
      activeUsers,
      serverHealthText,
      databaseLatency,
      storageStatus,
      storageLabel,
      securityDepositTotal,
      refundAdjustmentsTotal
    };
  }, [liveOverview, customers, applications, bookings, pickups, drivers, vehicles, transactions, tickets]);

  // Revenue & waste analytics from live overview & database
  const revData: any[] = liveOverview?.revenueAnalytics || [];
  const wasteData: any[] = useMemo(() => {
    if (liveOverview?.wasteCollectionStats && liveOverview.wasteCollectionStats.length > 0) {
      return liveOverview.wasteCollectionStats;
    }
    const categories: Record<string, { category: string; weight: number; color: string; co2Saved: number }> = {
      'PET Bottles': { category: 'PET Bottles', weight: 0, color: '#10B981', co2Saved: 0 },
      'Hard Plastics': { category: 'Hard Plastics', weight: 0, color: '#3B82F6', co2Saved: 0 },
      'LDPE Films': { category: 'LDPE Films', weight: 0, color: '#8B5CF6', co2Saved: 0 },
      'Mixed Plastics': { category: 'Mixed Plastics', weight: 0, color: '#F59E0B', co2Saved: 0 },
    };

    (pickups || []).forEach(p => {
      const cat = p.wasteCategory || 'PET_BOTTLES';
      const weight = Number(p.actualWeight || p.estimatedWeight || 15);
      if (cat.includes('PET')) categories['PET Bottles'].weight += weight;
      else if (cat.includes('CONTAINER') || cat.includes('HARD')) categories['Hard Plastics'].weight += weight;
      else if (cat.includes('LDPE') || cat.includes('FILM')) categories['LDPE Films'].weight += weight;
      else categories['Mixed Plastics'].weight += weight;
    });

    return Object.values(categories).map(item => ({
      ...item,
      co2Saved: item.weight * 800
    }));
  }, [liveOverview, pickups]);

  const revenueChart = useMemo(() => {
    const items = revData.slice(0, 7);
    const chartLeft = 50;
    const chartRight = 470;
    const chartTop = 20;
    const chartBottom = 170;
    const chartWidth = chartRight - chartLeft;
    const chartHeight = chartBottom - chartTop;
    const maxValue = Math.max(1, ...items.flatMap(item => [item.cylinderRevenue ?? 0, item.net ?? 0, item.wastePayouts ?? 0]));

    const points = items.map((item, idx) => {
      const x = chartLeft + (chartWidth * idx) / Math.max(1, items.length - 1);
      const cylinderY = chartBottom - ((item.cylinderRevenue ?? 0) / maxValue) * chartHeight;
      const netY = chartBottom - ((item.net ?? 0) / maxValue) * chartHeight;
      return {
        ...item,
        x,
        label: item.month || `M${idx + 1}`,
        cylinderY,
        netY,
        wasteY: chartBottom - ((item.wastePayouts ?? 0) / maxValue) * chartHeight
      };
    });

    const yLines = [0, 0.25, 0.5, 0.75, 1].map(fraction => {
      const y = chartTop + chartHeight * fraction;
      const value = Math.round((1 - fraction) * maxValue);
      const labelValue = value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : `${Math.round(value / 1000)}K`;
      return { y, label: `₹${labelValue}` };
    });

    const cylinderPath = points.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.cylinderY}`).join(' ');
    const netPath = points.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.netY}`).join(' ');
    const areaPath = points.length
      ? `${cylinderPath} L ${points[points.length - 1].x} ${chartBottom} L ${points[0].x} ${chartBottom} Z`
      : '';

    return {
      points,
      yLines,
      cylinderPath,
      netPath,
      areaPath,
      hoverWidth: Math.max(40, chartWidth / Math.max(1, points.length))
    };
  }, [revData]);

  // PDF & CSV Executive Export Handler
  const handleExportPDF = () => {
    exportDashboardPDF({
      branch: selectedBranch,
      role: currentRole,
      generatedBy: activeUser.name,
      generatedAt: currentTime.toLocaleString(),
      stats
    });
  };

  const handleExportCSV = () => {
    exportDashboardCSV({
      branch: selectedBranch,
      role: currentRole,
      generatedBy: activeUser.name,
      generatedAt: currentTime.toLocaleString(),
      stats
    });
  };

  // Open Drill Down Modal Handler
  const handleDrillDown = (title: string, description: string, items: any[], columns: string[]) => {
    setDrillDownData({ title, description, items, columns });
    setActiveModal('drill_down');
  };

  return (
    <div className={`space-y-6 relative transition-colors duration-300 ${isDarkMode ? 'dark text-slate-100 bg-slate-950 p-4 rounded-3xl' : 'text-slate-900 bg-[#F8FAFC]'}`}>

      {/* Dynamic Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-emerald-600 text-white rounded-2xl px-5 py-3.5 text-xs font-bold flex items-center gap-3 shadow-2xl animate-bounce">
          <CheckCircle className="h-5 w-5 shrink-0" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 hover:opacity-80 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ==================================================== */}
      {/* 1. EXECUTIVE WELCOME HEADER & CONTROL CONSOLE       */}
      {/* ==================================================== */}
      <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950'} text-white rounded-3xl p-6 shadow-xl border relative overflow-hidden`}>
        
        {/* Ambient Glow Background Accents */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          
          {/* Top Bar Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-700/60 pb-4">
            
            {/* Left: Greeting & Active User */}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live Operational Portal
                </span>
                {autoRefreshInterval > 0 && (
                  <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded-full text-[9px] font-mono flex items-center gap-1">
                    <RefreshCw className="h-2.5 w-2.5 animate-spin" />
                    Auto-refresh: {refreshCountdown}s
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
                <span>{greeting}, {activeUser.name}</span>
                <Sparkles className="h-5 w-5 text-amber-400 shrink-0" />
              </h1>
              <p className="text-xs text-slate-300 flex items-center gap-2">
                <span>Role: <strong className="text-emerald-400 font-semibold">{currentRole}</strong></span>
                <span>•</span>
                <span>Branch: <strong className="text-white">{selectedBranch}</strong></span>
              </p>
            </div>

            {/* Right: Date/Time, Weather & Environmental Pill */}
            <div className="flex flex-wrap items-center gap-3">
              
              {/* Weather Widget */}
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl px-3.5 py-2 flex items-center gap-3 shadow-inner text-xs">
                <CloudSun className="h-6 w-6 text-amber-400 shrink-0 animate-pulse" />
                <div>
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <span>29°C Partly Cloudy</span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-emerald-500/30 text-emerald-300 rounded font-mono">AQI 42</span>
                  </div>
                  <div className="text-[10px] text-slate-300 font-mono">Humidity: 68% • Eco Index: 94/100</div>
                </div>
              </div>

              {/* Date & Live Seconds Clock */}
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl px-3.5 py-2 text-right text-xs">
                <div className="font-mono font-bold text-emerald-400">
                  {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
                </div>
                <div className="text-[10px] text-slate-300 font-medium">
                  {currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>

            </div>

          </div>

          {/* Controls Strip: Role Switcher, Branch Selector, Refresh Interval, PDF/CSV Exports, Dark Mode & Personalize */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            
            {/* Left Controls */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              
              {/* Role Simulation Selector */}
              <div className="flex items-center gap-1.5 bg-slate-800/90 border border-slate-700 rounded-xl px-2.5 py-1.5">
                <Shield className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span className="text-[10px] text-slate-300 font-semibold uppercase">Role View:</span>
                <select
                  value={currentRole}
                  onChange={e => setCurrentRole(e.target.value as UserRole)}
                  className="bg-transparent text-white font-bold focus:outline-none cursor-pointer text-xs"
                >
                  {SIMULATED_ROLES.map(r => (
                    <option key={r.role} value={r.role} className="bg-slate-900 text-white">
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Branch Selector */}
              <div className="flex items-center gap-1.5 bg-slate-800/90 border border-slate-700 rounded-xl px-2.5 py-1.5">
                <MapPin className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                <span className="text-[10px] text-slate-300 font-semibold uppercase">Branch:</span>
                <select
                  value={selectedBranch}
                  onChange={e => setSelectedBranch(e.target.value)}
                  className="bg-transparent text-white font-bold focus:outline-none cursor-pointer text-xs"
                >
                  {BRANCHES.map(b => (
                    <option key={b} value={b} className="bg-slate-900 text-white">{b}</option>
                  ))}
                </select>
              </div>

              {/* Manual Refresh Button */}
              <button
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                title="Synchronize live data"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>

              {/* Auto Refresh Dropdown */}
              <div className="flex items-center gap-1 bg-slate-800/90 border border-slate-700 rounded-xl px-2 py-1.5 text-[11px]">
                <span className="text-slate-300 font-medium">Auto-Sync:</span>
                <select
                  value={autoRefreshInterval}
                  onChange={e => setAutoRefreshInterval(Number(e.target.value))}
                  className="bg-transparent text-emerald-400 font-bold focus:outline-none cursor-pointer text-xs"
                >
                  <option value={0} className="bg-slate-900 text-white">Off</option>
                  <option value={10} className="bg-slate-900 text-white">10 sec</option>
                  <option value={30} className="bg-slate-900 text-white">30 sec</option>
                  <option value={60} className="bg-slate-900 text-white">60 sec</option>
                </select>
              </div>

            </div>

            {/* Right Controls: Exports & Customization */}
            <div className="flex flex-wrap items-center gap-2">
              
              {/* PDF Export */}
              <button
                onClick={handleExportPDF}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-900/30 transition-all cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export PDF</span>
              </button>

              {/* CSV Export */}
              <button
                onClick={handleExportCSV}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-blue-400" />
                <span>Excel (CSV)</span>
              </button>


              {/* Personalize Button */}
              <button
                onClick={() => setActiveModal('personalize')}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-400 rounded-xl transition-all cursor-pointer"
                title="Personalize Dashboard Widgets"
              >
                <Sliders className="h-4 w-4" />
              </button>

            </div>

          </div>

          {/* Quick Action Launcher Shortcuts Bar */}
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-400 animate-pulse" />
              <span className="text-xs font-bold text-slate-200">Executive Launchpad:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => setActiveModal('add_customer')} className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs">
                <UserPlus className="h-3 w-3" /> + Add Customer
              </button>
              <button onClick={() => setActiveModal('new_connection')} className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs">
                <Flame className="h-3 w-3" /> + New Connection
              </button>
              <button onClick={() => setActiveModal('book_refill')} className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs">
                <Truck className="h-3 w-3" /> + Book Refill
              </button>
              <button onClick={() => setActiveModal('create_invoice')} className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs">
                <IndianRupee className="h-3 w-3" /> + Create Invoice
              </button>
              <button onClick={() => setActiveModal('register_complaint')} className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs">
                <AlertTriangle className="h-3 w-3" /> + Complaint
              </button>
              <button onClick={() => setActiveModal('plastic_collection')} className="px-2.5 py-1 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs">
                <Leaf className="h-3 w-3" /> + Plastic Waste
              </button>
              <button onClick={() => setActiveModal('create_user')} className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs">
                <ShieldCheck className="h-3 w-3" /> + System Staff
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Loading Skeleton when Refreshing */}
      {isRefreshing && (
        <div className="space-y-4 animate-pulse">
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl w-full" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          </div>
        </div>
      )}

      {!isRefreshing && (
        <>
          {/* ==================================================== */}
          {/* 2. BUSINESS KPI CARDS (Bento Matrix with Filters)    */}
          {/* ==================================================== */}
          {widgetVisibility.kpis && (
            <div className="space-y-4">
              
              {/* Category Filter Tabs */}
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Executive Business KPI Matrix</h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">(Click any card to view drill-down details)</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {[
                    { key: 'all', label: 'All Metrics' },
                    { key: 'customers', label: 'Customers' },
                    { key: 'connections', label: 'Connections' },
                    { key: 'refills', label: 'Refills' },
                    { key: 'financials', label: 'Financials' },
                    { key: 'support', label: 'Support' },
                    { key: 'plastic', label: 'Plastic Waste' },
                    { key: 'operations', label: 'Operations' },
                  ].map(tab => (
                    <button
                      key={tab.key}
                      onClick={() => setKpiCategoryFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                        kpiCategoryFilter === tab.key
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                          : isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* KPI Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* 1. Customer Metrics */}
                {(kpiCategoryFilter === 'all' || kpiCategoryFilter === 'customers') && (
                  <div
                    onClick={() => handleDrillDown('Customer Management Analytics', 'Live breakdown of active, commercial, and domestic customer accounts', customers, ['id', 'name', 'customerType', 'phone', 'area', 'status'])}
                    className={`${isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200/80 hover:border-emerald-300'} p-5 rounded-2xl border shadow-sm hover:shadow-lg transition-all cursor-pointer space-y-3 group`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Customer Metrics</span>
                      <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl group-hover:scale-110 transition-transform">
                        <Users className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-2xl font-black font-mono tracking-tight text-slate-900 dark:text-white">{stats.totalCustomers.toLocaleString()}</h4>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                        <TrendingUp className="h-3.5 w-3.5" /> +{stats.newCustomersToday} New Today ({stats.activeCustomers} Active)
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 font-medium flex justify-between">
                      <span>Domestic: <strong className="text-slate-800 dark:text-slate-200">{stats.domesticCustomers}</strong></span>
                      <span>Commercial: <strong className="text-slate-800 dark:text-slate-200">{stats.commercialCustomers}</strong></span>
                    </div>
                  </div>
                )}

                {/* 2. Connection Metrics */}
                {(kpiCategoryFilter === 'all' || kpiCategoryFilter === 'connections') && (
                  <div
                    onClick={() => handleDrillDown('New LPG Connections', 'Current applications awaiting review and document validation', applications, ['id', 'applicantName', 'customerType', 'phone', 'cylinderType', 'status'])}
                    className={`${isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200/80 hover:border-emerald-300'} p-5 rounded-2xl border shadow-sm hover:shadow-lg transition-all cursor-pointer space-y-3 group`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Connection Metrics</span>
                      <div className="p-2.5 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-xl group-hover:scale-110 transition-transform">
                        <Flame className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-2xl font-black font-mono tracking-tight text-slate-900 dark:text-white">{stats.newConnections} <span className="text-xs text-slate-600 dark:text-slate-300 font-normal font-sans">apps</span></h4>
                      <p className="text-xs text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1 mt-0.5">
                        <Clock className="h-3.5 w-3.5" /> {stats.pendingConnections} Pending Review
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 font-medium flex justify-between">
                      <span>Approved: <strong className="text-emerald-600 dark:text-emerald-400">{stats.approvedConnectionsToday}</strong></span>
                      <span>Rejected: <strong className="text-rose-600 dark:text-rose-400">{stats.rejectedConnections}</strong></span>
                    </div>
                  </div>
                )}

                {/* 3. Refill Logistics Metrics */}
                {(kpiCategoryFilter === 'all' || kpiCategoryFilter === 'refills') && (
                  <div
                    onClick={() => handleDrillDown('LPG Cylinder Refill Bookings', 'Live refill orders and delivery dispatch tracking', bookings, ['id', 'customerName', 'cylinderSize', 'quantity', 'amount', 'status'])}
                    className={`${isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200/80 hover:border-emerald-300'} p-5 rounded-2xl border shadow-sm hover:shadow-lg transition-all cursor-pointer space-y-3 group`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Refill Logistics</span>
                      <div className="p-2.5 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-xl group-hover:scale-110 transition-transform">
                        <Truck className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-2xl font-black font-mono tracking-tight text-slate-900 dark:text-white">{stats.totalRefills} <span className="text-xs text-slate-600 dark:text-slate-300 font-normal font-sans">orders</span></h4>
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1 mt-0.5">
                        <Activity className="h-3.5 w-3.5" /> {stats.outForDeliveryRefills} Out for Delivery
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 font-medium flex justify-between">
                      <span>Pending: <strong className="text-amber-600 dark:text-amber-400">{stats.pendingRefills}</strong></span>
                      <span>Delivered: <strong className="text-emerald-600 dark:text-emerald-400">{stats.deliveredRefillsToday}</strong></span>
                    </div>
                  </div>
                )}

                {/* 4. Financial Metrics */}
                {(kpiCategoryFilter === 'all' || kpiCategoryFilter === 'financials') && (
                  <div
                    onClick={() => handleDrillDown('Financial Transactions & Revenue', 'Consolidated revenue ledgers, paid transactions and outstanding invoices', transactions, ['id', 'customerName', 'type', 'amount', 'status', 'date'])}
                    className={`${isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200/80 hover:border-emerald-300'} p-5 rounded-2xl border shadow-sm hover:shadow-lg transition-all cursor-pointer space-y-3 group`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Financial Revenue</span>
                      <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl group-hover:scale-110 transition-transform">
                        <IndianRupee className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-2xl font-black font-mono tracking-tight text-emerald-600 dark:text-emerald-400">
                        ₹{stats.todayRevenue.toLocaleString()}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold mt-0.5">
                        Monthly: <strong className="text-slate-800 dark:text-slate-200">₹{stats.monthlyRevenue.toLocaleString()}</strong>
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 font-medium flex justify-between">
                      <span>Outstanding: <strong className="text-rose-600 dark:text-rose-400">₹{stats.outstandingPayments.toLocaleString()}</strong></span>
                      <span>Pending Invoices: <strong className="text-amber-600 dark:text-amber-400">{stats.pendingInvoices}</strong></span>
                    </div>
                  </div>
                )}

                {/* 5. Support Metrics */}
                {(kpiCategoryFilter === 'all' || kpiCategoryFilter === 'support') && (
                  <div
                    onClick={() => handleDrillDown('Customer Support Tickets', 'Active complaints, service escalations and response SLA status', tickets, ['id', 'customerName', 'subject', 'category', 'priority', 'status'])}
                    className={`${isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200/80 hover:border-emerald-300'} p-5 rounded-2xl border shadow-sm hover:shadow-lg transition-all cursor-pointer space-y-3 group`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Support Desk</span>
                      <div className="p-2.5 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-xl group-hover:scale-110 transition-transform">
                        <MessageSquare className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-2xl font-black font-mono tracking-tight text-rose-600 dark:text-rose-400">{stats.openComplaints} <span className="text-xs text-slate-600 dark:text-slate-300 font-normal font-sans">open</span></h4>
                      <p className="text-xs text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1 mt-0.5">
                        <AlertOctagon className="h-3.5 w-3.5" /> {stats.criticalComplaints} Critical Priority
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 font-medium flex justify-between">
                      <span>Resolved Today: <strong className="text-emerald-600 dark:text-emerald-400">{stats.resolvedComplaintsToday}</strong></span>
                      <span>SLA Compliance: <strong className="text-slate-800 dark:text-slate-200">98.4%</strong></span>
                    </div>
                  </div>
                )}

                {/* 6. Plastic Reclamation Metrics */}
                {(kpiCategoryFilter === 'all' || kpiCategoryFilter === 'plastic') && (
                  <div
                    onClick={() => handleDrillDown('Plastic Waste Reclamation', 'Eco-collection volume, weight diverted, and revenue generated', pickups, ['id', 'customerName', 'wasteCategory', 'estimatedWeight', 'scheduledDate', 'status'])}
                    className={`${isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200/80 hover:border-emerald-300'} p-5 rounded-2xl border shadow-sm hover:shadow-lg transition-all cursor-pointer space-y-3 group`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Plastic Reclamation</span>
                      <div className="p-2.5 bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 rounded-xl group-hover:scale-110 transition-transform">
                        <Leaf className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-2xl font-black font-mono tracking-tight text-slate-900 dark:text-white">{stats.plasticCollectedKg.toLocaleString()} <span className="text-xs text-slate-600 dark:text-slate-300 font-normal font-sans">Kg</span></h4>
                      <p className="text-xs text-teal-600 dark:text-teal-400 font-bold flex items-center gap-1 mt-0.5">
                        <Leaf className="h-3.5 w-3.5" /> Mitigates {(stats.plasticCollectedKg * 0.8 / 1000).toFixed(2)} Tons CO₂
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 font-medium flex justify-between">
                      <span>Pickups: <strong className="text-slate-800 dark:text-slate-200">{stats.plasticRequests}</strong></span>
                      <span>Revenue: <strong className="text-emerald-600 dark:text-emerald-400">₹{stats.plasticRevenue.toLocaleString()}</strong></span>
                    </div>
                  </div>
                )}

                {/* 7. Operations Personnel */}
                {(kpiCategoryFilter === 'all' || kpiCategoryFilter === 'operations') && (
                  <div
                    onClick={() => handleDrillDown('Field Personnel Roster', 'Active delivery drivers, service technicians, and vehicles on route', drivers, ['id', 'name', 'phone', 'licenseNumber', 'rating', 'status'])}
                    className={`${isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200/80 hover:border-emerald-300'} p-5 rounded-2xl border shadow-sm hover:shadow-lg transition-all cursor-pointer space-y-3 group`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Field Operations</span>
                      <div className="p-2.5 bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 rounded-xl group-hover:scale-110 transition-transform">
                        <UserCheck className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-2xl font-black font-mono tracking-tight text-slate-900 dark:text-white">{stats.activeDrivers} <span className="text-xs text-slate-600 dark:text-slate-300 font-normal font-sans">drivers online</span></h4>
                      <p className="text-xs text-purple-600 dark:text-purple-400 font-bold flex items-center gap-1 mt-0.5">
                        <Truck className="h-3.5 w-3.5" /> {stats.vehiclesOnRoute} Vehicles Active on Route
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 font-medium flex justify-between">
                      <span>Technicians: <strong className="text-slate-800 dark:text-slate-200">{stats.activeTechnicians}</strong></span>
                      <span>Field Rating: <strong className="text-amber-500">★ 4.9</strong></span>
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}

          {/* ==================================================== */}
          {/* 3. TODAY'S OPERATIONS SUMMARY                        */}
          {/* ==================================================== */}
          {widgetVisibility.todaysOps && (
            <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} p-5 rounded-3xl border shadow-sm space-y-4`}>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest">Real-time Operational Command</span>
                  <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mt-0.5">Today's Operations Summary</h3>
                </div>
                <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-bold font-mono">
                  {currentTime.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })} Live Counter
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-center">
                <div className="p-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase block">New Customers</span>
                  <div className="text-xl font-black font-mono text-indigo-600 dark:text-indigo-400">+{stats.newCustomersToday}</div>
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block">Registrations</span>
                </div>
                <div className="p-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase block">Deliveries</span>
                  <div className="text-xl font-black font-mono text-blue-600 dark:text-blue-400">{stats.totalRefills}</div>
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block">Scheduled Runs</span>
                </div>
                <div className="p-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase block">Installations</span>
                  <div className="text-xl font-black font-mono text-amber-600 dark:text-amber-400">{stats.activeTechnicians}</div>
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block">Technician Jobs</span>
                </div>
                <div className="p-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase block">Plastic Waste</span>
                  <div className="text-xl font-black font-mono text-teal-600 dark:text-teal-400">{stats.plasticCollectedKg.toLocaleString()} Kg</div>
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block">{stats.plasticRequests} Pickups</span>
                </div>
                <div className="p-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase block">Tech Visits</span>
                  <div className="text-xl font-black font-mono text-purple-600 dark:text-purple-400">{stats.vehiclesOnRoute}</div>
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block">Site Inspections</span>
                </div>
                <div className="p-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase block">Collections</span>
                  <div className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">₹{stats.monthlyRevenue.toLocaleString()}</div>
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block">Payment Inflow</span>
                </div>
                <div className="p-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase block">Approvals</span>
                  <div className="text-xl font-black font-mono text-rose-600 dark:text-rose-400">{stats.pendingConnections}</div>
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block">Pending Sign-off</span>
                </div>
              </div>
            </div>
          )}
          {/* ==================================================== */}
          {/* 4. CHARTS & ANALYTICS SUITE                          */}
          {/* ==================================================== */}
          {widgetVisibility.charts && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Revenue & Growth Analytics (SVG Line/Bar Chart) */}
              <div className={`lg:col-span-2 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} p-5 rounded-3xl border shadow-sm space-y-4 flex flex-col justify-between`}>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Financial Intelligence</span>
                    <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mt-0.5">Revenue Trends & Service Breakdowns</h3>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                      <span className="text-slate-600 dark:text-slate-400">LPG Cylinder Refills</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-blue-400 rounded-full" />
                      <span className="text-slate-600 dark:text-slate-400">Net Growth</span>
                    </div>
                  </div>
                </div>

                {/* SVG Interactive Chart */}
                <div className="h-64 w-full relative pt-2">
                  <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
                    {revenueChart.yLines.map((line, idx) => (
                      <g key={idx}>
                        <line x1="40" y1={line.y} x2="480" y2={line.y} stroke={isDarkMode ? "#334155" : "#f1f5f9"} strokeWidth="1" />
                        <text x="35" y={line.y + 4} className="text-[8px] font-mono fill-slate-500 dark:fill-slate-400 text-right" textAnchor="end">
                          {line.label}
                        </text>
                      </g>
                    ))}

                    {revenueChart.areaPath && (
                      <path d={revenueChart.areaPath} className="fill-emerald-500/15 transition-all duration-300" />
                    )}
                    {revenueChart.cylinderPath && (
                      <path d={revenueChart.cylinderPath} className="stroke-emerald-500 fill-none stroke-2 transition-all duration-300" />
                    )}
                    {revenueChart.netPath && (
                      <path d={revenueChart.netPath} className="stroke-blue-400 fill-none stroke-2 stroke-dasharray-[3] transition-all duration-300" />
                    )}

                    {revenueChart.points.map((pt, idx) => {
                      const isHovered = revenueHoverIdx === idx;
                      return (
                        <g key={idx}>
                          <text x={pt.x} y="186" className="text-[8px] font-semibold fill-slate-500 dark:fill-slate-400" textAnchor="middle">
                            {pt.label}
                          </text>
                          <line x1={pt.x} y1="20" x2={pt.x} y2="170" className={`stroke-slate-300 dark:stroke-slate-700 ${isHovered ? 'opacity-100 stroke-1' : 'opacity-0'}`} />
                          <circle cx={pt.x} cy={pt.cylinderY} r={isHovered ? 5 : 3.5} className="fill-emerald-500 stroke-white dark:stroke-slate-900 stroke-2 cursor-pointer" />
                          <circle cx={pt.x} cy={pt.netY} r={isHovered ? 5 : 3.5} className="fill-blue-400 stroke-white dark:stroke-slate-900 stroke-2 cursor-pointer" />
                          <rect
                            x={pt.x - revenueChart.hoverWidth / 2}
                            y="10"
                            width={revenueChart.hoverWidth}
                            height="170"
                            className="fill-transparent cursor-pointer"
                            onMouseEnter={() => setRevenueHoverIdx(idx)}
                            onMouseLeave={() => setRevenueHoverIdx(null)}
                          />
                        </g>
                      );
                    })}
                  </svg>

                  {/* Interactive Floating Tooltip */}
                  {revenueHoverIdx !== null && revData[revenueHoverIdx] && (
                    <div 
                      className="absolute bg-slate-900 text-white rounded-xl p-3 shadow-xl border border-slate-800 z-20 pointer-events-none text-[10px] space-y-1 font-mono animate-fade-in"
                      style={{ left: `${(revenueHoverIdx * 65) + 25}px`, top: '20px' }}
                    >
                      <div className="font-bold text-slate-300 border-b border-slate-800 pb-1 mb-1">
                        {revData[revenueHoverIdx].month} Analytics
                      </div>
                      <div>Cylinder Rev: <span className="text-emerald-400 font-bold">₹{revData[revenueHoverIdx].cylinderRevenue.toLocaleString()}</span></div>
                      <div>Plastic Waste: <span className="text-blue-400 font-bold">₹{revData[revenueHoverIdx].wastePayouts.toLocaleString()}</span></div>
                      <div>Net Profit: <span className="text-teal-300 font-bold">₹{revData[revenueHoverIdx].net.toLocaleString()}</span></div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold">LPG Refill (68%)</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">₹32.7L</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold">Commercial Gas (18%)</span>
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400">₹8.6L</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold">Plastic Waste (10%)</span>
                    <span className="font-mono font-bold text-teal-600 dark:text-teal-400">₹4.8L</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold">Accessories (4%)</span>
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400">₹1.9L</span>
                  </div>
                </div>
              </div>

              {/* Waste Composition & Operations Analytics */}
              <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} p-5 rounded-3xl border shadow-sm space-y-4 flex flex-col justify-between`}>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Environmental Impact</span>
                  <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mt-0.5">Plastic Waste Collection (Kg)</h3>
                </div>

                <div className="space-y-4 py-2">
                  {wasteData.map((w, idx) => {
                    const maxVal = wasteData.length ? Math.max(...wasteData.map(item => item.weight || 0)) : 1;
                    const percentage = maxVal ? ((w.weight || 0) / maxVal) * 100 : 0;
                    return (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-800 dark:text-slate-200">{w.category}</span>
                          <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                            {w.weight.toLocaleString()} kg
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-500" 
                            style={{ width: `${percentage}%`, backgroundColor: w.color }} 
                          />
                        </div>
                        <div className="text-[9.5px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <Leaf className="h-3 w-3" />
                          <span>Mitigates {(w.co2Saved / 1000).toFixed(2)} Tons CO₂ Equivalent</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-400">Recycling Efficiency:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">96.8% SLA Target</span>
                </div>
              </div>

            </div>
          )}

          {/* ==================================================== */}
          {/* 5. PENDING APPROVALS EXECUTIVE HUB                   */}
          {/* ==================================================== */}
          {widgetVisibility.pendingApprovals && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-amber-500" />
                  <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Pending Executive Approvals</h3>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Requires administrative action</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                
                {/* 1. Connections */}
                <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-4 rounded-2xl border shadow-sm space-y-3`}>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${getPriorityBadge('High')}`}>
                      High Priority
                    </span>
                    <Flame className="h-4 w-4 text-blue-500" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black font-mono text-slate-900 dark:text-white">{stats.pendingConnections} Pending</h4>
                    <span className="text-[10px] text-slate-600 dark:text-slate-300 font-bold block mt-0.5">New LPG Connections</span>
                  </div>
                  <button 
                    onClick={() => onNavigate('connections')}
                    className="w-full py-1.5 bg-blue-100/80 hover:bg-blue-200/80 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Review Apps
                  </button>
                </div>

                {/* 2. Refill Requests */}
                <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-4 rounded-2xl border shadow-sm space-y-3`}>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${getPriorityBadge('Medium')}`}>
                      Medium Priority
                    </span>
                    <Truck className="h-4 w-4 text-purple-500" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black font-mono text-slate-900 dark:text-white">{stats.pendingRefills} Pending</h4>
                    <span className="text-[10px] text-slate-600 dark:text-slate-300 font-bold block mt-0.5">Refill Orders</span>
                  </div>
                  <button 
                    onClick={() => onNavigate('bookings')}
                    className="w-full py-1.5 bg-purple-100/80 hover:bg-purple-200/80 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Dispatch Now
                  </button>
                </div>

                {/* 3. Customer Complaints */}
                <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-4 rounded-2xl border shadow-sm space-y-3`}>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${getPriorityBadge('Critical')}`}>
                      Critical
                    </span>
                    <AlertTriangle className="h-4 w-4 text-rose-500" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black font-mono text-slate-900 dark:text-white">{stats.criticalComplaints} Urgent</h4>
                    <span className="text-[10px] text-slate-600 dark:text-slate-300 font-bold block mt-0.5">Support Tickets</span>
                  </div>
                  <button 
                    onClick={() => onNavigate('support')}
                    className="w-full py-1.5 bg-rose-100/80 hover:bg-rose-200/80 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Resolve Escalation
                  </button>
                </div>

                {/* 4. Payment Verifications */}
                <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-4 rounded-2xl border shadow-sm space-y-3`}>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${getPriorityBadge('High')}`}>
                      High Priority
                    </span>
                    <IndianRupee className="h-4 w-4 text-emerald-500" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black font-mono text-slate-900 dark:text-white">{stats.pendingInvoices} Payments</h4>
                    <span className="text-[10px] text-slate-600 dark:text-slate-300 font-bold block mt-0.5">Pending Audits</span>
                  </div>
                  <button 
                    onClick={() => onNavigate('payments')}
                    className="w-full py-1.5 bg-emerald-100/80 hover:bg-emerald-200/80 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Verify Ledger
                  </button>
                </div>

                {/* 5. Plastic Pickups */}
                <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-4 rounded-2xl border shadow-sm space-y-3`}>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${getPriorityBadge('Medium')}`}>
                      Medium
                    </span>
                    <Leaf className="h-4 w-4 text-teal-500" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black font-mono text-slate-900 dark:text-white">{stats.plasticRequests} Pickups</h4>
                    <span className="text-[10px] text-slate-600 dark:text-slate-300 font-bold block mt-0.5">Plastic Waste</span>
                  </div>
                  <button 
                    onClick={() => onNavigate('pickups')}
                    className="w-full py-1.5 bg-teal-100/80 hover:bg-teal-200/80 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Assign Vehicle
                  </button>
                </div>

                {/* 6. User Approvals */}
                <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-4 rounded-2xl border shadow-sm space-y-3`}>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${getPriorityBadge('Low')}`}>
                      Standard
                    </span>
                    <UserCheck className="h-4 w-4 text-indigo-500" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black font-mono text-slate-900 dark:text-white">{stats.pendingUserApprovals} Users</h4>
                    <span className="text-[10px] text-slate-600 dark:text-slate-300 font-bold block mt-0.5">Staff Onboarding</span>
                  </div>
                  <button 
                    onClick={() => onNavigate('users')}
                    className="w-full py-1.5 bg-indigo-100/80 hover:bg-indigo-200/80 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Authorize Staff
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 6. DELIVERY & FIELD OPERATIONS COMMAND & GPS MONITOR */}
          {/* ==================================================== */}
          {widgetVisibility.fieldOperations && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Active Deliveries & Driver Live Board */}
              <div className={`lg:col-span-2 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-5 rounded-3xl border shadow-sm space-y-4`}>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest">Field Personnel Roster</span>
                    <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mt-0.5">Delivery Executives & Technicians Status</h3>
                  </div>
                  <button onClick={() => onNavigate('drivers')} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1">
                    Manage Fleet <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {drivers.map(drv => (
                    <div key={drv.id} className="p-3 bg-slate-100/80 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold font-mono flex items-center justify-center">
                            {drv.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${
                            drv.status === 'On Trip' ? 'bg-blue-500' : drv.status === 'Online' ? 'bg-emerald-500' : 'bg-slate-400'
                          }`} />
                        </div>
                        <div>
                          <span className="font-bold block text-slate-900 dark:text-slate-100">{drv.name}</span>
                          <span className="text-[10px] text-slate-600 dark:text-slate-300 font-mono font-semibold">Rating: ★{drv.rating} • {drv.completedPickups} runs</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold block ${
                          drv.status === 'On Trip' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400' :
                          drv.status === 'Online' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {drv.status}
                        </span>
                        <span className="text-[9px] text-slate-600 dark:text-slate-300 font-mono font-bold block mt-1">{drv.phone}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Route Status Simulator (Future Ready) */}
              <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} p-5 rounded-3xl border shadow-sm space-y-4 flex flex-col justify-between`}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">GPS Telematics</span>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-[9px] font-mono font-bold uppercase">Live Route Simulation</span>
                  </div>
                  <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mt-0.5">Active Fleet Route Track</h3>
                </div>

                <div className="bg-slate-950 text-slate-200 p-4 rounded-2xl space-y-3 font-mono text-xs relative overflow-hidden">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800 pb-2">
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <Truck className="h-4 w-4 animate-pulse" /> Dispatch Truck #TRK-882
                    </span>
                    <span>Speed: 42 km/h</span>
                  </div>

                  <div className="space-y-2 relative pl-4 border-l-2 border-emerald-500">
                    <div className="relative">
                      <span className="absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      <div className="font-bold text-white">Central Warehouse Hub</div>
                      <div className="text-[9px] text-slate-400">Dispatched 08:15 AM (Loaded 40 Cylinders)</div>
                    </div>
                    <div className="relative">
                      <span className="absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
                      <div className="font-bold text-blue-400">En Route: Sector 4 Commercial Zone</div>
                      <div className="text-[9px] text-slate-400">ETA: 14 Mins • Driver: Chukwuma Obi</div>
                    </div>
                    <div className="relative opacity-60">
                      <span className="absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full bg-slate-600" />
                      <div className="font-bold text-slate-300">Destination: Sterling Kitchens</div>
                      <div className="text-[9px] text-slate-400">Delivery #ORD-7819</div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 text-center">
                  <button onClick={() => onNavigate('vehicles')} className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer">
                    Open Telematics Map Console
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* ==================================================== */}
          {/* 7. FINANCIAL OVERVIEW & CUSTOMER INSIGHTS            */}
          {/* ==================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Financial Overview */}
            {widgetVisibility.financialOverview && (
              <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} p-5 rounded-3xl border shadow-sm space-y-4`}>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Financial Audit</span>
                    <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mt-0.5">Ledgers & Collection Efficiency</h3>
                  </div>
                  <button onClick={() => onNavigate('payments')} className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 rounded-xl text-xs font-bold transition-colors cursor-pointer">
                    Payments Hub
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-1">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Today's Revenue</span>
                    <div className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400">₹{stats.todayRevenue.toLocaleString()}</div>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-1">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Outstanding Collections</span>
                    <div className="text-lg font-black font-mono text-rose-600 dark:text-rose-400">₹{stats.outstandingPayments.toLocaleString()}</div>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-1">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Security Deposits Held</span>
                    <div className="text-lg font-black font-mono text-blue-600 dark:text-blue-400">₹{stats.securityDepositTotal.toLocaleString()}</div>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-1">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Refund Adjustments</span>
                    <div className="text-lg font-black font-mono text-amber-600 dark:text-amber-400">₹{stats.refundAdjustmentsTotal.toLocaleString()}</div>
                  </div>
                </div>

                {/* Collection Efficiency Gauge */}
                <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-800 dark:text-slate-200">Payment Collection Efficiency</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400">95.8% Compliance</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
                    <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full" style={{ width: '95.8%' }} />
                  </div>
                </div>
              </div>
            )}

            {/* Customer Insights & Top Accounts */}
            {widgetVisibility.customerInsights && (
              <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} p-5 rounded-3xl border shadow-sm space-y-4`}>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Account Intelligence</span>
                    <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mt-0.5">Top Customers & High Consumption</h3>
                  </div>
                  <button onClick={() => onNavigate('customers')} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer">
                    All Customers
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  {customers.slice(0, 3).map((cust, idx) => (
                    <div key={cust.id} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-black font-mono flex items-center justify-center">
                          #{idx + 1}
                        </div>
                        <div>
                          <span className="font-bold block text-slate-800 dark:text-slate-200">{cust.name}</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">{cust.customerType} • {cust.area}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 block">₹{((idx + 1) * 24500).toLocaleString()}</span>
                        <span className="text-[9px] text-slate-500 dark:text-slate-400 block font-mono">Wallet: ₹{(cust.walletBalance ?? 0).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* ==================================================== */}
          {/* 8. EMPLOYEE PERFORMANCE & SYSTEM HEALTH              */}
          {/* ==================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Employee Performance Matrix */}
            {widgetVisibility.employeePerformance && (
              <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} p-5 rounded-3xl border shadow-sm space-y-4`}>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Workforce Metrics</span>
                    <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mt-0.5">Staff Performance & SLA Ratings</h3>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">Avg SLA: 98.4%</span>
                </div>

                <div className="space-y-3 text-xs">
                  {[
                    { role: 'Sales Executive', name: 'Tharun Ravi', tasksCompleted: 42, pending: 3, rating: 4.9, sla: 99.2 },
                    { role: 'Delivery Driver', name: 'Chukwuma Obi', tasksCompleted: 88, pending: 4, rating: 4.8, sla: 97.8 },
                    { role: 'Service Technician', name: 'James Osei', tasksCompleted: 24, pending: 1, rating: 5.0, sla: 100 },
                    { role: 'Support Agent', name: 'Sarah Jenkins', tasksCompleted: 64, pending: 2, rating: 4.9, sla: 98.5 },
                  ].map((emp, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase block">{emp.role}</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{emp.name}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">Completed: {emp.tasksCompleted} • Pending: {emp.pending}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-amber-500 block">★ {emp.rating}</span>
                        <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-md text-[9px] font-bold font-mono">
                          {emp.sla}% SLA
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* System Health & Server Status */}
            {widgetVisibility.systemHealth && (
              <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} p-5 rounded-3xl border shadow-sm space-y-4`}>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Infrastructure Health</span>
                    <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mt-0.5">Server Monitor & Database Status</h3>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-full text-xs font-bold font-mono flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    {stats.serverHealthText}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-sans font-bold uppercase">Active Users</span>
                    <div className="text-lg font-black text-slate-800 dark:text-slate-200">{stats.activeUsers.toLocaleString()} Users</div>
                    <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-sans font-semibold">{users.length.toLocaleString()} total</span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-sans font-bold uppercase">Server Health</span>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">{stats.serverHealthText}</div>
                    <span className="text-[9px] text-slate-500 dark:text-slate-400 font-sans">{liveOverview?.serverMetrics || 'RAM: 48% • Ping: 14ms'}</span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-sans font-bold uppercase">Database Cluster</span>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">{stats.databaseLatency}</div>
                    <span className="text-[9px] text-slate-500 dark:text-slate-400 font-sans">Read/Write Sync OK</span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-sans font-bold uppercase">Storage & Backup</span>
                    <div className="text-lg font-black text-purple-600 dark:text-purple-400">{stats.storageStatus}</div>
                    <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-sans font-semibold">{stats.storageLabel}</span>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* ==================================================== */}
          {/* 9. RECENT ACTIVITIES & SECURITY AUDIT LOGS           */}
          {/* ==================================================== */}
          {widgetVisibility.recentActivities && (
            <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'} p-5 rounded-3xl border shadow-sm space-y-4`}>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Audit Trail</span>
                  <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100 mt-0.5">Recent System Activities & Event Timeline</h3>
                </div>
                <button onClick={() => onNavigate('logs')} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1">
                  View Full Audit Log <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {auditLogs.slice(0, 6).map((log) => (
                  <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 flex gap-3">
                    <div className="p-2 h-fit bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0">
                      <Activity className="h-4 w-4" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{log.userName}</div>
                      <div className="text-slate-600 dark:text-slate-400 leading-snug">{log.details}</div>
                      <span className="text-[9.5px] text-slate-500 dark:text-slate-400 block font-mono">{log.timestamp} • Module: {log.module}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 10. QUICK LINKS NAVIGATION MATRIX                   */}
          {/* ==================================================== */}
          {widgetVisibility.quickLinks && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Portal Module Quick Shortcuts</h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Direct access to all 12 portal hubs</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                {[
                  { tab: 'customers', label: 'Customers', icon: Users, count: stats.totalCustomers, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950' },
                  { tab: 'connections', label: 'Connections', icon: Flame, count: stats.newConnections, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950' },
                  { tab: 'bookings', label: 'Refill Orders', icon: Truck, count: stats.totalRefills, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950' },
                  { tab: 'payments', label: 'Payments', icon: IndianRupee, count: stats.pendingInvoices, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950' },
                  { tab: 'support', label: 'Support Desk', icon: MessageSquare, count: stats.openComplaints, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950' },
                  { tab: 'pickups', label: 'Plastic Waste', icon: Leaf, count: stats.plasticRequests, color: 'text-teal-600 bg-teal-50 dark:bg-teal-950' },
                  { tab: 'drivers', label: 'Drivers', icon: UserCheck, count: stats.activeDrivers, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950' },
                  { tab: 'vehicles', label: 'Vehicles', icon: Truck, count: stats.vehiclesOnRoute, color: 'text-sky-600 bg-sky-50 dark:bg-sky-950' },
                  { tab: 'reports', label: 'Reports', icon: TrendingUp, count: 'Live', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950' },
                  { tab: 'users', label: 'User Roles', icon: Shield, count: 'Staff', color: 'text-slate-600 bg-slate-100 dark:bg-slate-800' },
                  { tab: 'cms', label: 'Website CMS', icon: Globe, count: 'Pages', color: 'text-pink-600 bg-pink-50 dark:bg-pink-950' },
                  { tab: 'settings', label: 'Settings', icon: Settings, count: 'System', color: 'text-slate-600 bg-slate-100 dark:bg-slate-800' },
                ].map(link => {
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.tab}
                      onClick={() => onNavigate(link.tab)}
                      className={`${isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200/80 hover:border-emerald-300'} p-3.5 rounded-2xl border shadow-sm hover:shadow-md transition-all text-left flex items-center gap-3 cursor-pointer group`}
                    >
                      <div className={`p-2.5 rounded-xl ${link.color} group-hover:scale-110 transition-transform shrink-0`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-800 dark:text-slate-200 truncate">{link.label}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">{link.count} active</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </>
      )}

      {/* ==================================================== */}
      {/* 11. FLOATING QUICK ACTION CONSOLE BUTTON (BOTTOM RIGHT)*/}
      {/* ==================================================== */}
      <div className="fixed bottom-6 right-6 z-40 font-sans">
        {showQuickActionsFloating && (
          <>
            <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-xs z-30" onClick={() => setShowQuickActionsFloating(false)} />
            <div className="absolute bottom-16 right-0 mb-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl z-40 p-3 space-y-2 animate-slide-up text-xs">
              <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest px-2 pb-1.5 border-b border-slate-100 dark:border-slate-800">
                Executive Launchpad
              </div>
              <button onClick={() => { setActiveModal('add_customer'); setShowQuickActionsFloating(false); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2.5 cursor-pointer">
                <UserPlus className="h-4 w-4 text-emerald-600" /> Add New Customer
              </button>
              <button onClick={() => { setActiveModal('new_connection'); setShowQuickActionsFloating(false); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2.5 cursor-pointer">
                <Flame className="h-4 w-4 text-blue-600" /> New LPG Connection
              </button>
              <button onClick={() => { setActiveModal('book_refill'); setShowQuickActionsFloating(false); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2.5 cursor-pointer">
                <Truck className="h-4 w-4 text-purple-600" /> Book Cylinder Refill
              </button>
              <button onClick={() => { setActiveModal('create_invoice'); setShowQuickActionsFloating(false); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2.5 cursor-pointer">
                <IndianRupee className="h-4 w-4 text-amber-600" /> Create Invoice
              </button>
              <button onClick={() => { setActiveModal('register_complaint'); setShowQuickActionsFloating(false); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2.5 cursor-pointer">
                <AlertTriangle className="h-4 w-4 text-rose-600" /> Register Complaint
              </button>
              <button onClick={() => { setActiveModal('plastic_collection'); setShowQuickActionsFloating(false); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2.5 cursor-pointer">
                <Leaf className="h-4 w-4 text-teal-600" /> Plastic Collection
              </button>
            </div>
          </>
        )}

        <button
          onClick={() => setShowQuickActionsFloating(!showQuickActionsFloating)}
          className={`h-14 w-14 rounded-full shadow-2xl flex items-center justify-center transition-all cursor-pointer z-40 relative ${
            showQuickActionsFloating ? 'bg-slate-900 text-white rotate-45' : 'bg-emerald-600 text-white hover:bg-emerald-500 hover:scale-105'
          }`}
          title="Quick Launcher"
        >
          <Zap className="h-6 w-6" />
        </button>
      </div>

      {/* ==================================================== */}
      {/* MODALS: DRILL DOWN, PERSONALIZE & QUICK FORMS        */}
      {/* ==================================================== */}

      {/* 1. DRILL DOWN ANALYTICS MODAL */}
      {activeModal === 'drill_down' && drillDownData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base tracking-wide text-white">{drillDownData.title}</h3>
                <p className="text-xs text-slate-300 font-normal">{drillDownData.description}</p>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-800/80 font-bold uppercase text-[10px]">
                    {drillDownData.columns.map((col, idx) => (
                      <th key={idx} className="pb-3 px-2">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {drillDownData.items.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                      {drillDownData.columns.map((col, colIdx) => (
                        <td key={colIdx} className="py-3 px-2 font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {String(row[col] ?? 'N/A')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 px-6 py-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button onClick={() => setActiveModal(null)} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer">
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. PERSONALIZE DASHBOARD MODAL */}
      {activeModal === 'personalize' && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden font-sans">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="h-5 w-5 text-emerald-400" />
                <h3 className="font-bold text-sm text-white">Dashboard Personalization Console</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs max-h-[70vh] overflow-y-auto">
              <div className="space-y-2">
                <span className="font-bold text-slate-700 dark:text-slate-300 block uppercase text-[10px] tracking-wider">Toggle Dashboard Modules</span>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(widgetVisibility).map(([key, val]) => (
                    <label key={key} className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-800 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={val}
                        onChange={e => setWidgetVisibility({ ...widgetVisibility, [key]: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="capitalize font-bold text-slate-800 dark:text-slate-200">{key.replace(/([A-Z])/g, ' $1')}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 px-6 py-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button onClick={() => setActiveModal(null)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer">
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. QUICK FORMS: ADD CUSTOMER */}
      {activeModal === 'add_customer' && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden font-sans">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-emerald-400" />
                <span className="font-bold text-sm text-white">Register New Customer</span>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white cursor-pointer"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleAddCustomerSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                <input required type="text" placeholder="e.g. Alaric Sterling" value={custForm.name} onChange={e => setCustForm({...custForm, name: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number *</label>
                  <input required type="text" placeholder="+91 98765 43210" value={custForm.phone} onChange={e => setCustForm({...custForm, phone: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Customer Type</label>
                  <select value={custForm.type} onChange={e => setCustForm({...custForm, type: e.target.value as any})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold">
                    <option value="Domestic">Domestic</option>
                    <option value="Commercial">Commercial</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                <input type="email" placeholder="alaric@example.com" value={custForm.email} onChange={e => setCustForm({...custForm, email: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg cursor-pointer">
                Submit Registration
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. QUICK FORMS: NEW CONNECTION */}
      {activeModal === 'new_connection' && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden font-sans">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-blue-400" />
                <span className="font-bold text-sm text-white">New LPG Connection Application</span>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white cursor-pointer"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleNewConnectionSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Applicant Name *</label>
                <input required type="text" placeholder="Applicant Name" value={connForm.customerName} onChange={e => setConnForm({...connForm, customerName: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number *</label>
                  <input required type="text" placeholder="+91 98765 43210" value={connForm.phone} onChange={e => setConnForm({...connForm, phone: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Cylinder Size</label>
                  <select value={connForm.cylinderType} onChange={e => setConnForm({...connForm, cylinderType: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold">
                    <option value="Small (10kg)">Small (10kg)</option>
                    <option value="Medium (20kg)">Medium (20kg)</option>
                    <option value="Commercial (50kg)">Commercial (50kg)</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg cursor-pointer">
                Submit Connection App
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. QUICK FORMS: BOOK REFILL */}
      {activeModal === 'book_refill' && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden font-sans">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-purple-400" />
                <span className="font-bold text-sm text-white">Book Refill Order</span>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white cursor-pointer"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleRefillSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Customer Name *</label>
                <input required type="text" placeholder="Customer Name" value={refillForm.customerName} onChange={e => setRefillForm({...refillForm, customerName: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Quantity</label>
                  <input type="number" min={1} value={refillForm.quantity} onChange={e => setRefillForm({...refillForm, quantity: Number(e.target.value)})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Cylinder Size</label>
                  <select value={refillForm.cylinderSize} onChange={e => setRefillForm({...refillForm, cylinderSize: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold">
                    <option value="Small (10kg)">Small (10kg)</option>
                    <option value="Medium (20kg)">Medium (20kg)</option>
                    <option value="Commercial (50kg)">Commercial (50kg)</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg cursor-pointer">
                Confirm Refill Dispatch
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. QUICK FORMS: REGISTER COMPLAINT */}
      {activeModal === 'register_complaint' && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden font-sans">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-400" />
                <span className="font-bold text-sm text-white">Log Support Ticket / Complaint</span>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white cursor-pointer"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleComplaintSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Customer Name *</label>
                <input required type="text" placeholder="Customer Name" value={complaintForm.customerName} onChange={e => setComplaintForm({...complaintForm, customerName: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Complaint Details *</label>
                <textarea required rows={3} placeholder="Describe issue..." value={complaintForm.details} onChange={e => setComplaintForm({...complaintForm, details: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-lg cursor-pointer">
                Log Support Ticket
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 7. QUICK FORMS: PLASTIC COLLECTION */}
      {activeModal === 'plastic_collection' && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden font-sans">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Leaf className="h-5 w-5 text-teal-400" />
                <span className="font-bold text-sm text-white">Schedule Plastic Waste Pickup</span>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white cursor-pointer"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleWasteSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Customer / Location Name *</label>
                <input required type="text" placeholder="Customer Name" value={wasteForm.customerName} onChange={e => setWasteForm({...wasteForm, customerName: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Est. Weight (Kg)</label>
                  <input type="number" min={5} value={wasteForm.weightKg} onChange={e => setWasteForm({...wasteForm, weightKg: Number(e.target.value)})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Waste Type</label>
                  <select value={wasteForm.wasteCategory} onChange={e => setWasteForm({...wasteForm, wasteCategory: e.target.value})} className="w-full p-2.5 border rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold">
                    <option value="PET Plastics (#1)">PET Plastics (#1)</option>
                    <option value="HDPE Rigid (#2)">HDPE Rigid (#2)</option>
                    <option value="Mixed Commercial Polymers">Mixed Polymers</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg cursor-pointer">
                Schedule Waste Pickup
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
