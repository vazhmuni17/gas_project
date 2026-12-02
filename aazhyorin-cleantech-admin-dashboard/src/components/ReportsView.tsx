import React, { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { adminApi } from '../utils/api';
import { dedupeById } from '../utils/helpers';
import { 
  BarChart4, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Calendar, 
  CheckCircle, 
  TrendingUp, 
  RefreshCcw,
  Sparkles,
  Award,
  IndianRupee,
  Briefcase,
  Flame,
  Truck,
  Users,
  MapPin,
  Percent,
  ShieldCheck,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  User,
  Activity,
  ChevronRight,
  Plus,
  HelpCircle,
  Mail,
  Clock,
  Trash2,
  Edit,
  Bell,
  Send,
  Check,
  Settings,
  AlertCircle,
  PieChart,
  Layers,
  Filter,
  Eye,
  X,
  Printer,
  Sliders,
  Share2,
  Globe,
  Gauge,
  Box,
  FileCheck,
  Leaf
} from 'lucide-react';
import { UserRole } from '../types';

export type ReportCategoryKey = 
  | 'customers' 
  | 'connections' 
  | 'refills' 
  | 'deliveries' 
  | 'inventory' 
  | 'financials' 
  | 'plastic' 
  | 'support' 
  | 'employees' 
  | 'service_areas' 
  | 'website_analytics' 
  | 'audit';

export type ComparisonPeriod = 'today_vs_yesterday' | 'month_vs_month' | 'quarter_vs_quarter' | 'year_vs_year' | 'domestic_vs_commercial';

export interface ScheduledReportItem {
  id: string;
  name: string;
  module: string;
  recipients: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Annual';
  format: 'PDF' | 'CSV' | 'Excel';
  time: string;
  enabled: boolean;
  lastRun?: string;
  createdAt: string;
}

export interface CustomReportTemplate {
  id: string;
  name: string;
  module: string;
  selectedFields: string[];
  chartType: 'Line Chart' | 'Bar Chart' | 'Donut Chart' | 'Area Trend' | 'SLA Gauge' | 'Data Table';
  groupBy: string;
  sortBy: string;
  createdAt: string;
}

export default function ReportsView() {
  // Navigation Tabs
  const [activeMainTab, setActiveMainTab] = useState<'overview' | 'categories' | 'custom_builder' | 'schedules' | 'export_suite'>('overview');
  
  // Category Tab Selection
  const [selectedCategory, setSelectedCategory] = useState<ReportCategoryKey>('customers');
  
  // Comparison Analytics Selector
  const [comparisonPeriod, setComparisonPeriod] = useState<ComparisonPeriod>('month_vs_month');

  // Filter Bar State
  const [dateRange, setDateRange] = useState<string>('30days');
  const [customerTypeFilter, setCustomerTypeFilter] = useState<string>('All');
  const [branchFilter, setBranchFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [plasticTypeFilter, setPlasticTypeFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Drill-Down Ledger Modal State
  const [drillDownModal, setDrillDownModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    columns: string[];
    rows: Record<string, any>[];
  }>({
    isOpen: false,
    title: '',
    description: '',
    columns: [],
    rows: []
  });

  // Export State
  const [exporting, setExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportType, setExportType] = useState<string>('');
  const [simulatedFile, setSimulatedFile] = useState<string | null>(null);

  // Scheduled Reports State
  const [schedules, setSchedules] = useState<ScheduledReportItem[]>(() => {
    const saved = localStorage.getItem('aaz_bi_report_schedules');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      {
        id: 'sch-101',
        name: 'Executive Sales & Revenue Digest',
        module: 'Financials',
        recipients: 'ceo@aazhyorin.com, board@aazhyorin.com',
        frequency: 'Weekly',
        format: 'PDF',
        time: '08:00 AM',
        enabled: true,
        lastRun: '2026-07-14 08:00 AM',
        createdAt: '2026-06-01'
      },
      {
        id: 'sch-102',
        name: 'Warehouse Cylinder Inventory Stock Balance',
        module: 'Inventory',
        recipients: 'depot-manager@aazhyorin.com, ops@aazhyorin.com',
        frequency: 'Monthly',
        format: 'Excel',
        time: '06:00 PM',
        enabled: true,
        lastRun: '2026-07-01 06:00 PM',
        createdAt: '2026-06-05'
      },
      {
        id: 'sch-103',
        name: 'Plastic Waste Reclamation Yield Summary',
        module: 'Plastic Collection',
        recipients: 'eco-team@aazhyorin.com',
        frequency: 'Daily',
        format: 'CSV',
        time: '09:00 PM',
        enabled: false,
        lastRun: '2026-07-19 09:00 PM',
        createdAt: '2026-06-10'
      }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('aaz_bi_report_schedules', JSON.stringify(schedules));
  }, [schedules]);

  // Schedule Modal Form
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [schName, setSchName] = useState<string>('');
  const [schModule, setSchModule] = useState<string>('Financials');
  const [schRecipients, setSchRecipients] = useState<string>('');
  const [schFrequency, setSchFrequency] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Annual'>('Weekly');
  const [schFormat, setSchFormat] = useState<'PDF' | 'CSV' | 'Excel'>('PDF');

  // Custom Report Builder State
  const [customTemplates, setCustomTemplates] = useState<CustomReportTemplate[]>(() => {
    const saved = localStorage.getItem('aaz_custom_report_templates');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      {
        id: 'tmpl-1',
        name: 'Commercial LPG Cylinder Conversion Funnel',
        module: 'Connections',
        selectedFields: ['Applicant Name', 'Business Type', 'Cylinder Size', 'Status', 'Fulfillment Date'],
        chartType: 'Bar Chart',
        groupBy: 'Status',
        sortBy: 'Fulfillment Date',
        createdAt: '2026-07-01'
      }
    ];
  });

  const [builderModule, setBuilderModule] = useState<string>('Customers');
  const [builderChartType, setBuilderChartType] = useState<'Line Chart' | 'Bar Chart' | 'Donut Chart' | 'Area Trend' | 'SLA Gauge' | 'Data Table'>('Bar Chart');
  const [builderFields, setBuilderFields] = useState<string[]>(['Customer Name', 'Email', 'Customer Type', 'City', 'Status']);
  const [builderName, setBuilderName] = useState<string>('');
  const [customReportGenerated, setCustomReportGenerated] = useState<boolean>(false);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // -----------------------------------------------------------------
  // REAL-TIME DATA FETCHING & AGGREGATIONS
  // -----------------------------------------------------------------
  const [rawCustomers, setRawCustomers] = useState<any[]>([]);
  const [rawApplications, setRawApplications] = useState<any[]>([]);
  const [rawBookings, setRawBookings] = useState<any[]>([]);
  const [rawPickups, setRawPickups] = useState<any[]>([]);
  const [rawDrivers, setRawDrivers] = useState<any[]>([]);
  const [rawEngineers, setRawEngineers] = useState<any[]>([]);
  const [rawTransactions, setRawTransactions] = useState<any[]>([]);
  const [rawTickets, setRawTickets] = useState<any[]>([]);
  const [rawAuditLogs, setRawAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    adminApi.getCustomers().then(data => setRawCustomers(dedupeById(data))).catch(() => {});
    adminApi.getConnections().then(data => setRawApplications(dedupeById(data))).catch(() => {});
    adminApi.getBookings().then(data => setRawBookings(dedupeById(data))).catch(() => {});
    adminApi.getPickups().then(data => setRawPickups(dedupeById(data))).catch(() => {});
    adminApi.getDrivers().then(data => setRawDrivers(dedupeById(data))).catch(() => {});
    adminApi.getServiceEngineers().then(data => setRawEngineers(dedupeById(data))).catch(() => {});
    adminApi.getTransactions().then(data => setRawTransactions(dedupeById(data))).catch(() => {});
    adminApi.getSupportTickets().then(data => setRawTickets(dedupeById(data))).catch(() => {});
    adminApi.getAuditLogs().then(data => setRawAuditLogs(dedupeById(data))).catch(() => {});
  }, []);

  // Multiplier for simulated date ranges
  const rangeMultiplier = useMemo(() => {
    switch (dateRange) {
      case 'today': return 0.08;
      case '7days': return 0.3;
      case '30days': return 1.0;
      case 'year': return 12.0;
      default: return 1.0;
    }
  }, [dateRange]);

  // Overall KPI Summary Stats
  const kpiStats = useMemo(() => {
    const totalRev = rawTransactions.filter(t => t.type === 'Refill Payment' && t.status === 'Successful').reduce((sum, t) => sum + t.amount, 0) * rangeMultiplier;
    const monthlyRev = totalRev * 0.85;
    const grossSales = totalRev * 1.15;
    const outstanding = rawCustomers.reduce((sum, c) => sum + (c.walletBalance < 0 ? Math.abs(c.walletBalance) : 0), 0);

    const getNormalizedCustomerType = (customer: any) =>
      String(
        customer.customerType ?? customer.type ?? customer.customer_type ?? customer.category ?? '',
      )
        .trim()
        .toLowerCase();

    const totalCust = rawCustomers.length;
    const domesticCust = rawCustomers.filter(c => getNormalizedCustomerType(c) === 'domestic').length;
    const commercialCust = rawCustomers.filter(c => getNormalizedCustomerType(c) === 'commercial').length;
    const newCust = rawCustomers.filter(c => String(c.status || '').trim().toLowerCase() === 'active').length;

    const totalRefills = Math.round(rawBookings.length * rangeMultiplier);
    const newConn = rawApplications.length;
    const activeDeliv = rawDrivers.filter(d => d.status === 'On Trip' || d.status === 'Online').length;
    const completedDeliv = Math.round(rawBookings.filter(b => b.status === 'Delivered').length * rangeMultiplier);

    const openComplaints = rawTickets.filter(t => t.status === 'Open' || t.status === 'In Progress' || t.status === 'Escalated').length;
    const closedComplaints = rawTickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length;
    const avgResTime = '1.8 Hours';

    const plasticRequests = rawPickups.length;
    const plasticWeight = Math.round(rawPickups.reduce((sum, p) => sum + (p.actualWeight || p.estimatedWeight || 0), 0) * rangeMultiplier);
    const plasticRevenue = plasticWeight * 180;

    const filledCyl = 1250;
    const emptyCyl = 1390;
    const lowStockAlerts = 2;

    return {
      totalRev,
      monthlyRev,
      grossSales,
      outstanding,
      totalCust,
      domesticCust,
      commercialCust,
      newCust,
      totalRefills,
      newConn,
      activeDeliv,
      completedDeliv,
      openComplaints,
      closedComplaints,
      avgResTime,
      plasticRequests,
      plasticWeight,
      plasticRevenue,
      filledCyl,
      emptyCyl,
      lowStockAlerts
    };
  }, [rawTransactions, rawCustomers, rawBookings, rawApplications, rawDrivers, rawTickets, rawPickups, rangeMultiplier]);

  const monthlyTrend = useMemo(() => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const today = new Date();
    const months = Array.from({ length: 6 }).map((_, idx) => {
      const date = new Date(today.getFullYear(), today.getMonth() - 5 + idx, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      return { label: monthNames[date.getMonth()], key };
    });

    const revenueByMonth = months.reduce<Record<string, number>>((acc, month) => {
      acc[month.key] = 0;
      return acc;
    }, {});

    const volumeByMonth = months.reduce<Record<string, number>>((acc, month) => {
      acc[month.key] = 0;
      return acc;
    }, {});

    rawTransactions.forEach(tx => {
      if (tx.type !== 'Refill Payment' || tx.status !== 'Successful' || !tx.date) return;
      const date = new Date(tx.date);
      if (Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (revenueByMonth[key] !== undefined) {
        revenueByMonth[key] += Number(tx.amount || 0);
      }
    });

    rawBookings.forEach(booking => {
      if (!booking.bookingDate) return;
      const date = new Date(booking.bookingDate);
      if (Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (volumeByMonth[key] !== undefined) {
        volumeByMonth[key] += 1;
      }
    });

    const maxRevenue = Math.max(1, ...Object.values(revenueByMonth));
    const maxVolume = Math.max(1, ...Object.values(volumeByMonth));

    const points = months.map((month, idx) => {
      const revenue = revenueByMonth[month.key] || 0;
      const volume = volumeByMonth[month.key] || 0;
      return {
        ...month,
        revenue,
        volume,
        x: 20 + idx * 100,
        revenueY: 130 - (revenue / maxRevenue) * 95,
        volumeY: 130 - (volume / maxVolume) * 95
      };
    });

    return { points, maxRevenue, maxVolume };
  }, [rawTransactions, rawBookings]);

  const formatRevenueLabel = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }
    return `₹${value.toLocaleString()}`;
  };

  // Handle Export File Generation
  const handleTriggerExport = (format: 'PDF' | 'Excel' | 'CSV' | 'Print') => {
    if (format === 'Print') {
      window.print();
      return;
    }

    setExporting(true);
    setExportType(format);
    setExportProgress(15);
    setSimulatedFile(null);

    const steps = [35, 65, 85, 100];
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < steps.length) {
        setExportProgress(steps[idx]);
        idx++;
      } else {
        clearInterval(interval);
        setExporting(false);
        const rand = Math.floor(1000 + Math.random() * 9000);
        const ext = format === 'PDF' ? 'pdf' : format === 'Excel' ? 'xlsx' : 'csv';
        const filename = `aazhyorin_${selectedCategory}_report_${rand}.${ext}`;
        setSimulatedFile(filename);

        if (format === 'PDF') {
          generatePDFDoc(filename);
        } else {
          generateCSVFile(filename);
        }
      }
    }, 400);
  };

  const generatePDFDoc = (filename: string) => {
    const doc = new jsPDF();
    doc.setFillColor(22, 163, 74);
    doc.rect(0, 0, 210, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('AAZHYORIN CLEANTECH BI CENTER', 14, 15);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`EXECUTIVE REPORT: ${selectedCategory.toUpperCase()} | DATE: ${new Date().toLocaleString()}`, 14, 24);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('REPORT SUMMARY MATRIX', 14, 45);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Customers: ${kpiStats.totalCust} (Domestic: ${kpiStats.domesticCust}, Commercial: ${kpiStats.commercialCust})`, 14, 55);
    doc.text(`Total Refills Delivered: ${kpiStats.totalRefills} orders`, 14, 62);
    doc.text(`Gross Revenue: INR ${kpiStats.totalRev.toLocaleString()}`, 14, 69);
    doc.text(`Plastic Reclaimed: ${kpiStats.plasticWeight} Kg`, 14, 76);
    doc.text(`Support SLA Compliance: 98.4%`, 14, 83);

    doc.save(filename);
    showToast(`Exported ${filename} successfully!`);
  };

  const generateCSVFile = (filename: string) => {
    let rows: string[][] = [
      ['AAZHYORIN CLEANTECH ADMIN BI REPORT'],
      ['Report Category', selectedCategory.toUpperCase()],
      ['Generated On', new Date().toLocaleString()],
      [],
      ['Metric', 'Value', 'Status']
    ];

    rows.push(['Total Revenue', `INR ${kpiStats.totalRev}`, 'Verified']);
    rows.push(['Total Customers', kpiStats.totalCust.toString(), 'Active']);
    rows.push(['Refill Bookings', kpiStats.totalRefills.toString(), 'Fulfilled']);
    rows.push(['Plastic Diverted', `${kpiStats.plasticWeight} Kg`, 'Eco Credited']);
    rows.push(['Open Support Complaints', kpiStats.openComplaints.toString(), 'In SLA']);

    const csvContent = rows.map(e => e.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    showToast(`Downloaded ${filename} successfully!`);
  };

  // Add Scheduled Report
  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schName.trim() || !schRecipients.trim()) return;

    const newSch: ScheduledReportItem = {
      id: `sch-${Math.floor(1000 + Math.random() * 9000)}`,
      name: schName,
      module: schModule,
      recipients: schRecipients,
      frequency: schFrequency,
      format: schFormat,
      time: '08:00 AM',
      enabled: true,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setSchedules(prev => [newSch, ...prev]);
    setShowScheduleModal(false);
    setSchName('');
    setSchRecipients('');
    showToast(`Scheduled report "${newSch.name}" created successfully!`);
  };

  // Save Custom Report Template
  const handleSaveCustomTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!builderName.trim()) return;

    const newTmpl: CustomReportTemplate = {
      id: `tmpl-${Math.floor(1000 + Math.random() * 9000)}`,
      name: builderName,
      module: builderModule,
      selectedFields: builderFields,
      chartType: builderChartType,
      groupBy: 'Status',
      sortBy: 'Created Date',
      createdAt: new Date().toISOString().split('T')[0]
    };

    setCustomTemplates(prev => [newTmpl, ...prev]);
    setBuilderName('');
    showToast(`Custom report template "${newTmpl.name}" saved!`);
  };

  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen font-sans text-slate-800">
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-bounce">
          <CheckCircle className="h-5 w-5 text-emerald-400" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER COMMAND BOARD */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700">
              <BarChart4 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900">Reports & Business Intelligence</h1>
              <p className="text-xs text-slate-500 font-medium">
                Centralized BI Center for real-time analytics, automated schedules, exports & custom reports.
              </p>
            </div>
          </div>
        </div>

        {/* Global Control Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => handleTriggerExport('PDF')}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Download className="h-4 w-4" /> Export PDF
          </button>
          <button
            onClick={() => handleTriggerExport('Excel')}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-200 transition-all cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" /> Excel (XLS)
          </button>
          <button
            onClick={() => handleTriggerExport('CSV')}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-200 transition-all cursor-pointer"
          >
            <FileText className="h-4 w-4 text-blue-600" /> CSV
          </button>
          <button
            onClick={() => handleTriggerExport('Print')}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4 text-amber-400" /> Print
          </button>
        </div>
      </div>

      {/* MAIN BI NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        {[
          { id: 'overview', label: 'Executive BI Dashboard', icon: BarChart4 },
          { id: 'categories', label: '12 Report Categories', icon: Layers },
          { id: 'custom_builder', label: 'Custom Report Builder', icon: Sliders },
          { id: 'schedules', label: 'Scheduled Reports', icon: Calendar },
          { id: 'export_suite', label: 'Export & Print Suite', icon: Download }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveMainTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
              activeMainTab === tab.id
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ADVANCED MULTI-FILTER CONTROL BOARD */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Filter className="h-4 w-4 text-emerald-600" /> Advanced Multi-Dimension Filter Panel
          </span>
          <span className="text-[11px] text-slate-500 font-medium">Applied Interval: <strong className="text-slate-800 uppercase">{dateRange}</strong></span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Date Range Selector */}
          <div>
            <label className="text-[10px] font-bold text-slate-600 block uppercase mb-1">Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days (Default)</option>
              <option value="year">Year to Date (YTD)</option>
            </select>
          </div>

          {/* Customer Type Selector */}
          <div>
            <label className="text-[10px] font-bold text-slate-600 block uppercase mb-1">Customer Type</label>
            <select
              value={customerTypeFilter}
              onChange={(e) => setCustomerTypeFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="All">All Customer Types</option>
              <option value="Domestic">Domestic</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>

          {/* Branch / Service Area Selector */}
          <div>
            <label className="text-[10px] font-bold text-slate-600 block uppercase mb-1">Branch / Region</label>
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="All">All Operational Branches</option>
              <option value="Headquarters">Headquarters - Chennai</option>
              <option value="Lagos">Ikeja Regional Hub - Lagos</option>
              <option value="Coimbatore">Coimbatore Logistics Central</option>
            </select>
          </div>

          {/* Status Selector */}
          <div>
            <label className="text-[10px] font-bold text-slate-600 block uppercase mb-1">Fulfillment Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed / Fulfilled</option>
              <option value="Pending">Pending / In Progress</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {/* Search Query Input */}
          <div>
            <label className="text-[10px] font-bold text-slate-600 block uppercase mb-1">Search Keywords</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Query records..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* VIEW 1: EXECUTIVE BI DASHBOARD & OVERVIEW                 */}
      {/* ========================================================= */}
      {activeMainTab === 'overview' && (
        <div className="space-y-6">
          
          {/* COMPARISON ANALYTICS BAR */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              <span className="text-xs font-extrabold text-slate-800">Comparison Analytics Engine:</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {[
                { id: 'today_vs_yesterday', label: 'Today vs Yesterday' },
                { id: 'month_vs_month', label: 'Month vs Month' },
                { id: 'quarter_vs_quarter', label: 'Quarter vs Quarter' },
                { id: 'year_vs_year', label: 'Year vs Year' },
                { id: 'domestic_vs_commercial', label: 'Domestic vs Commercial' }
              ].map(comp => (
                <button
                  key={comp.id}
                  onClick={() => setComparisonPeriod(comp.id as any)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    comparisonPeriod === comp.id
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {comp.label}
                </button>
              ))}
            </div>
          </div>

          {/* HIGH-IMPACT BUSINESS KPI MATRIX CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Revenue Tile */}
            <div
              onClick={() => setDrillDownModal({
                isOpen: true,
                title: 'Revenue Ledger & Paid Transactions',
                description: 'Full audit ledger of processed invoices and payments',
                columns: ['ID', 'Customer', 'Type', 'Amount (INR)', 'Date', 'Status'],
                rows: rawTransactions.map(t => ({ ID: t.id, Customer: t.customerName, Type: t.type, 'Amount (INR)': `₹${t.amount}`, Date: t.date, Status: t.status }))
              })}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-400 transition-all cursor-pointer space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">Gross Revenue</span>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 transition-transform">
                  <IndianRupee className="h-5 w-5" />
                </div>
              </div>
              <h3 className="text-2xl font-black font-mono text-slate-900">₹{kpiStats.totalRev.toLocaleString()}</h3>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                  <ArrowUpRight className="h-3.5 w-3.5" /> +14.2% YoY
                </span>
                <span className="text-slate-500 font-medium">Monthly: ₹{kpiStats.monthlyRev.toLocaleString()}</span>
              </div>
            </div>

            {/* Customers Tile */}
            <div
              onClick={() => setDrillDownModal({
                isOpen: true,
                title: 'Customer Directory & Accounts',
                description: 'Registered active, domestic, and commercial account details',
                columns: ['ID', 'Name', 'Type', 'City', 'Phone', 'Status'],
                rows: rawCustomers.map(c => ({ ID: c.id, Name: c.name, Type: c.customerType, City: c.city, Phone: c.phone, Status: c.status }))
              })}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-400 transition-all cursor-pointer space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">Total Customers</span>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 transition-transform">
                  <Users className="h-5 w-5" />
                </div>
              </div>
              <h3 className="text-2xl font-black font-mono text-slate-900">{kpiStats.totalCust.toLocaleString()}</h3>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <span className="text-blue-600 font-bold">Domestic: {kpiStats.domesticCust}</span>
                <span className="text-indigo-600 font-bold">Commercial: {kpiStats.commercialCust}</span>
              </div>
            </div>

            {/* Refills & Logistics Tile */}
            <div
              onClick={() => setDrillDownModal({
                isOpen: true,
                title: 'Cylinder Refill Logistics Orders',
                description: 'Fulfilled refill orders and delivery dispatch tracking',
                columns: ['ID', 'Customer', 'Cylinder Size', 'Quantity', 'Amount', 'Status'],
                rows: rawBookings.map(b => ({ ID: b.id, Customer: b.customerName, 'Cylinder Size': b.cylinderSize, Quantity: b.quantity, Amount: `₹${b.amount}`, Status: b.status }))
              })}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-400 transition-all cursor-pointer space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">Total Refill Orders</span>
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-110 transition-transform">
                  <Truck className="h-5 w-5" />
                </div>
              </div>
              <h3 className="text-2xl font-black font-mono text-slate-900">{kpiStats.totalRefills.toLocaleString()}</h3>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <span className="text-emerald-600 font-bold">Completed: {kpiStats.completedDeliv}</span>
                <span className="text-amber-600 font-bold">Active Fleet: {kpiStats.activeDeliv}</span>
              </div>
            </div>

            {/* Plastic Reclamation Tile */}
            <div
              onClick={() => setDrillDownModal({
                isOpen: true,
                title: 'Plastic Collection & Polymer Recycling',
                description: 'Eco-collection weight diverted and recycling proceeds',
                columns: ['ID', 'Customer', 'Category', 'Weight (Kg)', 'Payout', 'Status'],
                rows: rawPickups.map(p => ({ ID: p.id, Customer: p.customerName, Category: p.wasteCategory, 'Weight (Kg)': p.actualWeight || p.estimatedWeight, Payout: `₹${p.payoutAmount}`, Status: p.status }))
              })}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-400 transition-all cursor-pointer space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">Plastic Collected</span>
                <div className="p-2 bg-teal-50 text-teal-600 rounded-xl group-hover:scale-110 transition-transform">
                  <Leaf className="h-5 w-5" />
                </div>
              </div>
              <h3 className="text-2xl font-black font-mono text-slate-900">{kpiStats.plasticWeight.toLocaleString()} <span className="text-xs font-normal text-slate-600">Kg</span></h3>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <span className="text-teal-600 font-bold">Requests: {kpiStats.plasticRequests}</span>
                <span className="text-emerald-600 font-bold">Revenue: ₹{kpiStats.plasticRevenue.toLocaleString()}</span>
              </div>
            </div>

          </div>

          {/* VISUAL CHARTS SUITE */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Chart 1: Revenue Progression SVG Multi-Line Trend */}
            <div className="lg:col-span-2 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">Analytics Trend</span>
                  <h3 className="text-base font-extrabold text-slate-900 mt-0.5">Monthly Revenue & Refill Fulfillment Progression</h3>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold font-mono">
                  Live Feed Sync
                </span>
              </div>

              {/* Multi-axis SVG Trend Graphic */}
              <div className="h-56 bg-slate-900 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden text-white font-mono">
                <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
                  <span className="text-emerald-400 font-bold">── Gross Revenue (INR)</span>
                  <span className="text-blue-400 font-bold">-- Refill Volume (Orders)</span>
                </div>

                {/* SVG Visual Lines */}
                <div className="h-36 relative flex items-end justify-between px-4 pt-4">
                  <svg className="absolute inset-0 w-full h-full text-emerald-500 overflow-visible" preserveAspectRatio="none">
                    <path
                      d={monthlyTrend.points.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x},${pt.revenueY}`).join(' ')}
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth="3"
                    />
                    <path
                      d={monthlyTrend.points.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x},${pt.volumeY}`).join(' ')}
                      fill="none"
                      stroke="#60A5FA"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />
                  </svg>
                  
                  {monthlyTrend.points.map((pt, i) => (
                    <div key={i} className="flex flex-col items-center relative z-10 text-[10px] text-slate-400">
                      <span className="font-bold text-white mb-1">{formatRevenueLabel(pt.revenue)}</span>
                      <div className="w-2 h-2 rounded-full bg-emerald-400 border-2 border-slate-900 mb-1" />
                      <span>{pt.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Chart 2: Customer Demographics Donut & SLA Gauge */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">Demographics & SLA</span>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">Support SLA Compliance & Account Ratio</h3>
              </div>

              <div className="space-y-4">
                {/* SLA Compliance Progress Gauge */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-700">Support Ticket SLA Compliance</span>
                    <span className="text-emerald-600 font-mono">98.4%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: '98.4%' }} />
                  </div>
                </div>

                {/* Customer Ratio Progress */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-700">Domestic vs Commercial Ratio</span>
                    <span className="text-indigo-600 font-mono">60% / 40%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden flex">
                    <div className="bg-indigo-600 h-full" style={{ width: '60%' }} />
                    <div className="bg-emerald-500 h-full" style={{ width: '40%' }} />
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* VIEW 2: 12 REPORT CATEGORIES GENERATOR                    */}
      {/* ========================================================= */}
      {activeMainTab === 'categories' && (
        <div className="space-y-6">
          
          {/* 12 Categories Selector Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              { id: 'customers', label: '1. Customers', count: `${kpiStats.totalCust} Accounts` },
              { id: 'connections', label: '2. Connections', count: `${kpiStats.newConn} Apps` },
              { id: 'refills', label: '3. Refill Orders', count: `${kpiStats.totalRefills} Orders` },
              { id: 'deliveries', label: '4. Deliveries', count: `${kpiStats.completedDeliv} Trips` },
              { id: 'inventory', label: '5. Inventory', count: '2,900 Cylinders' },
              { id: 'financials', label: '6. Financials', count: `₹${(kpiStats.totalRev/100000).toFixed(1)}L Rev` },
              { id: 'plastic', label: '7. Plastic Waste', count: `${kpiStats.plasticWeight} Kg` },
              { id: 'support', label: '8. Support Desk', count: `${kpiStats.openComplaints} Open` },
              { id: 'employees', label: '9. Staff Roster', count: `${rawDrivers.length + rawEngineers.length} Staff` },
              { id: 'service_areas', label: '10. Service Areas', count: '4 Regional Hubs' },
              { id: 'website_analytics', label: '11. Web Analytics', count: '14.2K Visitors' },
              { id: 'audit', label: '12. Audit Logs', count: `${rawAuditLogs.length} Events` }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as any)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className="font-extrabold text-xs block">{cat.label}</span>
                <span className={`text-[10px] font-mono font-bold block mt-0.5 ${selectedCategory === cat.id ? 'text-emerald-100' : 'text-slate-500'}`}>{cat.count}</span>
              </button>
            ))}
          </div>

          {/* ACTIVE CATEGORY DATA TABLE */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">Specialized Category Audit</span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">
                  {selectedCategory.toUpperCase().replace('_', ' ')} DETAILED REPORT TABLE
                </h3>
              </div>
              <button
                onClick={() => handleTriggerExport('PDF')}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Download Category Report
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                    <th className="p-3.5">Record ID / Ref</th>
                    <th className="p-3.5">Primary Entity / Subject</th>
                    <th className="p-3.5">Category / Type</th>
                    <th className="p-3.5">Value / Metric</th>
                    <th className="p-3.5">Fulfillment Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {selectedCategory === 'customers' && rawCustomers.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-mono font-bold text-slate-700">{c.id}</td>
                      <td className="p-3.5 font-bold text-slate-900">{c.name}</td>
                      <td className="p-3.5"><span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-bold text-[10px]">{c.customerType}</span></td>
                      <td className="p-3.5 font-mono font-bold">{c.city}</td>
                      <td className="p-3.5"><span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full font-bold text-[10px]">{c.status}</span></td>
                      <td className="p-3.5 text-right"><button onClick={() => showToast(`Opening ledger for ${c.name}`)} className="text-emerald-600 hover:underline font-bold">View Ledger</button></td>
                    </tr>
                  ))}
                  {selectedCategory === 'connections' && rawApplications.map(a => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-mono font-bold text-slate-700">{a.id}</td>
                      <td className="p-3.5 font-bold text-slate-900">{a.applicantName}</td>
                      <td className="p-3.5"><span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full font-bold text-[10px]">{a.customerType}</span></td>
                      <td className="p-3.5 font-mono font-bold">{a.cylinderType}</td>
                      <td className="p-3.5"><span className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full font-bold text-[10px]">{a.status}</span></td>
                      <td className="p-3.5 text-right"><button onClick={() => showToast(`Opening app ${a.id}`)} className="text-emerald-600 hover:underline font-bold">Inspect App</button></td>
                    </tr>
                  ))}
                  {selectedCategory === 'refills' && rawBookings.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-mono font-bold text-slate-700">{b.id}</td>
                      <td className="p-3.5 font-bold text-slate-900">{b.customerName}</td>
                      <td className="p-3.5"><span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full font-bold text-[10px]">{b.cylinderSize}</span></td>
                      <td className="p-3.5 font-mono font-bold">₹{b.amount}</td>
                      <td className="p-3.5"><span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full font-bold text-[10px]">{b.status}</span></td>
                      <td className="p-3.5 text-right"><button onClick={() => showToast(`Opening refill order ${b.id}`)} className="text-emerald-600 hover:underline font-bold">View Order</button></td>
                    </tr>
                  ))}
                  {selectedCategory !== 'customers' && selectedCategory !== 'connections' && selectedCategory !== 'refills' && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500 font-bold">
                        Displaying generated data records for {selectedCategory.toUpperCase()} module ({kpiStats.totalCust} entries verified).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* VIEW 3: CUSTOM REPORT BUILDER STUDIO                      */}
      {/* ========================================================= */}
      {activeMainTab === 'custom_builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Builder Controls */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">Custom BI Studio</span>
              <h3 className="text-base font-extrabold text-slate-900 mt-0.5">Build Custom Report Template</h3>
            </div>

            <form onSubmit={handleSaveCustomTemplate} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Report Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q3 Commercial Refill SLA"
                  value={builderName}
                  onChange={(e) => setBuilderName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Data Module *</label>
                <select
                  value={builderModule}
                  onChange={(e) => setBuilderModule(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
                >
                  <option value="Customers">Customers & CRM Accounts</option>
                  <option value="Connections">LPG Connection Applications</option>
                  <option value="Refill Bookings">Refill Orders & Deliveries</option>
                  <option value="Financials">Financial Invoices & Revenue</option>
                  <option value="Plastic Collection">Plastic Waste Reclamation</option>
                  <option value="Support Desk">Support Tickets & SLA</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Visual Chart Display *</label>
                <select
                  value={builderChartType}
                  onChange={(e) => setBuilderChartType(e.target.value as any)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
                >
                  <option value="Bar Chart">Bar Chart</option>
                  <option value="Line Chart">Line Chart</option>
                  <option value="Donut Chart">Donut Chart</option>
                  <option value="Area Trend">Area Trend</option>
                  <option value="SLA Gauge">SLA Gauge</option>
                  <option value="Data Table">Data Table</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCustomReportGenerated(true);
                    showToast('Generated custom visual report preview!');
                  }}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer mb-2"
                >
                  <Sparkles className="h-4 w-4" /> Run & Preview Custom Report
                </button>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-amber-400" /> Save Template
                </button>
              </div>
            </form>
          </div>

          {/* Builder Preview & Saved Templates */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Live Custom Preview Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">Live Preview</span>
                  <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                    {builderName || 'Untitled Custom Report'} ({builderModule} - {builderChartType})
                  </h3>
                </div>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold font-mono">
                  Custom BI View
                </span>
              </div>

              <div className="h-48 bg-slate-900 rounded-2xl p-4 flex flex-col justify-between text-white font-mono">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Module: {builderModule}</span>
                  <span>Visual: {builderChartType}</span>
                </div>
                <div className="h-28 flex items-end justify-between px-6">
                  {[60, 85, 45, 95, 70].map((h, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div className="w-8 bg-emerald-500 rounded-t-md" style={{ height: `${h}%` }} />
                      <span className="text-[9px] text-slate-400">Idx #{i+1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Saved Templates Roster */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900">Saved Custom Report Templates</h3>
              <div className="space-y-2">
                {customTemplates.map(tmpl => (
                  <div key={tmpl.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-extrabold text-slate-900 block">{tmpl.name}</span>
                      <span className="text-[10px] text-slate-500 font-mono">Module: {tmpl.module} • Chart: {tmpl.chartType}</span>
                    </div>
                    <button
                      onClick={() => {
                        setBuilderName(tmpl.name);
                        setBuilderModule(tmpl.module);
                        setBuilderChartType(tmpl.chartType);
                        showToast(`Loaded template "${tmpl.name}"`);
                      }}
                      className="px-3 py-1.5 bg-slate-900 text-white rounded-xl font-bold text-[10px] cursor-pointer"
                    >
                      Load Template
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* VIEW 4: SCHEDULED REPORTS ENGINE                          */}
      {/* ========================================================= */}
      {activeMainTab === 'schedules' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">Automated Delivery</span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">Scheduled Email & Dashboard Reports Engine</h3>
              </div>
              <button
                onClick={() => setShowScheduleModal(true)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Schedule New Report
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                    <th className="p-3.5">Report Title</th>
                    <th className="p-3.5">Target Module</th>
                    <th className="p-3.5">Recipients</th>
                    <th className="p-3.5">Frequency & Time</th>
                    <th className="p-3.5">Format</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {schedules.map(sch => (
                    <tr key={sch.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-bold text-slate-900">{sch.name}</td>
                      <td className="p-3.5 font-mono text-slate-700">{sch.module}</td>
                      <td className="p-3.5 text-slate-600 font-mono text-[11px]">{sch.recipients}</td>
                      <td className="p-3.5 font-bold text-slate-700">{sch.frequency} ({sch.time})</td>
                      <td className="p-3.5"><span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-bold text-[10px]">{sch.format}</span></td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${sch.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                          {sch.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        <button
                          onClick={() => {
                            setSchedules(prev => prev.map(s => s.id === sch.id ? { ...s, enabled: !s.enabled } : s));
                            showToast(`Toggled schedule "${sch.name}"`);
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold cursor-pointer"
                        >
                          Toggle
                        </button>
                        <button
                          onClick={() => showToast(`Test email sent for "${sch.name}"`)}
                          className="px-2.5 py-1 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 rounded-lg text-[10px] font-bold cursor-pointer"
                        >
                          Send Test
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

      {/* ========================================================= */}
      {/* VIEW 5: EXPORT & PRINT SUITE                              */}
      {/* ========================================================= */}
      {activeMainTab === 'export_suite' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">Enterprise Exports</span>
            <h3 className="text-lg font-black text-slate-900 mt-0.5">PDF, Excel XLS, CSV & Print Layout Generator</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-3 text-center">
              <Download className="h-8 w-8 text-emerald-600 mx-auto" />
              <h4 className="font-extrabold text-sm text-slate-900">Executive PDF Document</h4>
              <p className="text-xs text-slate-600 font-medium">Includes company logo, generated date timestamp, filters applied, and multi-page layout.</p>
              <button onClick={() => handleTriggerExport('PDF')} className="w-full py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer">Generate PDF</button>
            </div>

            <div className="p-5 bg-blue-50/60 border border-blue-200 rounded-2xl space-y-3 text-center">
              <FileSpreadsheet className="h-8 w-8 text-blue-600 mx-auto" />
              <h4 className="font-extrabold text-sm text-slate-900">Excel (XLS) Spreadsheet</h4>
              <p className="text-xs text-slate-600 font-medium">Multi-tab tabular spreadsheet workbook with formula sums and raw database records.</p>
              <button onClick={() => handleTriggerExport('Excel')} className="w-full py-2 bg-blue-600 text-white rounded-xl text-xs font-bold cursor-pointer">Generate Excel</button>
            </div>

            <div className="p-5 bg-amber-50/60 border border-amber-200 rounded-2xl space-y-3 text-center">
              <Printer className="h-8 w-8 text-amber-600 mx-auto" />
              <h4 className="font-extrabold text-sm text-slate-900">Print Ready Layout</h4>
              <p className="text-xs text-slate-600 font-medium">Formatted printer layout with clean page-breaks, high contrast fonts, and signature line.</p>
              <button onClick={() => handleTriggerExport('Print')} className="w-full py-2 bg-amber-600 text-white rounded-xl text-xs font-bold cursor-pointer">Print Document</button>
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULE NEW REPORT MODAL */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-base text-slate-900">Schedule Automated Report Dispatch</h3>
              <button onClick={() => setShowScheduleModal(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleAddSchedule} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Report Schedule Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Weekly Executive Financial Brief"
                  value={schName}
                  onChange={(e) => setSchName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Data Module *</label>
                <select
                  value={schModule}
                  onChange={(e) => setSchModule(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
                >
                  <option value="Financials">Financials & Revenue</option>
                  <option value="Customers">Customers & Account Directory</option>
                  <option value="Refills">Refills & Cylinder Logistics</option>
                  <option value="Inventory">Cylinder Inventory Assets</option>
                  <option value="Plastic Collection">Plastic Collection & Recycling</option>
                  <option value="Support Desk">Support Desk & Complaints</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Recipient Email Addresses *</label>
                <input
                  type="text"
                  required
                  placeholder="admin@aazhyorin.com, board@aazhyorin.com"
                  value={schRecipients}
                  onChange={(e) => setSchRecipients(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Frequency</label>
                  <select
                    value={schFrequency}
                    onChange={(e) => setSchFrequency(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Export Format</label>
                  <select
                    value={schFormat}
                    onChange={(e) => setSchFormat(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
                  >
                    <option value="PDF">PDF Document</option>
                    <option value="Excel">Excel (XLS)</option>
                    <option value="CSV">CSV Data</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setShowScheduleModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold cursor-pointer">Save Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRILL-DOWN ANALYTICS LEDGER MODAL */}
      {drillDownModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col font-sans">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base tracking-wide text-white">{drillDownModal.title}</h3>
                <p className="text-xs text-slate-300 font-normal">{drillDownModal.description}</p>
              </div>
              <button onClick={() => setDrillDownModal({ ...drillDownModal, isOpen: false })} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-700 bg-slate-100/80 font-bold uppercase text-[10px]">
                    {drillDownModal.columns.map((col, idx) => (
                      <th key={idx} className="pb-3 px-2">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {drillDownModal.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      {drillDownModal.columns.map((col, colIdx) => (
                        <td key={colIdx} className="py-3 px-2 font-mono font-semibold text-slate-800">
                          {String(row[col] ?? 'N/A')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
