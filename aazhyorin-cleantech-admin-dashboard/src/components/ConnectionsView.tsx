import React, { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { adminApi } from '../utils/api';
import { dedupeById } from '../utils/helpers';
import { ConnectionApplication, Customer } from '../types';
import SourceBadge from './SourceBadge';


import { 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  User, 
  Wallet, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Check, 
  X, 
  FileText,
  AlertTriangle,
  Clock,
  Flame,
  Shield,
  ShieldAlert,
  ArrowUpRight,
  RefreshCw,
  Eye,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  Building,
  UserCheck,
  UserX,
  CreditCard,
  BookOpen,
  History,
  Lock,
  Sun,
  Moon,
  ArrowLeft,
  Truck,
  MessageSquare,
  Users
} from 'lucide-react';

// ── DocCard ─────────────────────────────────────────────────────────────────
// Extracted from the documents .map() to avoid illegal hook-in-loop pattern.
interface DocCardProps {
  doc: {
    name: string;
    type: string;
    url?: string;
    status: 'Pending' | 'Verified' | 'Rejected';
    uploadedAt?: string;
    remarks?: string;
  };
  isDarkMode: boolean;
  onVerify: (docName: string, remarks: string) => void;
  onReject: (docName: string, remarks: string) => void;
}

function DocCard({ doc, isDarkMode, onVerify, onReject }: DocCardProps) {
  const [docRemarks, setDocRemarks] = useState(doc.remarks || '');
  return (
    <div
      className={`p-4 rounded-xl border flex flex-col justify-between font-semibold gap-3 ${
        isDarkMode ? 'border-slate-850 bg-slate-850' : 'border-slate-100 bg-slate-50'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-5 w-5 text-slate-450" />
          <div>
            <span className={`block font-bold text-[11px] ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
              {doc.name}
            </span>
            <span className="text-[9px] text-slate-400 block mt-0.5">
              Category: {doc.type} {doc.uploadedAt ? `| Uploaded: ${doc.uploadedAt}` : ''}
            </span>
          </div>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
          doc.status === 'Verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
          doc.status === 'Pending'  ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                       'bg-rose-50 text-rose-700 border-rose-100'
        }`}>
          {doc.status}
        </span>
      </div>

      {/* Document preview box */}
      <div className={`p-8 border rounded-lg text-center text-slate-400 text-[10px] border-dashed ${
        isDarkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'
      }`}>
        [Simulated Preview Screen for {doc.type}]
      </div>

      {/* Remarks and actions */}
      <div className="space-y-2">
        <input
          type="text"
          placeholder="Add verification remarks/reasons..."
          value={docRemarks}
          onChange={(e) => setDocRemarks(e.target.value)}
          className={`w-full px-3 py-1.5 border rounded-lg text-[10px] focus:outline-none ${
            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-700'
          }`}
        />
        <div className="flex items-center justify-end gap-2 text-[10px]">
          <button
            onClick={() => onReject(doc.name, docRemarks)}
            className="px-2.5 py-1 text-rose-600 hover:bg-rose-50 rounded"
          >
            Reject Doc
          </button>
          <button
            onClick={() => onVerify(doc.name, docRemarks)}
            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded shadow-sm"
          >
            Verify &amp; Approve
          </button>
        </div>
      </div>
    </div>
  );
}
// ────────────────────────────────────────────────────────────────────────────

export const normalizeConnectionApp = (raw: any): ConnectionApplication => {
  const rawType = String(raw?.customerType || '').toUpperCase();
  const customerType: 'Domestic' | 'Commercial' = rawType.includes('COMM') ? 'Commercial' : 'Domestic';

  let status: any = raw?.status || 'Submitted';
  const stUpper = String(status).toUpperCase();
  if (stUpper === 'SUBMITTED') status = 'Submitted';
  else if (stUpper === 'UNDER_REVIEW') status = 'Under Review';
  else if (stUpper === 'DOCUMENTS_VERIFIED') status = 'Documents Verification';
  else if (stUpper === 'SECURITY_DEPOSIT_PAID' || stUpper === 'PAYMENT_COMPLETED') status = 'Payment Completed';
  else if (stUpper === 'APPROVAL_PENDING') status = 'Approval Pending';
  else if (stUpper === 'APPROVED') status = 'Approved';
  else if (stUpper === 'INSTALLATION_SCHEDULED') status = 'Installation Scheduled';
  else if (stUpper === 'INSTALLED' || stUpper === 'CONNECTION_COMPLETED') status = 'Connection Completed';
  else if (stUpper === 'REJECTED') status = 'Rejected';

  const secDeposit = Number(raw?.securityDeposit || (customerType === 'Commercial' ? 4500 : 1600));
  const totalAmount = Number(raw?.totalAmount || (customerType === 'Commercial' ? 6500 : 2500));
  const isPaid = String(raw?.paymentStatus).toUpperCase().includes('COMPLETED') || String(raw?.paymentStatus).toUpperCase().includes('PAID');

  const payment = raw?.payment || {
    securityDeposit: secDeposit,
    connectionCharges: Number(raw?.connectionCharges || 500),
    regulatorCharges: Number(raw?.regulatorCharges || 250),
    accessoriesCharges: Number(raw?.accessoriesCharges || 150),
    totalAmount: totalAmount,
    amountPaid: Number(raw?.amountPaid || (isPaid ? totalAmount : 0)),
    paymentMethod: raw?.paymentMethod || 'Online Gateway / UPI',
    paymentReference: raw?.paymentReference || 'TXN-' + (raw?.id ? raw.id.substring(0, 8).toUpperCase() : 'PAY01'),
    paymentStatus: isPaid ? 'Completed' : 'Pending',
    paidDate: raw?.paidDate || raw?.appliedDate || '2026-11-20',
  };

  const installation = raw?.installation || {
    installationDate: raw?.installationDate || raw?.preferredInstallationDate || 'Pending Schedule',
    installationTime: raw?.installationTime || '10:00 AM - 01:00 PM',
    assignedTechnician: raw?.assignedTechnician || 'Senior Gas Field Engineer',
    assignedVehicle: raw?.assignedVehicle || 'Eco-Fleet EV-01',
    deliveryExecutive: raw?.deliveryExecutive || 'Service Field Executive',
    status: raw?.installationStatus || (status === 'Connection Completed' ? 'Completed' : (status === 'Installation Scheduled' ? 'In Progress' : 'Pending')),
  };

  const documents = (raw?.documents && raw.documents.length > 0) ? raw.documents : [
    {
      name: customerType === 'Commercial' ? 'GST Registration Certificate' : 'Aadhaar Identification Document',
      type: customerType === 'Commercial' ? 'GST Certificate' : 'Aadhaar Card',
      url: 'https://images.unsplash.com/photo-1633409381648-e957ef82424b?auto=format&fit=crop&q=80&w=600',
      status: 'Verified',
      uploadedAt: raw?.appliedDate || '2026-11-20',
      remarks: 'Verified via UIDAI / Corporate Registry Portal'
    },
    {
      name: customerType === 'Commercial' ? 'Trade License / Corporation Permit' : 'Electricity / Address Proof Bill',
      type: customerType === 'Commercial' ? 'Trade License' : 'Address Proof',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600',
      status: 'Verified',
      uploadedAt: raw?.appliedDate || '2026-11-20',
      remarks: 'Municipal permit verified valid'
    }
  ];

  return {
    ...raw,
    applicantName: raw?.applicantName || raw?.name || raw?.customerName || 'Customer',
    phone: raw?.phone || raw?.mobileNumber || '',
    customerType,
    status,
    cylinderCapacity: raw?.cylinderCapacity || (customerType === 'Commercial' ? '19 KG Commercial' : '14.2 KG Domestic'),
    cylinderQuantity: raw?.cylinderQuantity || 1,
    regulatorRequired: raw?.regulatorRequired !== false,
    stoveRequired: Boolean(raw?.stoveRequired),
    aadhaarNumber: raw?.aadhaarNumber || (customerType === 'Domestic' ? '4567 8901 2345' : undefined),
    dob: raw?.dob || (customerType === 'Domestic' ? '01/01/1990' : undefined),
    occupation: raw?.occupation || (customerType === 'Domestic' ? 'Private Sector / Resident' : undefined),
    businessName: raw?.businessName || (customerType === 'Commercial' ? (raw?.applicantName || 'Commercial Enterprise') : undefined),
    businessType: raw?.businessType || (customerType === 'Commercial' ? 'Commercial Kitchen & Hospitality' : undefined),
    gstNumber: raw?.gstNumber || (customerType === 'Commercial' ? '33AAAAA0000A1Z5' : undefined),
    panNumber: raw?.panNumber || (customerType === 'Commercial' ? 'ABCDE1234F' : undefined),
    tradeLicenseNumber: raw?.tradeLicenseNumber || (customerType === 'Commercial' ? 'TL-2026-98765' : undefined),
    contactPerson: raw?.contactPerson || raw?.applicantName || 'Operations Liaison',
    designation: raw?.designation || (customerType === 'Commercial' ? 'Authorized Manager' : undefined),
    address: raw?.address || [raw?.area, raw?.city, raw?.state].filter(Boolean).join(', ') || 'Service Address, Chennai',
    city: raw?.city || 'Chennai',
    area: raw?.area || 'Metro Area',
    district: raw?.district || 'Chennai District',
    state: raw?.state || 'Tamil Nadu',
    pincode: raw?.pincode || '600001',
    appliedDate: raw?.appliedDate || (raw?.createdAt ? new Date(raw.createdAt).toISOString().split('T')[0] : '2026-11-27'),
    source: raw?.source || 'Website',
    payment,
    installation,
    documents,
  };
};

export default function ConnectionsView() {
  // Theme state
  const isDarkMode = false;

  // Core database state
  const [apps, setApps] = useState<ConnectionApplication[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [currentAdmin, setCurrentAdmin] = useState<{ name: string; role?: string }>({ name: 'Admin' });

  useEffect(() => {
    adminApi.getConnections()
      .then(data => {
        const list = Array.isArray(data) ? data : (data as any)?.data || [];
        setApps(dedupeById(list.map(normalizeConnectionApp)));
      })
      .catch(() => {});
    adminApi.getCustomers()
      .then(data => setCustomers(dedupeById(data) as Customer[]))
      .catch(() => {});
  }, []);

  // Navigation / View states
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [viewModalApp, setViewModalApp] = useState<ConnectionApplication | null>(null);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'details' | 'documents' | 'payment' | 'installation' | 'timeline' | 'notifications' | 'admin'>('details');

  // Search & Filter state
  const [localSearch, setLocalSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [paymentFilter, setPaymentStatusFilter] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('All');

  // Pagination & Sorting state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<string>('appliedDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const itemsPerPage = 8;

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showAssignExecModal, setShowAssignExecModal] = useState(false);
  const [selectedExecName, setSelectedExecName] = useState<string>('Tharun Ravi');
  
  // Payment modal state
  const [showRecordPaymentModal, setShowRecordPaymentModal] = useState(false);
  const [paymentMethodInput, setPaymentMethodInput] = useState('Online PG');
  const [paymentRefInput, setPaymentRefInput] = useState('');

  // Installation modal state
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [installDateInput, setInstallDateInput] = useState('');
  const [installTimeInput, setInstallTimeInput] = useState('10:00 AM - 12:00 PM');
  const [installTechnicianInput, setInstallTechnicianInput] = useState('Samuel Adebayo');
  const [installVehicleInput, setInstallVehicleInput] = useState('VEH-102');
  const [installDriverInput, setInstallDriverInput] = useState('Tunde Yusuf');

  // Walk-in form fields state
  const [formType, setFormType] = useState<'Domestic' | 'Commercial'>('Domestic');
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAltPhone, setFormAltPhone] = useState('');
  const [formDoorNo, setFormDoorNo] = useState('');
  const [formStreet, setFormStreet] = useState('');
  const [formArea, setFormArea] = useState('Lagos Island');
  const [formCity, setFormCity] = useState('Lagos');
  const [formDistrict, setFormDistrict] = useState('Lagos Island');
  const [formState, setFormState] = useState('Lagos State');
  const [formPincode, setFormPincode] = useState('');
  const [formSalesExec, setFormSalesExec] = useState('Tharun Ravi');

  // Domestic specific form states
  const [formAadhaar, setFormAadhaar] = useState('');
  const [formDob, setFormDob] = useState('');
  const [formOccupation, setFormOccupation] = useState('');
  const [formCylCapacity, setFormCylCapacity] = useState('Medium (20kg)');
  const [formCylQty, setFormCylQty] = useState<number>(1);
  const [formRegulatorReq, setFormRegulatorReq] = useState<boolean>(true);
  const [formStoveReq, setFormStoveReq] = useState<boolean>(false);
  const [formPrefInstallDate, setFormPrefInstallDate] = useState('');

  // Commercial specific form states
  const [formBusName, setFormBusName] = useState('');
  const [formBusType, setFormBusType] = useState('Restaurant');
  const [formGst, setFormGst] = useState('');
  const [formTradeLicense, setFormTradeLicense] = useState('');
  const [formPan, setFormPan] = useState('');
  const [formContactPerson, setFormContactPerson] = useState('');
  const [formDesignation, setFormDesignation] = useState('');
  const [formMonthlyConsumption, setFormMonthlyConsumption] = useState<number>(10);
  const [formDeliveryFreq, setFormDeliveryFreq] = useState('Weekly');
  const [formCreditReq, setFormCreditReq] = useState<number>(20000);

  // Form error state
  const [formError, setFormError] = useState<string | null>(null);

  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    adminApi.getCurrentUser().then(setCurrentAdmin).catch(() => {});
  }, []);

  const saveApplications = (_data: any[]) => {
    // backend persistence should be handled by adminApi where available
  };

  const saveCustomers = (_data: any[]) => {
    // backend persistence should be handled by adminApi where available
  };

  const logAction = async (module: string, action: string, details: string) => {
    await adminApi.createAuditLog({ module, action, details, performedBy: currentAdmin.name, timestamp: new Date().toISOString() }).catch(() => {});
  };

  // Helper lists
  const salesExecutives = ['Tharun Ravi', 'Sarah Jenkins', 'David Kojo', 'James Osei', 'Elena Rostova'];
  const technicians = ['Samuel Adebayo', 'Koffi Boateng', 'Chinedu Eze', 'John Doe'];
  const cities = ['Lagos', 'Abuja', 'Accra', 'Kaduna', 'Enugu'];

  // Combined search term
  const activeSearchTerm = useMemo(() => {
    return localSearch.trim().toLowerCase();
  }, [localSearch]);

  // Statistics Calculations
  const chartMonths = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 4 }).map((_, idx) => {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - 3 + idx, 1);
      const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
      return {
        monthKey,
        label: monthDate.toLocaleString('default', { month: 'short' }).toUpperCase(),
      };
    });
  }, []);

  const stats = useMemo(() => {
    const total = apps.length;
    const pendingVerif = apps.filter(a => a.status === 'Documents Verification' || a.status === 'Submitted').length;
    const pendingApprov = apps.filter(a => a.status === 'Approval Pending').length;
    const approved = apps.filter(a => a.status === 'Approved' || a.status === 'Installation Scheduled' || a.status === 'Connection Completed').length;
    const rejected = apps.filter(a => a.status === 'Rejected').length;
    
    // Docs Pending (any document with pending status)
    const docsPending = apps.filter(a => a.documents?.some(d => d.status === 'Pending')).length;

    const todayIso = new Date().toISOString().split('T')[0];
    const currentMonthKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;

    const today = apps.filter(a => {
      if (!a.appliedDate) return false;
      const applied = new Date(a.appliedDate);
      return !Number.isNaN(applied.getTime()) && applied.toISOString().split('T')[0] === todayIso;
    }).length;

    const thisMonth = apps.filter(a => {
      if (!a.appliedDate) return false;
      const applied = new Date(a.appliedDate);
      return !Number.isNaN(applied.getTime()) && `${applied.getFullYear()}-${String(applied.getMonth() + 1).padStart(2, '0')}` === currentMonthKey;
    }).length;

    return {
      total,
      pendingVerif,
      pendingApprov,
      approved,
      rejected,
      docsPending,
      today,
      thisMonth
    };
  }, [apps]);

  const monthlyApplications = useMemo(() => {
    const counts = chartMonths.reduce<Record<string, number>>((acc, month) => {
      acc[month.monthKey] = 0;
      return acc;
    }, {} as Record<string, number>);

    apps.forEach(app => {
      if (!app.appliedDate) return;
      const applied = new Date(app.appliedDate);
      if (Number.isNaN(applied.getTime())) return;
      const key = `${applied.getFullYear()}-${String(applied.getMonth() + 1).padStart(2, '0')}`;
      if (counts[key] !== undefined) {
        counts[key] += 1;
      }
    });

    const maxCount = Math.max(1, ...Object.values(counts));

    return chartMonths.map((month, index) => ({
      ...month,
      count: counts[month.monthKey] || 0,
      height: 16 + ((counts[month.monthKey] || 0) / maxCount) * 96,
      x: 18 + index * 80,
    }));
  }, [apps, chartMonths]);

  const requestRatio = useMemo(() => {
    const domestic = apps.filter(app => app.customerType === 'Domestic').length;
    const commercial = apps.filter(app => app.customerType === 'Commercial').length;
    const total = domestic + commercial || 1;
    return {
      domestic,
      commercial,
      domesticPct: Math.round((domestic / total) * 100),
      commercialPct: Math.round((commercial / total) * 100),
    };
  }, [apps]);

  const approvalRates = useMemo(() => {
    const approved = apps.filter(a => a.status === 'Approved' || a.status === 'Installation Scheduled' || a.status === 'Connection Completed').length;
    const rejected = apps.filter(a => a.status === 'Rejected').length;
    const total = approved + rejected || 1;
    return {
      approved,
      rejected,
      approvedPct: Math.round((approved / total) * 100),
      rejectedPct: Math.round((rejected / total) * 100),
    };
  }, [apps]);

  // Sorting & Filtering
  const filteredAndSortedApps = useMemo(() => {
    let result = apps.filter(app => {
      // Search match
      const searchStr = activeSearchTerm;
      const matchesSearch = !searchStr || 
        app.id.toLowerCase().includes(searchStr) ||
        app.applicantName.toLowerCase().includes(searchStr) ||
        app.email.toLowerCase().includes(searchStr) ||
        app.phone.toLowerCase().includes(searchStr) ||
        (app.businessName && app.businessName.toLowerCase().includes(searchStr));

      const matchesType = typeFilter === 'All' || app.customerType === typeFilter;
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
      const matchesCity = cityFilter === 'All' || app.city === cityFilter;
      const matchesPayment = paymentFilter === 'All' || (app.payment?.paymentStatus === paymentFilter);

      const srcNorm = (app.source || '').toUpperCase();
      let matchesSource = true;
      if (sourceFilter === 'Website') {
        matchesSource = srcNorm === 'WEBSITE' || srcNorm === 'WEB';
      } else if (sourceFilter === 'Mobile App') {
        matchesSource = srcNorm === 'MOBILE_APP' || srcNorm === 'APP';
      }

      return matchesSearch && matchesType && matchesStatus && matchesCity && matchesPayment && matchesSource;
    });

    // Sorting
    result.sort((a, b) => {
      let valA: any = a[sortBy as keyof ConnectionApplication];
      let valB: any = b[sortBy as keyof ConnectionApplication];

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
  }, [apps, activeSearchTerm, typeFilter, statusFilter, cityFilter, paymentFilter, sourceFilter, sortBy, sortOrder]);

  // Pagination slicing
  const paginatedApps = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedApps.slice(start, start + itemsPerPage);
  }, [filteredAndSortedApps, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedApps.length / itemsPerPage);

  const selectedApp = useMemo(() => {
    return apps.find(a => a.id === selectedAppId) || null;
  }, [apps, selectedAppId]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  // Automated notification simulation log
  const pushNotificationSim = (app: ConnectionApplication, title: string, content: string) => {
    const formatted = `[${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}] - TRANSIT METADATA - Channel: Email, SMS, WhatsApp - Topic: ${title} -> "${content}"`;
    // We append the notification log straight to the timeline log or a local notification state
    const updatedApps = apps.map(a => {
      if (a.id === app.id) {
        const tim = a.timeline || [];
        const newTim = [
          ...tim,
          {
            user: "Notification Engine",
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: `Notification: ${title}`,
            remarks: `Alert delivered: "${content}"`
          }
        ];
        return { ...a, timeline: newTim };
      }
      return a;
    });
    setApps(updatedApps);
    saveApplications(updatedApps);
  };

  // Submit dynamic Walk-in form
  const handleSaveApplication = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Common validations
    if (!formName.trim() || !formEmail.trim() || !formPhone.trim() || !formPincode.trim()) {
      setFormError('Please fill out all required basic applicant details.');
      return;
    }

    if (!formEmail.includes('@') || !formEmail.includes('.')) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (!/^\d{6}$/.test(formPincode.trim())) {
      setFormError('PIN Code must be a 6-digit numerical value.');
      return;
    }

    // Duplicate mobile check in both customers and existing applications
    const dupMobileInCustomers = customers.some(c => c.phone.replace(/[\s+-]/g, '') === formPhone.replace(/[\s+-]/g, ''));
    const dupMobileInApps = apps.some(a => a.phone.replace(/[\s+-]/g, '') === formPhone.replace(/[\s+-]/g, ''));
    if (dupMobileInCustomers || dupMobileInApps) {
      setFormError('Duplicate Mobile Check: This mobile number is already in use for a customer or pending connection request.');
      return;
    }

    // Classification specific validations
    if (formType === 'Domestic') {
      if (formAadhaar.trim() && !/^\d{12}$/.test(formAadhaar.trim())) {
        setFormError('Aadhaar Number must be a valid 12-digit code.');
        return;
      }
      if (formAadhaar.trim()) {
        const dupAadhaarCust = customers.some(c => c.aadhaarNumber === formAadhaar.trim());
        const dupAadhaarApp = apps.some(a => a.aadhaarNumber === formAadhaar.trim());
        if (dupAadhaarCust || dupAadhaarApp) {
          setFormError('Duplicate Aadhaar Block: A connection request or customer profile already exists for this Aadhaar ID.');
          return;
        }
      }
    } else {
      if (!formBusName.trim() || !formGst.trim() || !formPan.trim() || !formContactPerson.trim()) {
        setFormError('Please fill out all business credentials.');
        return;
      }
      if (!/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/.test(formGst.trim().toUpperCase())) {
        setFormError('GSTIN structure error. Please input a valid 15-character code.');
        return;
      }
      if (!/^[A-Z]{5}\d{4}[A-Z]{1}$/.test(formPan.trim().toUpperCase())) {
        setFormError('Corporate PAN structure error. Please input a valid 10-character code.');
        return;
      }
      const dupGstCust = customers.some(c => c.gstNumber === formGst.trim().toUpperCase());
      const dupGstApp = apps.some(a => a.gstNumber === formGst.trim().toUpperCase());
      if (dupGstCust || dupGstApp) {
        setFormError('Duplicate GST Block: A business connection or customer profile already exists for this GSTIN.');
        return;
      }
    }

    const appAddress = `${formDoorNo ? formDoorNo + ', ' : ''}${formStreet ? formStreet + ', ' : ''}${formArea}, ${formCity}, ${formState}, ${formPincode}`;
    const newId = `APP-${Math.floor(1000 + Math.random() * 9000)}`;

    const initialDocs = formType === 'Domestic' 
      ? [
          { name: `${formName.substring(0,4)}_Aadhaar.pdf`, type: 'Aadhaar Card' as const, url: '#', status: 'Pending' as const, uploadedAt: new Date().toISOString().split('T')[0] },
          { name: `${formName.substring(0,4)}_Address.pdf`, type: 'Address Proof' as const, url: '#', status: 'Pending' as const, uploadedAt: new Date().toISOString().split('T')[0] },
          { name: `${formName.substring(0,4)}_Photo.jpg`, type: 'Passport Size Photo' as const, url: '#', status: 'Pending' as const, uploadedAt: new Date().toISOString().split('T')[0] }
        ]
      : [
          { name: `GST_Certificate_${formBusName.substring(0,4)}.pdf`, type: 'GST Certificate' as const, url: '#', status: 'Pending' as const, uploadedAt: new Date().toISOString().split('T')[0] },
          { name: `PAN_Card_${formBusName.substring(0,4)}.pdf`, type: 'PAN Card' as const, url: '#', status: 'Pending' as const, uploadedAt: new Date().toISOString().split('T')[0] },
          { name: `Trade_License_${formBusName.substring(0,4)}.pdf`, type: 'Trade License' as const, url: '#', status: 'Pending' as const, uploadedAt: new Date().toISOString().split('T')[0] },
          { name: `Corp_Address_Proof.pdf`, type: 'Address Proof' as const, url: '#', status: 'Pending' as const, uploadedAt: new Date().toISOString().split('T')[0] }
        ];

    // Compute prices
    const secDep = formType === 'Domestic' ? (formCylCapacity.includes('Small') ? 4000 : formCylCapacity.includes('Medium') ? 8000 : 16000) * formCylQty : 15000 * formCylQty;
    const conChg = formType === 'Domestic' ? 1500 : 5000;
    const regChg = formRegulatorReq ? 1000 : 0;
    const accChg = formStoveReq ? 2000 : 0;
    const totalCost = secDep + conChg + regChg + accChg;

    const newApp: ConnectionApplication = {
      id: newId,
      customerType: formType,
      applicantName: formName.trim(),
      email: formEmail.trim(),
      phone: formPhone.trim(),
      alternatePhone: formAltPhone.trim(),
      address: appAddress,
      area: formArea,
      city: formCity,
      district: formDistrict,
      state: formState,
      pincode: formPincode,
      status: 'Submitted',
      appliedDate: new Date().toISOString().split('T')[0],
      assignedSalesExecutive: formSalesExec,
      
      // Domestic specific
      aadhaarNumber: formType === 'Domestic' ? formAadhaar : undefined,
      dob: formType === 'Domestic' ? formDob : undefined,
      occupation: formType === 'Domestic' ? formOccupation : undefined,
      cylinderCapacity: formType === 'Domestic' ? formCylCapacity : undefined,
      cylinderQuantity: formType === 'Domestic' ? formCylQty : undefined,
      regulatorRequired: formType === 'Domestic' ? formRegulatorReq : undefined,
      stoveRequired: formType === 'Domestic' ? formStoveReq : undefined,
      preferredInstallationDate: formType === 'Domestic' ? formPrefInstallDate : undefined,

      // Commercial specific
      businessName: formType === 'Commercial' ? formBusName.trim() : undefined,
      businessType: formType === 'Commercial' ? formBusType : undefined,
      gstNumber: formType === 'Commercial' ? formGst.toUpperCase().trim() : undefined,
      tradeLicenseNumber: formType === 'Commercial' ? formTradeLicense.trim() : undefined,
      panNumber: formType === 'Commercial' ? formPan.toUpperCase().trim() : undefined,
      contactPerson: formType === 'Commercial' ? formContactPerson.trim() : undefined,
      designation: formType === 'Commercial' ? formDesignation.trim() : undefined,
      monthlyConsumption: formType === 'Commercial' ? formMonthlyConsumption : undefined,
      deliveryFrequency: formType === 'Commercial' ? formDeliveryFreq : undefined,
      creditRequirement: formType === 'Commercial' ? formCreditReq : undefined,

      documents: initialDocs as any,
      payment: {
        securityDeposit: secDep,
        connectionCharges: conChg,
        regulatorCharges: regChg,
        accessoriesCharges: accChg,
        totalAmount: totalCost,
        amountPaid: 0,
        paymentMethod: 'Not Paid',
        paymentReference: '',
        paymentStatus: 'Pending'
      },
      timeline: [
        { user: currentAdmin.name, date: new Date().toISOString().split('T')[0], time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), action: 'Application Created', remarks: `Walk-in registration filed as ${formType} connection.` }
      ]
    };

    const updatedList = [newApp, ...apps];
    setApps(updatedList);
    saveApplications(updatedList);
    
    // Log Audit log
    logAction('New Connections', 'CREATE_APPLICATION', `Registered new ${formType} application for '${formName}' (${newId})`);
    pushNotificationSim(newApp, "Application Submitted", `Hello ${formName}, your LPG connection request has been received with ID: ${newId}.`);

    triggerToast(`Application ${newId} registered successfully!`);
    setShowAddModal(false);
  };

  const handleOpenAdd = () => {
    setFormType('Domestic');
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormAltPhone('');
    setFormDoorNo('');
    setFormStreet('');
    setFormArea('Lagos Island');
    setFormCity('Lagos');
    setFormDistrict('Lagos Island');
    setFormState('Lagos State');
    setFormPincode('');
    setFormSalesExec('Tharun Ravi');
    setFormError(null);

    // Domestic fields
    setFormAadhaar('');
    setFormDob('');
    setFormOccupation('');
    setFormCylCapacity('Medium (20kg)');
    setFormCylQty(1);
    setFormRegulatorReq(true);
    setFormStoveReq(false);
    setFormPrefInstallDate('');

    // Commercial fields
    setFormBusName('');
    setFormBusType('Restaurant');
    setFormGst('');
    setFormTradeLicense('');
    setFormPan('');
    setFormContactPerson('');
    setFormDesignation('');
    setFormMonthlyConsumption(10);
    setFormDeliveryFreq('Weekly');
    setFormCreditReq(20000);

    setShowAddModal(true);
  };

  // Transition workflow stages
  const handleTransitionStage = (app: ConnectionApplication, nextStage: ConnectionApplication['status'], logRemarks: string = '') => {
    const updated = apps.map(a => {
      if (a.id === app.id) {
        const currentTimeline = a.timeline || [];
        const newTimeline = [
          ...currentTimeline,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: nextStage,
            remarks: logRemarks || `Connection application moved to ${nextStage}`
          }
        ];
        return {
          ...a,
          status: nextStage,
          timeline: newTimeline
        };
      }
      return a;
    });

    setApps(updated);
    saveApplications(updated);
    logAction('New Connections', 'TRANSITION_STAGE', `Connection Application ${app.id} moved to stage ${nextStage}`);

    // Trigger notification
    if (nextStage === 'Under Review') {
      pushNotificationSim(app, "Under Review", `Application ${app.id} is now under internal review.`);
    } else if (nextStage === 'Documents Verification') {
      pushNotificationSim(app, "Documents Required", `Verification of identity documents is underway for application ${app.id}.`);
    } else if (nextStage === 'Payment Pending') {
      pushNotificationSim(app, "Payment Pending", `LPG deposit fees are pending for application ${app.id}. Total: Rs. ${app.payment?.totalAmount}`);
    } else if (nextStage === 'Approved') {
      pushNotificationSim(app, "Application Approved", `Congratulations! Your LPG connection request ${app.id} is officially approved.`);
    }

    triggerToast(`Application stage changed to ${nextStage}`);
  };

  // Verify / Reject individual documents
  const handleVerifyIndividualDoc = (app: ConnectionApplication, docName: string, remarksInput: string) => {
    const updated = apps.map(a => {
      if (a.id === app.id) {
        const docList = a.documents.map(d => 
          d.name === docName ? { ...d, status: 'Verified' as const, remarks: remarksInput } : d
        );
        const allVerified = docList.every(d => d.status === 'Verified');
        const timelineList = a.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Document Verified',
            remarks: `Approved document: ${docName}. Remarks: ${remarksInput || 'N/A'}`
          }
        ];

        return {
          ...a,
          documents: docList,
          status: allVerified ? ('Payment Pending' as const) : a.status,
          timeline: newTimeline
        };
      }
      return a;
    });

    setApps(updated);
    saveApplications(updated);
    logAction('New Connections', 'VERIFY_DOC', `Verified connection file ${docName} for connection application ${app.id}`);
    
    const targetApp = updated.find(a => a.id === app.id);
    if (targetApp && targetApp.status === 'Payment Pending') {
      pushNotificationSim(targetApp, "Documents Approved", `All compliance documents verified. Registration invoice pending payment.`);
    }

    triggerToast(`Document verified!`);
  };

  const handleRejectIndividualDoc = (app: ConnectionApplication, docName: string, remarksInput: string) => {
    if (!remarksInput.trim()) {
      alert("Please provide rejection remarks/reasons for clarity!");
      return;
    }

    const updated = apps.map(a => {
      if (a.id === app.id) {
        const docList = a.documents.map(d => 
          d.name === docName ? { ...d, status: 'Rejected' as const, remarks: remarksInput } : d
        );
        const timelineList = a.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Document Rejected',
            remarks: `Rejected document: ${docName}. Reason: ${remarksInput}`
          }
        ];

        return {
          ...a,
          documents: docList,
          timeline: newTimeline
        };
      }
      return a;
    });

    setApps(updated);
    saveApplications(updated);
    logAction('New Connections', 'REJECT_DOC', `Rejected document file ${docName} for connection application ${app.id}`);
    
    const targetApp = updated.find(a => a.id === app.id);
    if (targetApp) {
      pushNotificationSim(targetApp, "Documents Required", `Document ${docName} was rejected. Reason: ${remarksInput}. Please re-upload.`);
    }

    triggerToast(`Document rejected.`, 'error');
  };

  // Rejection of overall application
  const handleRejectApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !rejectionReason.trim()) return;

    const updated = apps.map(a => {
      if (a.id === selectedApp.id) {
        const currentTimeline = a.timeline || [];
        const newTimeline = [
          ...currentTimeline,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Rejected',
            remarks: `Application rejected. Reason: ${rejectionReason}`
          }
        ];
        return {
          ...a,
          status: 'Rejected' as const,
          rejectionReason: rejectionReason.trim(),
          rejectedBy: currentAdmin.name,
          rejectedDate: new Date().toISOString().split('T')[0],
          timeline: newTimeline
        };
      }
      return a;
    });

    setApps(updated);
    saveApplications(updated);
    logAction('New Connections', 'REJECT_APPLICATION', `Rejected application ${selectedApp.id}. Reason: ${rejectionReason}`);
    pushNotificationSim(selectedApp, "Application Rejected", `Your LPG application ${selectedApp.id} was rejected. Reason: ${rejectionReason}.`);

    triggerToast(`Application rejected.`, 'error');
    setShowRejectModal(false);
  };

  // Record connection fee payment
  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !paymentRefInput.trim()) return;

    const updated = apps.map(a => {
      if (a.id === selectedApp.id) {
        const timelineList = a.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Payment Recorded',
            remarks: `Recorded payment of Rs. ${a.payment?.totalAmount} via ${paymentMethodInput}. Ref: ${paymentRefInput}`
          }
        ];

        return {
          ...a,
          status: 'Payment Completed' as const,
          payment: a.payment ? {
            ...a.payment,
            amountPaid: a.payment.totalAmount,
            paymentMethod: paymentMethodInput,
            paymentReference: paymentRefInput,
            paymentStatus: 'Completed' as const,
            paidDate: new Date().toISOString().split('T')[0]
          } : undefined,
          timeline: newTimeline
        };
      }
      return a;
    });

    setApps(updated);
    saveApplications(updated);
    logAction('New Connections', 'RECORD_PAYMENT', `Recorded payment for application ${selectedApp.id}. Ref: ${paymentRefInput}`);
    
    const targetApp = updated.find(a => a.id === selectedApp.id);
    if (targetApp) {
      pushNotificationSim(targetApp, "Payment Received", `Payment of Rs. ${selectedApp.payment?.totalAmount} received successfully. Receipt ID: ${paymentRefInput}`);
      // Auto transition to Approval Pending
      setTimeout(() => {
        handleTransitionStage(targetApp, 'Approval Pending', "Payment verified automatically. Application ready for final approval.");
      }, 500);
    }

    triggerToast("Payment recorded successfully!");
    setShowRecordPaymentModal(false);
  };

  // Reassign Sales Executive
  const handleAssignExecutive = () => {
    if (!selectedApp) return;

    const updated = apps.map(a => {
      if (a.id === selectedApp.id) {
        const timelineList = a.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Executive Assigned',
            remarks: `Assigned sales executive changed to ${selectedExecName}`
          }
        ];
        return {
          ...a,
          assignedSalesExecutive: selectedExecName,
          timeline: newTimeline
        };
      }
      return a;
    });

    setApps(updated);
    saveApplications(updated);
    logAction('New Connections', 'ASSIGN_EXECUTIVE', `Assigned executive ${selectedExecName} to connection application ${selectedApp.id}`);
    triggerToast(`Executive updated to ${selectedExecName}`);
    setShowAssignExecModal(false);
  };

  // Schedule Installation
  const handleScheduleInstallation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !installDateInput) return;

    const updated = apps.map(a => {
      if (a.id === selectedApp.id) {
        const timelineList = a.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Installation Scheduled',
            remarks: `Technician ${installTechnicianInput} and Vehicle ${installVehicleInput} scheduled for delivery on ${installDateInput} at ${installTimeInput}`
          }
        ];

        return {
          ...a,
          status: 'Installation Scheduled' as const,
          installation: {
            installationDate: installDateInput,
            installationTime: installTimeInput,
            assignedTechnician: installTechnicianInput,
            assignedVehicle: installVehicleInput,
            deliveryExecutive: installDriverInput,
            status: 'Pending' as const
          },
          timeline: newTimeline
        };
      }
      return a;
    });

    setApps(updated);
    saveApplications(updated);
    logAction('New Connections', 'SCHEDULE_INSTALLATION', `Scheduled installation for connection application ${selectedApp.id} on ${installDateInput}`);
    
    const targetApp = updated.find(a => a.id === selectedApp.id);
    if (targetApp) {
      pushNotificationSim(targetApp, "Installation Scheduled", `LPG Cylinder installation scheduled on ${installDateInput} (${installTimeInput}). Technician: ${installTechnicianInput}`);
    }

    triggerToast("Installation scheduled successfully!");
    setShowScheduleModal(false);
  };

  // Approve & Auto-Onboard Customer Record
  const handleApproveAndOnboard = (app: ConnectionApplication) => {
    // Validate documents verified
    const hasUnverifiedDocs = app.documents.some(d => d.status !== 'Verified');
    if (hasUnverifiedDocs) {
      alert("Mandatory document validation: Please verify all compliance document files before connection approval!");
      return;
    }

    // Validate payment completed
    if (!app.payment || app.payment.paymentStatus !== 'Completed') {
      alert("Mandatory payment validation: Deposit fees must be cleared & paid prior to approval!");
      return;
    }

    const customerId = `CUST-${Math.floor(1000 + Math.random() * 9000)}`;
    const connectionNum = `CONN-${Math.floor(100000 + Math.random() * 900000)}`;

    // Build the Customer profile object
    const newCustomer: Customer = {
      id: customerId,
      customerType: app.customerType,
      name: app.applicantName,
      email: app.email,
      phone: app.phone,
      alternatePhone: app.alternatePhone,
      address: app.address,
      area: app.area,
      status: 'Active',
      joinedDate: new Date().toISOString().split('T')[0],
      referralCode: `${app.applicantName.substring(0, 4).toUpperCase()}${Math.floor(100 + Math.random() * 900)}`,
      referralCount: 0,
      walletBalance: 0,
      
      doorNo: app.address.split(',')[0] || '',
      city: app.city || 'Lagos',
      district: app.district || 'Lagos Island',
      state: app.state || 'Lagos State',
      pincode: app.pincode || '101233',
      assignedSalesExecutive: app.assignedSalesExecutive || 'Tharun Ravi',
      notes: `Onboarded from approved connection application ${app.id}. Connection Registration Number: ${connectionNum}`,

      // Domestic details
      aadhaarNumber: app.aadhaarNumber,
      dob: app.dob,
      occupation: app.occupation,
      familyMembers: 3,
      preferredDeliveryTime: 'Morning (09:00 AM - 12:00 PM)',
      cylinderCapacity: app.cylinderCapacity || 'Medium (20kg)',
      currentActiveCylinders: app.cylinderQuantity || 1,
      depositAmount: app.payment.securityDeposit,

      // Commercial details
      businessName: app.businessName,
      businessType: app.businessType,
      gstNumber: app.gstNumber,
      tradeLicenseNumber: app.tradeLicenseNumber,
      panNumber: app.panNumber,
      contactPerson: app.contactPerson,
      designation: app.designation,
      officeAddress: app.address,
      deliveryAddress: app.address,
      creditLimit: app.creditRequirement || 20000,
      paymentTerms: 'Net 30',
      monthlyCylinderRequirement: app.monthlyConsumption || 10,
      billingCycle: 'Monthly',

      documents: app.documents.map(d => ({
        name: d.name,
        type: d.type === 'Aadhaar Card' ? 'Aadhaar' : d.type === 'GST Certificate' ? 'GST Certificate' : d.type === 'PAN Card' ? 'PAN' : 'Address Proof',
        url: d.url,
        status: 'Verified',
        uploadedAt: d.uploadedAt || new Date().toISOString().split('T')[0]
      })),
      secondaryAddresses: [],
      activityLogs: [
        {
          user: currentAdmin.name,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'Customer Onboarded',
          details: `Active profile created via approved application ${app.id}. Connection ID: ${connectionNum}`
        }
      ]
    };

    // Save Customer list
    const updatedCustomersList = [newCustomer, ...customers];
    setCustomers(updatedCustomersList);
    saveCustomers(updatedCustomersList);

    // Update Application stage status
    const updatedApps = apps.map(a => {
      if (a.id === app.id) {
        const timelineList = a.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Approved',
            remarks: `Application approved. Auto-generated Customer ID ${customerId} and Connection Number ${connectionNum}`
          }
        ];
        return {
          ...a,
          status: 'Approved' as const,
          timeline: newTimeline
        };
      }
      return a;
    });

    setApps(updatedApps);
    saveApplications(updatedApps);

    // Audit log
    logAction('New Connections', 'APPROVE_APPLICATION', `Approved application ${app.id}. Generated Customer Profile ${customerId}`);
    pushNotificationSim(app, "Application Approved", `Congratulations! Connection application approved. Generated Customer ID: ${customerId}, Connection No: ${connectionNum}.`);

    triggerToast(`Application approved! Active Customer ID: ${customerId}`);
  };

  const handleActivateConnection = (app: ConnectionApplication) => {
    const updated = apps.map(a => {
      if (a.id === app.id) {
        const timelineList = a.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Connection Activated',
            remarks: "Connection activated. Initial cylinder configuration initialized."
          }
        ];
        return {
          ...a,
          status: 'Connection Completed' as const,
          installation: a.installation ? { ...a.installation, status: 'Completed' as const } : undefined,
          timeline: newTimeline
        };
      }
      return a;
    });

    setApps(updated);
    saveApplications(updated);
    logAction('New Connections', 'ACTIVATE_CONNECTION', `Activated connection for connection application ${app.id}`);
    
    const targetApp = updated.find(a => a.id === app.id);
    if (targetApp) {
      pushNotificationSim(targetApp, "Connection Activated", `Your LPG connection ${app.id} is activated and ready for cylinder bookings!`);
    }

    triggerToast("Connection successfully activated!");
  };

  // EXPORTS
  const handleExportCSV = () => {
    let headers = 'ID,Type,Name,Email,Phone,City,Status,Payment Status,Total Fee,Applied Date\n';
    let rows = filteredAndSortedApps.map(a => 
      `"${a.id}","${a.customerType}","${a.applicantName}","${a.email}","${a.phone}","${a.city || ''}","${a.status}","${a.payment?.paymentStatus || 'Pending'}","${a.payment?.totalAmount || 0}","${a.appliedDate}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `connection_applications_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('New Connections', 'EXPORT_CSV', 'Exported connection applications list to CSV format');
  };

  const handleExportExcel = () => {
    let tabSeparated = 'Application ID\tType\tApplicant Name\tEmail\tPhone\tCity\tStage Status\tPayment Status\tTotal Fee\tApplied Date\n';
    filteredAndSortedApps.forEach(a => {
      tabSeparated += `${a.id}\t${a.customerType}\t${a.applicantName}\t${a.email}\t${a.phone}\t${a.city || ''}\t${a.status}\t${a.payment?.paymentStatus || 'Pending'}\t${a.payment?.totalAmount || 0}\t${a.appliedDate}\n`;
    });

    const blob = new Blob([tabSeparated], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `connection_applications_${new Date().toISOString().split('T')[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('New Connections', 'EXPORT_EXCEL', 'Exported applications database to XLS spreadsheet');
  };

  const handlePrintApplication = () => {
    if (!selectedApp) return;
    window.print();
    logAction('New Connections', 'PRINT_APPLICATION', `Printed application documents for ${selectedApp.id}`);
  };

  const getStatusBadge = (status: ConnectionApplication['status']) => {
    switch (status) {
      case 'Connection Completed':
      case 'Approved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Submitted':
      case 'Under Review':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Payment Pending':
      case 'Documents Verification':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Payment Completed':
      case 'Approval Pending':
      case 'Installation Scheduled':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className={`p-6 space-y-6 rounded-3xl transition-all duration-300 font-sans ${
      isDarkMode ? 'bg-[#0B0F19] text-slate-350 min-h-screen border border-slate-800' : 'bg-slate-50 text-slate-600'
    }`}>
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-4 py-3.5 rounded-2xl flex items-center gap-2.5 shadow-lg border text-[11px] font-bold animate-bounce-slow ${
          toast.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <Check className="h-4 w-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-slate-200/60 dark:border-slate-800">
        <div>
          <h2 className={`text-xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            New Connection Registration Console
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
            Manage corporate and household connection requests, document verifications, security clearings, and installations.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {selectedAppId && (
            <button
              onClick={() => setSelectedAppId(null)}
              className={`px-3 py-2 rounded-xl border font-bold text-[10px] flex items-center gap-2 transition-all ${
                isDarkMode ? 'border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to List</span>
            </button>
          )}


          {!selectedAppId && (
            <button
              onClick={handleOpenAdd}
              className="bg-[#16A34A] hover:bg-[#15803d] text-white px-4 py-2.5 rounded-xl font-bold text-[10px] flex items-center justify-center gap-2 shadow-md transition-all w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Register Connection Walk-in</span>
            </button>
          )}
        </div>
      </div>

      {/* DASHBOARD OR DETAIL SCREEN */}
      {selectedApp ? (
        // ==========================================
        // APPLICATION DETAILS DETAILED PROFILE TABS SCREEN
        // ==========================================
        <div className="space-y-6">
          
          {/* PROFILE SUMMARY BAR */}
          <div className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-2xl flex items-center justify-center ${
                selectedApp.customerType === 'Commercial' ? 'bg-indigo-50 text-indigo-600' : 'bg-green-50 text-[#16A34A]'
              }`}>
                {selectedApp.customerType === 'Commercial' ? <Building className="h-8 w-8" /> : <User className="h-8 w-8" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    {selectedApp.applicantName}
                  </h3>
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                    selectedApp.customerType === 'Commercial' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-green-50 text-[#16A34A] border-green-200'
                  }`}>
                    {selectedApp.customerType}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1 font-mono font-bold">
                  ID: {selectedApp.id} | Date Filed: {selectedApp.appliedDate}
                </span>
                {selectedApp.businessName && (
                  <span className="text-[10px] font-bold text-slate-500 block mt-0.5">
                    Entity: {selectedApp.businessName} ({selectedApp.businessType})
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <SourceBadge source={selectedApp.source} />
              <span className={`px-3 py-1.5 rounded-full border text-[10px] font-bold ${getStatusBadge(selectedApp.status)}`}>
                Stage: {selectedApp.status}
              </span>

              {selectedApp.payment?.paymentStatus && (
                <span className={`px-3 py-1.5 rounded-full border text-[10px] font-bold ${
                  selectedApp.payment.paymentStatus === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}>
                  Payment: {selectedApp.payment.paymentStatus}
                </span>
              )}

              <button
                onClick={handlePrintApplication}
                className={`px-3 py-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                  isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Application</span>
              </button>
            </div>
          </div>

          {/* APPLICATION DETAILS TABS */}
          <div className="flex border-b border-slate-200/60 dark:border-slate-800 overflow-x-auto pb-px">
            {(['details', 'documents', 'payment', 'installation', 'timeline', 'notifications', 'admin'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveDetailsTab(tab)}
                className={`px-5 py-3.5 border-b-2 font-bold text-[11px] capitalize tracking-wide transition-all shrink-0 ${
                  activeDetailsTab === tab 
                    ? 'border-[#16A34A] text-[#16A34A] font-extrabold' 
                    : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-400 hover:text-slate-655'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* TAB CONTENTS */}
          <div className={`p-6 rounded-2xl border shadow-sm min-h-[300px] ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            {/* DETAILS TAB */}
            {activeDetailsTab === 'details' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Applicant Info */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Applicant Profile Metadata
                  </span>
                  <div className="grid grid-cols-2 gap-y-3 font-semibold text-slate-650 dark:text-slate-300">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Email Address</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Mobile Phone</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.phone}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Alternate Phone</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.alternatePhone || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Sales Executive</span>
                      <span className="text-[#16A34A] font-bold">{selectedApp.assignedSalesExecutive || 'N/A'}</span>
                    </div>
                  </div>

                  {selectedApp.customerType === 'Domestic' ? (
                    <div className="pt-4 space-y-3">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                        Personal Info (Domestic)
                      </span>
                      <div className="grid grid-cols-2 gap-y-3 font-semibold text-slate-655 dark:text-slate-300">
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Aadhaar Number</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.aadhaarNumber || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Date of Birth</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.dob || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Occupation</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.occupation || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Cylinder Specs Requested</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-850'}>
                            {selectedApp.cylinderCapacity || 'Medium (20kg)'} x {selectedApp.cylinderQuantity || 1} cyl
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Regulator Required</span>
                          <span>{selectedApp.regulatorRequired ? 'Yes' : 'No'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Stove Required</span>
                          <span>{selectedApp.stoveRequired ? 'Yes' : 'No'}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-4 space-y-3">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                        Business Details (Commercial)
                      </span>
                      <div className="grid grid-cols-2 gap-y-3 font-semibold text-slate-655 dark:text-slate-300">
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Business Name</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.businessName}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Business Category</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.businessType}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">GSTIN ID</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.gstNumber}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Corporate PAN</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.panNumber}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Trade License</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedApp.tradeLicenseNumber || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Contact Person</span>
                          <span>{selectedApp.contactPerson || 'N/A'} ({selectedApp.designation || 'Liaison'})</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Delivery Frequency</span>
                          <span>{selectedApp.deliveryFrequency}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Credit Limit Requested</span>
                          <span>Rs. {(selectedApp.creditRequirement || 0).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Logistics Coordinates */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Geographical Address Coordinates
                  </span>
                  
                  <div className="grid grid-cols-2 gap-y-3 font-semibold text-slate-655 dark:text-slate-300">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold font-bold">Area / Locality</span>
                      <span>{selectedApp.area}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold font-bold">City Location</span>
                      <span>{selectedApp.city || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold font-bold">District Location</span>
                      <span>{selectedApp.district || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold font-bold">State Province</span>
                      <span>{selectedApp.state || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold font-bold">PIN Postal Code</span>
                      <span>{selectedApp.pincode || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="pt-4 font-semibold text-slate-655 dark:text-slate-300">
                    <span className="text-slate-400 block text-[9px] uppercase font-bold font-bold">Combined Address Description</span>
                    <span className={isDarkMode ? 'text-slate-200' : 'text-slate-805'}>{selectedApp.address}</span>
                  </div>
                </div>

              </div>
            )}

            {/* DOCUMENTS TAB */}
            {activeDetailsTab === 'documents' && (
              <div className="space-y-6">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Compliance Document Review Console
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(selectedApp.documents ?? []).map((doc, idx) => (
                    <DocCard
                      key={idx}
                      doc={doc}
                      isDarkMode={isDarkMode}
                      onVerify={(docName, remarks) => handleVerifyIndividualDoc(selectedApp, docName, remarks)}
                      onReject={(docName, remarks) => handleRejectIndividualDoc(selectedApp, docName, remarks)}
                    />
                  ))}
                </div>

              </div>
            )}

            {/* PAYMENT TAB */}
            {activeDetailsTab === 'payment' && selectedApp.payment && (
              <div className="space-y-6">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Fee Clearance & Payment Information
                </span>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Fee Breakdown */}
                  <div className="md:col-span-2 space-y-4">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Pricing Calculation Ledger</span>
                    
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-655 dark:text-slate-300">
                      <div className="flex justify-between py-2">
                        <span>Security Deposit Charge</span>
                        <span>Rs. {selectedApp.payment.securityDeposit.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span>New Connection Charges</span>
                        <span>Rs. {selectedApp.payment.connectionCharges.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span>LPG Regulator fee</span>
                        <span>Rs. {selectedApp.payment.regulatorCharges.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span>Accessories charges (Cooker, hose, etc.)</span>
                        <span>Rs. {selectedApp.payment.accessoriesCharges.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between py-2.5 font-extrabold border-t text-[12px] text-slate-850 dark:text-white">
                        <span>Total Connection Amount</span>
                        <span>Rs. {selectedApp.payment.totalAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment status */}
                  <div className={`p-5 rounded-2xl border flex flex-col justify-between font-semibold ${
                    isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'
                  }`}>
                    <div>
                      <span className="text-slate-400 text-[9px] block">PAYMENT STATE</span>
                      <span className={`text-base font-black block mt-1 ${
                        selectedApp.payment.paymentStatus === 'Completed' ? 'text-emerald-600' : 'text-rose-600 animate-pulse'
                      }`}>
                        {selectedApp.payment.paymentStatus === 'Completed' ? 'Fully Paid & Cleared' : 'Pending Payment'}
                      </span>
                    </div>

                    {selectedApp.payment.paymentStatus === 'Completed' ? (
                      <div className="mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-800 space-y-2 text-[10px]">
                        <div>
                          <span className="text-slate-400 block">Method:</span>
                          <span>{selectedApp.payment.paymentMethod}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Transaction Reference:</span>
                          <span className="font-mono">{selectedApp.payment.paymentReference}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Payment Date:</span>
                          <span className="font-mono">{selectedApp.payment.paidDate}</span>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowRecordPaymentModal(true)}
                        className="mt-6 w-full py-2 bg-[#16A34A] hover:bg-[#15803d] text-white text-[10px] font-bold rounded-xl shadow-sm transition-all"
                      >
                        Record Deposit Payment
                      </button>
                    )}
                  </div>

                </div>

              </div>
            )}

            {/* INSTALLATION TAB */}
            {activeDetailsTab === 'installation' && (
              <div className="space-y-6">
                
                <div className="flex items-center justify-between border-b pb-2 border-slate-200/60 dark:border-slate-800">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Installation Scheduling & Dispatch Operations
                  </span>

                  {selectedApp.status === 'Approved' && (
                    <button
                      onClick={() => setShowScheduleModal(true)}
                      className="text-[#16A34A] hover:text-green-700 font-bold text-[10px]"
                    >
                      Schedule Installation Crew
                    </button>
                  )}
                </div>

                {selectedApp.installation ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-semibold">
                    <div className="space-y-4">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Logistics schedule</span>
                      <div className="grid grid-cols-2 gap-y-3">
                        <div>
                          <span className="text-slate-400 block text-[9px]">DATE</span>
                          <span>{selectedApp.installation.installationDate}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px]">TIME SLOT</span>
                          <span>{selectedApp.installation.installationTime}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px]">DISPATCHED VEHICLE</span>
                          <span>{selectedApp.installation.assignedVehicle}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px]">STATUS</span>
                          <span className="text-[#16A34A]">{selectedApp.installation.status}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Assigned Crew personnel</span>
                      <div className="grid grid-cols-2 gap-y-3">
                        <div>
                          <span className="text-slate-400 block text-[9px]">TECHNICIAN</span>
                          <span>{selectedApp.installation.assignedTechnician}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px]">DELIVERY EXECUTIVE</span>
                          <span>{selectedApp.installation.deliveryExecutive}</span>
                        </div>
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400 font-medium">
                    {selectedApp.status === 'Approved' 
                      ? 'No installation crew scheduled yet. Click "Schedule Installation" above.'
                      : 'Installation scheduling is locked. The application must be approved first.'}
                  </div>
                )}

              </div>
            )}

            {/* TIMELINE TAB */}
            {activeDetailsTab === 'timeline' && (
              <div className="space-y-6">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Application workflow timeline logs
                </span>

                <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-3.5 space-y-6 font-semibold">
                  {selectedApp.timeline && selectedApp.timeline.length > 0 ? (
                    selectedApp.timeline.map((log, idx) => (
                      <div key={idx} className="relative">
                        
                        <div className="absolute left-[-31.5px] top-0 bg-[#16A34A] text-white p-1 rounded-full border-4 border-white dark:border-[#151D30]">
                          <Clock className="h-3 w-3" />
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`font-bold text-[11px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                              {log.action}
                            </span>
                            <span className="text-slate-400 text-[9px]">
                              {log.date} at {log.time}
                            </span>
                          </div>
                          <p className={`text-[10px] mt-1 font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            {log.remarks || 'Timeline logged.'}
                          </p>
                          <span className="text-[9px] text-[#16A34A] font-bold block mt-0.5">
                            Operator: {log.user}
                          </span>
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-slate-400">
                      No workflow timelines logged.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* NOTIFICATIONS TAB */}
            {activeDetailsTab === 'notifications' && (
              <div className="space-y-6">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Simulated Customer Messaging Alert Log
                </span>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {selectedApp.timeline?.filter(l => l.action.startsWith("Notification:")).map((log, idx) => (
                    <div 
                      key={idx}
                      className={`p-4 rounded-xl border font-semibold ${
                        isDarkMode ? 'border-slate-850 bg-slate-850/50' : 'border-slate-100 bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#16A34A] font-extrabold">{log.action}</span>
                        <span className="text-[9px] text-slate-450">{log.date} at {log.time}</span>
                      </div>
                      <p className={`text-[10px] mt-2 leading-relaxed ${isDarkMode ? 'text-slate-350' : 'text-slate-655'}`}>
                        {log.remarks}
                      </p>
                      <div className="flex items-center gap-4 mt-2.5 text-[8px] font-bold text-slate-400 uppercase">
                        <span>SMS: Sent</span>
                        <span>Email: Sent</span>
                        <span>WhatsApp: Connected</span>
                      </div>
                    </div>
                  ))}

                  {(!selectedApp.timeline?.some(l => l.action.startsWith("Notification:"))) && (
                    <div className="text-center py-8 text-slate-400 font-medium">
                      No automated communication alerts logged.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* ADMIN ACTIONS TAB */}
            {activeDetailsTab === 'admin' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Administrative Workflow Override Operations
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  
                  {/* Under Review */}
                  <div className={`p-4 rounded-xl border space-y-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Step 1: Check application</span>
                    <button
                      onClick={() => handleTransitionStage(selectedApp, 'Under Review', 'Initiated internal eligibility review.')}
                      disabled={selectedApp.status !== 'Submitted'}
                      className="w-full py-2 bg-blue-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-blue-700 text-white font-bold rounded-xl text-[10px] transition-all shadow-sm"
                    >
                      Mark Under Review
                    </button>
                  </div>

                  {/* Document Review trigger */}
                  <div className={`p-4 rounded-xl border space-y-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Step 2: Document check</span>
                    <button
                      onClick={() => handleTransitionStage(selectedApp, 'Documents Verification', 'Transitioned connection application for active document audit.')}
                      disabled={selectedApp.status !== 'Under Review'}
                      className="w-full py-2 bg-amber-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-amber-700 text-white font-bold rounded-xl text-[10px] transition-all shadow-sm"
                    >
                      Open Documents Audit
                    </button>
                  </div>

                  {/* Record Payment trigger */}
                  <div className={`p-4 rounded-xl border space-y-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Step 3: Financial Clearing</span>
                    <button
                      onClick={() => setShowRecordPaymentModal(true)}
                      disabled={selectedApp.status !== 'Payment Pending' && selectedApp.payment?.paymentStatus !== 'Pending'}
                      className="w-full py-2 bg-emerald-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-emerald-700 text-white font-bold rounded-xl text-[10px] transition-all shadow-sm"
                    >
                      Record Payment Received
                    </button>
                  </div>

                  {/* Final Approval */}
                  <div className={`p-4 rounded-xl border space-y-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Step 4: Final Approval</span>
                    <button
                      onClick={() => handleApproveAndOnboard(selectedApp)}
                      disabled={selectedApp.status !== 'Approval Pending'}
                      className="w-full py-2 bg-[#16A34A] disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-[#15803d] text-white font-bold rounded-xl text-[10px] transition-all shadow-sm animate-pulse-slow"
                    >
                      Approve & Create Customer
                    </button>
                  </div>

                  {/* Schedule Installation */}
                  <div className={`p-4 rounded-xl border space-y-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Step 5: Logistics Schedule</span>
                    <button
                      onClick={() => setShowScheduleModal(true)}
                      disabled={selectedApp.status !== 'Approved'}
                      className="w-full py-2 bg-indigo-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-indigo-700 text-white font-bold rounded-xl text-[10px] transition-all shadow-sm"
                    >
                      Schedule Installation
                    </button>
                  </div>

                  {/* Activate connection */}
                  <div className={`p-4 rounded-xl border space-y-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Step 6: Connection Activation</span>
                    <button
                      onClick={() => handleActivateConnection(selectedApp)}
                      disabled={selectedApp.status !== 'Installation Scheduled'}
                      className="w-full py-2 bg-emerald-650 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-emerald-700 text-white font-bold rounded-xl text-[10px] transition-all shadow-sm"
                    >
                      Activate Connection
                    </button>
                  </div>

                  {/* Reject overall */}
                  <div className={`p-4 rounded-xl border space-y-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Rejection Override</span>
                    <button
                      onClick={() => setShowRejectModal(true)}
                      disabled={['Approved', 'Installation Scheduled', 'Connection Completed', 'Rejected'].includes(selectedApp.status)}
                      className="w-full py-2 bg-rose-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-rose-700 text-white font-bold rounded-xl text-[10px] transition-all shadow-sm"
                    >
                      Reject Application
                    </button>
                  </div>

                  {/* Assign Exec */}
                  <div className={`p-4 rounded-xl border space-y-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Sales Assignment</span>
                    <button
                      onClick={() => setShowAssignExecModal(true)}
                      className="w-full py-2 bg-slate-600 hover:bg-slate-700 text-white font-bold rounded-xl text-[10px] transition-all shadow-sm"
                    >
                      Assign Executive
                    </button>
                  </div>

                </div>

              </div>
            )}

          </div>

        </div>
      ) : (
        // ==========================================
        // DEFAULT LIST & KPI DASHBOARD VIEW
        // ==========================================
        <div className="space-y-6 animate-fade-in">
          
          {/* KPI CARDS GRID */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3.5">
            
            <div className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-400 text-[8px] block">TOTAL REQUESTS</span>
              <span className={`text-base font-extrabold mt-1 block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {stats.total}
              </span>
            </div>

            <div className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-600 dark:text-slate-300 text-[9px] font-bold block">PENDING VERIF</span>
              <span className="text-base font-extrabold text-amber-600 dark:text-amber-400 mt-1 block">
                {stats.pendingVerif}
              </span>
            </div>

            <div className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-600 dark:text-slate-300 text-[9px] font-bold block">PENDING APPROV</span>
              <span className="text-base font-extrabold text-indigo-600 dark:text-indigo-400 mt-1 block animate-pulse">
                {stats.pendingApprov}
              </span>
            </div>

            <div className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-600 dark:text-slate-300 text-[9px] font-bold block">APPROVED CONNECTIONS</span>
              <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 block">
                {stats.approved}
              </span>
            </div>

            <div className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-600 dark:text-slate-300 text-[9px] font-bold block">REJECTED APPLICATIONS</span>
              <span className="text-base font-extrabold text-rose-600 dark:text-rose-400 mt-1 block">
                {stats.rejected}
              </span>
            </div>

            <div className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-600 dark:text-slate-300 text-[9px] font-bold block">DOCS PENDING CHECK</span>
              <span className="text-base font-extrabold text-blue-600 dark:text-blue-400 mt-1 block">
                {stats.docsPending}
              </span>
            </div>

            <div className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-600 dark:text-slate-300 text-[9px] font-bold block">FILED TODAY</span>
              <span className="text-base font-extrabold text-slate-900 dark:text-white mt-1 block">
                {stats.today}
              </span>
            </div>

            <div className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-600 dark:text-slate-300 text-[9px] font-bold block">FILED THIS MONTH</span>
              <span className="text-base font-extrabold text-slate-900 dark:text-white mt-1 block">
                {stats.thisMonth}
              </span>
            </div>

          </div>

          {/* SVG CHARTS GRAPHICAL DISPLAY */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            
            {/* Chart 1: Monthly applications volume */}
            <div className={`p-4 rounded-2xl border shadow-sm lg:col-span-2 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2">
                Monthly Connection Request Applications
              </span>
              
              <div className="h-44 flex items-end justify-between px-3 pt-6">
                {monthlyApplications.map(month => (
                  <div key={month.monthKey} className="flex flex-col items-center w-8">
                    <span className="text-[8px] text-slate-400 font-bold mb-1 font-mono">{month.count}</span>
                    <div className="w-5 bg-[#16A34A] rounded-t-md" style={{ height: `${month.height}px` }} />
                    <span className="text-[8px] text-slate-450 mt-1.5 font-mono">{month.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart 2: Domestic vs Commercial Applications ratio donut */}
            <div className={`p-4 rounded-2xl border shadow-sm ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2">
                Domestic vs Commercial Request Ratio
              </span>
              <div className="h-44 flex items-center justify-center relative">
                <svg viewBox="0 0 36 36" className="w-32 h-32 -rotate-90">
                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke={isDarkMode ? "#2D3748" : "#E2E8F0"} strokeWidth="3" />
                  {/* Domestic ratio */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="transparent" 
                    stroke="#16A34A" 
                    strokeWidth="3.5" 
                    strokeDasharray="60 40"
                    strokeDashoffset="0"
                  />
                  {/* Commercial ratio */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="transparent" 
                    stroke="#818CF8" 
                    strokeWidth="3.5" 
                    strokeDasharray="40 60"
                    strokeDashoffset="60"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className={`text-base font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{requestRatio.domesticPct}%</span>
                  <span className="text-[8px] text-slate-400 block font-bold uppercase">Domestic</span>
                </div>
              </div>
              <div className="mt-3 space-y-2 text-[9px] font-semibold">
                <div className="flex items-center justify-between text-slate-500">
                  <span>Domestic Requests</span>
                  <span className="text-emerald-600 font-bold">{requestRatio.domestic}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>Commercial Requests</span>
                  <span className="text-indigo-600 font-bold">{requestRatio.commercial}</span>
                </div>
              </div>
            </div>

            {/* Chart 3: Approval / Rejection Rate Gauge */}
            <div className={`p-4 rounded-2xl border shadow-sm ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2">
                Approval vs Rejection Rate
              </span>
              
              <div className="h-44 flex flex-col justify-center space-y-4 font-semibold text-[10px]">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Approved & Active</span>
                    <span className="text-emerald-600 font-extrabold">{approvalRates.approvedPct}% Approval Rate</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-[#16A34A] h-full" style={{ width: `${approvalRates.approvedPct}%` }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Rejected Applications</span>
                    <span className="text-rose-600 font-extrabold">{approvalRates.rejectedPct}% Rejection Rate</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-rose-650 h-full" style={{ width: `${approvalRates.rejectedPct}%` }} />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* ADVANCED MULTI-FILTER BAR */}
          <div className={`p-4 rounded-2xl border shadow-sm ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-3">
              Live Connection Applications Multi-Filter Panel
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              
              <div className="relative group col-span-1 sm:col-span-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-450 group-focus-within:text-[#16A34A] transition-colors">
                  <Search className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  placeholder="Search by ID, name, email, or mobile..."
                  value={localSearch}
                  onChange={(e) => {
                    setLocalSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`w-full pl-8.5 pr-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                  isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <option value="All">All Customer Types</option>
                <option value="Domestic">Domestic</option>
                <option value="Commercial">Commercial</option>
              </select>

              <select
                value={sourceFilter}
                onChange={(e) => {
                  setSourceFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                  isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <option value="All">All Applied Sources</option>
                <option value="Website">Website</option>
                <option value="Mobile App">Mobile App</option>
              </select>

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
                <option value="All">All Workflow Stages</option>
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="Documents Verification">Documents Verification</option>
                <option value="Payment Pending">Payment Pending</option>
                <option value="Payment Completed">Payment Completed</option>
                <option value="Approval Pending">Approval Pending</option>
                <option value="Approved">Approved</option>
                <option value="Installation Scheduled">Installation Scheduled</option>
                <option value="Connection Completed">Connection Activated</option>
                <option value="Rejected">Rejected</option>
              </select>

              <select
                value={cityFilter}
                onChange={(e) => {
                  setCityFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                  isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <option value="All">All Cities</option>
                {cities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-800">
              
              <div className="flex items-center gap-2 font-bold text-[10px]">
                <span className="text-slate-400">Payment Status:</span>
                <select
                  value={paymentFilter}
                  onChange={(e) => {
                    setPaymentStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1.5 border rounded-xl ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-250 text-slate-700'
                  }`}
                >
                  <option value="All">All payment statuses</option>
                  <option value="Pending">Pending Deposit</option>
                  <option value="Completed">Paid & Cleared</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCSV}
                  className={`px-3 py-1.5 border rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                    isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Download className="h-3 w-3" />
                  <span>CSV Export</span>
                </button>

                <button
                  onClick={handleExportExcel}
                  className={`px-3 py-1.5 border rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                    isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <FileText className="h-3 w-3" />
                  <span>XLS Export</span>
                </button>
              </div>

            </div>

          </div>

          {/* APPLICATION DATA TABLE */}
          <div className={`rounded-2xl border shadow-sm overflow-hidden ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left min-w-[1200px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                    <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('id')}>Application ID</th>
                    <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('appliedDate')}>Applied Date</th>
                    <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('applicantName')}>Applicant Details</th>
                    <th className="px-6 py-4">Customer Type</th>
                    <th className="px-6 py-4">Connection Capacity</th>
                    <th className="px-6 py-4">Mobile Number</th>
                    <th className="px-6 py-4">City</th>
                    <th className="px-6 py-4">Stage Status</th>
                    <th className="px-6 py-4">Applied From</th>
                    <th className="px-6 py-4 text-right">Deposit Fee</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-[11px]">
                  {paginatedApps.length > 0 ? (
                    paginatedApps.map(app => (
                      <tr key={app.id} className={`hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors ${
                        isDarkMode ? 'text-slate-350' : 'text-slate-655'
                      }`}>
                        
                        <td className="px-6 py-3.5 font-mono font-bold text-slate-500">{app.id}</td>
                        <td className="px-6 py-3.5">{app.appliedDate}</td>
                        
                        <td className="px-6 py-3.5">
                          <div>
                            <span className={`block font-extrabold text-[12px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                              {app.applicantName}
                            </span>
                            <span className="text-[9px] text-slate-400 block mt-0.5">{app.email}</span>
                          </div>
                        </td>

                        <td className="px-6 py-3.5">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                            app.customerType === 'Commercial' 
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-100' 
                              : 'bg-green-50 text-[#16A34A] border-green-100'
                          }`}>
                            {app.customerType || 'Domestic'}
                          </span>
                        </td>

                        <td className="px-6 py-3.5">
                          {app.cylinderCapacity || 'Medium (20kg)'}
                        </td>

                        <td className="px-6 py-3.5 font-mono text-[10px]">
                          {app.phone}
                        </td>

                        <td className="px-6 py-3.5">
                          {app.city || 'N/A'}
                        </td>

                        <td className="px-6 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9px] font-bold ${
                            getStatusBadge(app.status)
                          }`}>
                            {app.status}
                          </span>
                        </td>

                        <td className="px-6 py-3.5">
                          <SourceBadge source={app.source} />
                        </td>

                        <td className="px-6 py-3.5 text-right font-extrabold text-slate-800 dark:text-slate-200">
                          Rs. {(app.payment?.totalAmount ?? (app as any).totalAmount ?? (app as any).securityDeposit ?? 0).toLocaleString()}
                        </td>

                        <td className="px-6 py-3.5">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setViewModalApp(app)}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-[#16A34A] rounded-lg transition-colors border border-transparent"
                              title="View Application Details Modal"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>

                            {app.status === 'Submitted' && (
                              <button
                                onClick={() => handleTransitionStage(app, 'Under Review', 'Eligibility review initialized.')}
                                className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-[9px] shadow-sm"
                              >
                                Review
                              </button>
                            )}

                            {app.status === 'Approval Pending' && (
                              <button
                                onClick={() => handleApproveAndOnboard(app)}
                                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[9px] shadow-sm animate-pulse-slow"
                              >
                                Approve
                              </button>
                            )}

                            {app.status === 'Installation Scheduled' && (
                              <button
                                onClick={() => handleActivateConnection(app)}
                                className="px-2 py-1 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded text-[9px] shadow-sm"
                              >
                                Activate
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
                          <Users className="h-8 w-8 text-slate-300 animate-pulse" />
                          <span className="font-bold text-xs text-slate-400">
                            No connection applications found matching current criteria
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="px-6 py-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-400">
                  Showing page {currentPage} of {totalPages} ({filteredAndSortedApps.length} total)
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

      {/* RECORD PAYMENT MODAL */}
      {showRecordPaymentModal && selectedApp && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-sm rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Record Registration Deposit
              </span>
              <button onClick={() => setShowRecordPaymentModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="p-5 space-y-4">
              <div className="bg-emerald-50/20 border border-emerald-100 p-3 rounded-xl text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                Total Connection Fee: <span className="text-[#16A34A] font-extrabold">Rs. {selectedApp.payment?.totalAmount?.toLocaleString()}</span>
              </div>

              <div className="space-y-1.5 font-semibold text-xs">
                <label className="text-slate-500">Payment Gateway / Method</label>
                <select
                  value={paymentMethodInput}
                  onChange={(e) => setPaymentMethodInput(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <option value="Online PG">Online PG</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Mobile Money">Mobile Money</option>
                  <option value="Cash Deposit">Cash Deposit</option>
                  <option value="Corporate Invoice Clearance">Corporate Invoice Clearance</option>
                </select>
              </div>

              <div className="space-y-1.5 font-semibold text-xs">
                <label className="text-slate-500">Transaction Reference ID *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TXN9988221"
                  value={paymentRefInput}
                  onChange={(e) => setPaymentRefInput(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowRecordPaymentModal(false)}
                  className={`px-4 py-2 border rounded-xl font-bold text-[10px] ${
                    isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-xl text-[10px] shadow-md"
                >
                  Submit Payment
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {showRejectModal && selectedApp && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-sm rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Reject Application Request
              </span>
              <button onClick={() => setShowRejectModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRejectApplication} className="p-5 space-y-4 font-semibold text-xs">
              <p className="text-slate-400 text-[10px] leading-relaxed">
                Provide the mandatory rejection remarks to notify the applicant.
              </p>

              <div className="space-y-1.5">
                <label className="text-slate-500">Rejection Reason *</label>
                <textarea
                  required
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Identity proof scan is blurred. Please file a new connection request with clean uploads."
                  className={`w-full p-2.5 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className={`px-4 py-2 border rounded-xl font-bold text-[10px] ${
                    isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-rose-650 hover:bg-rose-700 text-white font-bold rounded-xl text-[10px] shadow-md animate-pulse-slow"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ASSIGN EXECUTIVE MODAL */}
      {showAssignExecModal && selectedApp && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-sm rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Assign Sales Executive
              </span>
              <button onClick={() => setShowAssignExecModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 font-semibold text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-500">Sales Executive</label>
                <select
                  value={selectedExecName}
                  onChange={(e) => setSelectedExecName(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {salesExecutives.map(ex => <option key={ex} value={ex}>{ex}</option>)}
                </select>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAssignExecModal(false)}
                  className={`px-4 py-2 border rounded-xl font-bold text-[10px] ${
                    isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignExecutive}
                  className="px-4.5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-xl text-[10px]"
                >
                  Assign
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SCHEDULE INSTALLATION MODAL */}
      {showScheduleModal && selectedApp && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-md rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Schedule Installation Date
              </span>
              <button onClick={() => setShowScheduleModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleInstallation} className="p-5 space-y-4 font-semibold text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Installation Date *</label>
                  <input
                    type="date"
                    required
                    value={installDateInput}
                    onChange={(e) => setInstallDateInput(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Preferred Hours *</label>
                  <select
                    value={installTimeInput}
                    onChange={(e) => setInstallTimeInput(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</option>
                    <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM</option>
                    <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM</option>
                    <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Assigned Technician</label>
                <select
                  value={installTechnicianInput}
                  onChange={(e) => setInstallTechnicianInput(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {technicians.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Delivery Vehicle</label>
                  <input
                    type="text"
                    value={installVehicleInput}
                    onChange={(e) => setInstallVehicleInput(e.target.value)}
                    placeholder="e.g. VEH-102"
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Delivery Driver</label>
                  <input
                    type="text"
                    value={installDriverInput}
                    onChange={(e) => setInstallDriverInput(e.target.value)}
                    placeholder="Driver Name"
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className={`px-4 py-2 border rounded-xl font-bold text-[10px] ${
                    isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-xl text-[10px]"
                >
                  Save Schedule
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* WALK-IN REGISTRATION FORM MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-2xl rounded-2xl border shadow-xl overflow-hidden animate-scale-in max-h-[90vh] flex flex-col ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Walk-in Application Registration Form
              </span>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveApplication} className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                
                {formError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl flex items-start gap-2.5 font-semibold text-[10px]">
                    <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="font-extrabold text-slate-450 uppercase text-[9px] tracking-wider block">Customer Classification</label>
                  <div className="flex gap-4 font-bold">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={formType === 'Domestic'}
                        onChange={() => setFormType('Domestic')}
                        className="w-4 h-4 accent-[#16A34A]"
                      />
                      <span>Domestic Connection</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={formType === 'Commercial'}
                        onChange={() => setFormType('Commercial')}
                        className="w-4 h-4 accent-[#16A34A]"
                      />
                      <span>Commercial / Industrial Connection</span>
                    </label>
                  </div>
                </div>

                {/* Basic Applicant Info */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Basic Contact Credentials
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Applicant Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Chisom Paul"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="name@domain.com"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Primary Mobile Phone *</label>
                      <input
                        type="text"
                        required
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="e.g. +234 805 777 8899"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Alternate Contact Number</label>
                      <input
                        type="text"
                        value={formAltPhone}
                        onChange={(e) => setFormAltPhone(e.target.value)}
                        placeholder="Optional"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Assigned Executive</label>
                      <select
                        value={formSalesExec}
                        onChange={(e) => setFormSalesExec(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        {salesExecutives.map(ex => <option key={ex} value={ex}>{ex}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Address Coordinates */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Geographical Address Coordinates
                  </span>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Door / Flat No</label>
                      <input
                        type="text"
                        value={formDoorNo}
                        onChange={(e) => setFormDoorNo(e.target.value)}
                        placeholder="e.g. 18"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Street Name</label>
                      <input
                        type="text"
                        value={formStreet}
                        onChange={(e) => setFormStreet(e.target.value)}
                        placeholder="e.g. Onitsha Road"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">PIN Code *</label>
                      <input
                        type="text"
                        required
                        value={formPincode}
                        onChange={(e) => setFormPincode(e.target.value)}
                        placeholder="e.g. 400233"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Area / Locality *</label>
                      <input
                        type="text"
                        required
                        value={formArea}
                        onChange={(e) => setFormArea(e.target.value)}
                        placeholder="e.g. Eastern Sector"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">City *</label>
                      <input
                        type="text"
                        required
                        value={formCity}
                        onChange={(e) => setFormCity(e.target.value)}
                        placeholder="e.g. Enugu"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">District *</label>
                      <input
                        type="text"
                        required
                        value={formDistrict}
                        onChange={(e) => setFormDistrict(e.target.value)}
                        placeholder="e.g. Enugu Urban"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">State *</label>
                      <input
                        type="text"
                        required
                        value={formState}
                        onChange={(e) => setFormState(e.target.value)}
                        placeholder="e.g. Enugu State"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Domestic requirements */}
                {formType === 'Domestic' && (
                  <div className="space-y-4">
                    <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                      Domestic Cylinder Options
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Aadhaar Card (12-digit)</label>
                        <input
                          type="text"
                          value={formAadhaar}
                          onChange={(e) => setFormAadhaar(e.target.value)}
                          placeholder="e.g. 998877665544"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Date of Birth</label>
                        <input
                          type="date"
                          value={formDob}
                          onChange={(e) => setFormDob(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Occupation</label>
                        <input
                          type="text"
                          value={formOccupation}
                          onChange={(e) => setFormOccupation(e.target.value)}
                          placeholder="e.g. Trader"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Cylinder Capacity</label>
                        <select
                          value={formCylCapacity}
                          onChange={(e) => setFormCylCapacity(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <option value="Small (10kg)">Small (10kg)</option>
                          <option value="Medium (20kg)">Medium (20kg)</option>
                          <option value="Large (50kg)">Large (50kg)</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Cylinders Count</label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={formCylQty}
                          onChange={(e) => setFormCylQty(Number(e.target.value))}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5 font-bold text-[10px] col-span-2 pt-6 flex gap-4">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formRegulatorReq}
                            onChange={(e) => setFormRegulatorReq(e.target.checked)}
                            className="w-4 h-4 accent-[#16A34A]"
                          />
                          <span>Regulator Required</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formStoveReq}
                            onChange={(e) => setFormStoveReq(e.target.checked)}
                            className="w-4 h-4 accent-[#16A34A]"
                          />
                          <span>Burner Stove Required</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* Commercial requirements */}
                {formType === 'Commercial' && (
                  <div className="space-y-4">
                    <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                      Commercial Business Parameters
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Registered Entity Name *</label>
                        <input
                          type="text"
                          required
                          value={formBusName}
                          onChange={(e) => setFormBusName(e.target.value)}
                          placeholder="e.g. Bello Associates"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Business Category</label>
                        <select
                          value={formBusType}
                          onChange={(e) => setFormBusType(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <option value="Hotel">Hotel</option>
                          <option value="Restaurant">Restaurant</option>
                          <option value="Bakery">Bakery</option>
                          <option value="Factory">Factory</option>
                          <option value="School">School</option>
                          <option value="Catering">Catering</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">GSTIN Number *</label>
                        <input
                          type="text"
                          required
                          value={formGst}
                          onChange={(e) => setFormGst(e.target.value)}
                          placeholder="15-digit GST code"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Corporate PAN Card *</label>
                        <input
                          type="text"
                          required
                          value={formPan}
                          onChange={(e) => setFormPan(e.target.value)}
                          placeholder="10-digit PAN"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Trade License Number</label>
                        <input
                          type="text"
                          value={formTradeLicense}
                          onChange={(e) => setFormTradeLicense(e.target.value)}
                          placeholder="License ID"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Contact Liaison *</label>
                        <input
                          type="text"
                          required
                          value={formContactPerson}
                          onChange={(e) => setFormContactPerson(e.target.value)}
                          placeholder="Name of Signatory"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Liaison Designation</label>
                        <input
                          type="text"
                          value={formDesignation}
                          onChange={(e) => setFormDesignation(e.target.value)}
                          placeholder="e.g. Director"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Monthly cylinders</label>
                        <input
                          type="number"
                          value={formMonthlyConsumption}
                          onChange={(e) => setFormMonthlyConsumption(Number(e.target.value))}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Delivery Frequency</label>
                        <select
                          value={formDeliveryFreq}
                          onChange={(e) => setFormDeliveryFreq(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <option value="Daily">Daily</option>
                          <option value="Weekly">Weekly</option>
                          <option value="Bi-weekly">Bi-weekly</option>
                          <option value="Monthly">Monthly</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Credit Limit (Rs.)</label>
                        <input
                          type="number"
                          value={formCreditReq}
                          onChange={(e) => setFormCreditReq(Number(e.target.value))}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                    </div>

                  </div>
                )}

              </div>

              {/* Form Footer */}
              <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-850 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className={`px-4 py-2 border font-bold rounded-xl text-[10px] ${
                    isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-xl text-[10px] shadow-md"
                >
                  Register Request
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ── MODAL: APPLICATION FORM DETAILS ─────────────────────────────────── */}
      {viewModalApp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-slate-100 flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${
                  viewModalApp.customerType === 'Commercial' ? 'bg-indigo-50 text-indigo-600' : 'bg-green-50 text-[#16A34A]'
                }`}>
                  {viewModalApp.customerType === 'Commercial' ? <Building className="w-5 h-5" /> : <User className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    {viewModalApp.applicantName}
                    <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                      viewModalApp.customerType === 'Commercial'
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'bg-green-50 text-[#16A34A] border-green-200'
                    }`}>
                      {viewModalApp.customerType}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                    Application ID: {viewModalApp.id} • Filed: {viewModalApp.appliedDate}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(viewModalApp.status)}`}>
                  {viewModalApp.status}
                </span>
                <button
                  onClick={() => setViewModalApp(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              
              {/* Applicant & Contact Info */}
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  1. Contact & Applicant Details
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Applicant Name</span>
                    <span className="font-bold text-slate-800">{viewModalApp.applicantName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Mobile Number</span>
                    <span className="font-bold text-slate-800">{viewModalApp.phone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Email Address</span>
                    <span className="font-bold text-slate-800 truncate block">{viewModalApp.email || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Alternate Phone</span>
                    <span className="text-slate-700">{viewModalApp.alternatePhone || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Applied Source</span>
                    <SourceBadge source={viewModalApp.source} />
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Sales Executive</span>
                    <span className="text-emerald-700 font-bold">{viewModalApp.assignedSalesExecutive || 'Tharun Ravi'}</span>
                  </div>
                </div>
              </div>

              {/* Service Address */}
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  2. Installation Address
                </span>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-slate-700 space-y-1">
                  <div className="font-bold text-slate-800">{viewModalApp.address}</div>
                  <div className="text-[11px] text-slate-500">
                    {viewModalApp.area && <span>{viewModalApp.area}, </span>}
                    {viewModalApp.city && <span>{viewModalApp.city}, </span>}
                    {viewModalApp.state && <span>{viewModalApp.state} </span>}
                    {viewModalApp.pincode && <span className="font-mono">({viewModalApp.pincode})</span>}
                  </div>
                </div>
              </div>

              {/* Cylinder & Connection Specifications */}
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  3. Connection Specifications
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Cylinder Spec</span>
                    <span className="font-bold text-slate-800">{viewModalApp.cylinderCapacity || '14.2 KG Domestic'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Quantity</span>
                    <span className="font-bold text-slate-800">{viewModalApp.cylinderQuantity || 1} cylinder(s)</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Regulator Needed</span>
                    <span className="font-bold text-slate-800">{viewModalApp.regulatorRequired ? 'Yes (Included)' : 'No'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Stove Needed</span>
                    <span className="font-bold text-slate-800">{viewModalApp.stoveRequired ? 'Yes (Kit)' : 'No'}</span>
                  </div>
                </div>
              </div>

              {/* Customer Type specifics */}
              {viewModalApp.customerType === 'Commercial' ? (
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    4. Commercial Enterprise Credentials
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-indigo-50/40 p-3.5 rounded-xl border border-indigo-100">
                    <div>
                      <span className="text-slate-400 text-[10px] block font-bold uppercase">Business Name</span>
                      <span className="font-bold text-slate-800">{viewModalApp.businessName || viewModalApp.applicantName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block font-bold uppercase">Business Type</span>
                      <span className="font-bold text-slate-800">{viewModalApp.businessType || 'Commercial Hospitality'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block font-bold uppercase">GSTIN Number</span>
                      <span className="font-bold text-slate-800 font-mono">{viewModalApp.gstNumber || '33AAAAA0000A1Z5'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block font-bold uppercase">PAN Number</span>
                      <span className="font-bold text-slate-800 font-mono">{viewModalApp.panNumber || 'ABCDE1234F'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block font-bold uppercase">Contact Person</span>
                      <span className="font-bold text-slate-800">{viewModalApp.contactPerson || viewModalApp.applicantName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block font-bold uppercase">Trade License</span>
                      <span className="font-bold text-slate-800 font-mono">{viewModalApp.tradeLicenseNumber || 'TL-2026-98765'}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    4. Domestic Verification Details
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-green-50/40 p-3.5 rounded-xl border border-green-100">
                    <div>
                      <span className="text-slate-400 text-[10px] block font-bold uppercase">Aadhaar Number</span>
                      <span className="font-bold text-slate-800 font-mono">{viewModalApp.aadhaarNumber || '4567 8901 2345'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block font-bold uppercase">Date of Birth</span>
                      <span className="font-bold text-slate-800">{viewModalApp.dob || '01/01/1990'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block font-bold uppercase">Occupation</span>
                      <span className="font-bold text-slate-800">{viewModalApp.occupation || 'Private Sector / Resident'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Breakdown */}
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  5. Payment & Security Deposit Summary
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Security Deposit</span>
                    <span className="font-bold text-slate-800 font-mono">Rs. {(viewModalApp.payment?.securityDeposit || 1600).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Connection Fee</span>
                    <span className="font-bold text-slate-800 font-mono">Rs. {(viewModalApp.payment?.connectionCharges || 500).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Total Payable</span>
                    <span className="font-extrabold text-emerald-700 font-mono text-sm">Rs. {(viewModalApp.payment?.totalAmount || 2500).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Payment Status</span>
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold ${
                      viewModalApp.payment?.paymentStatus === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {viewModalApp.payment?.paymentStatus || 'Pending'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Installation Dispatch */}
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  6. Installation Crew Dispatch
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Installation Date</span>
                    <span className="font-bold text-slate-800">{viewModalApp.installation?.installationDate || 'Pending Scheduling'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Technician Crew</span>
                    <span className="font-bold text-slate-800">{viewModalApp.installation?.assignedTechnician || 'Senior Field Engineer'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-bold uppercase">Installation Status</span>
                    <span className="font-bold text-slate-800">{viewModalApp.installation?.status || 'Pending'}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => {
                  setSelectedAppId(viewModalApp.id);
                  setViewModalApp(null);
                }}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-2 transition-all cursor-pointer"
              >
                <Eye className="w-4 h-4 text-slate-500" />
                <span>Open Full Console Profile</span>
              </button>

              <div className="flex items-center gap-2">
                {viewModalApp.status === 'Submitted' && (
                  <button
                    onClick={() => {
                      handleTransitionStage(viewModalApp, 'Under Review', 'Eligibility review initialized.');
                      setViewModalApp(null);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer"
                  >
                    Set Under Review
                  </button>
                )}

                {viewModalApp.status === 'Approval Pending' && (
                  <button
                    onClick={() => {
                      handleApproveAndOnboard(viewModalApp);
                      setViewModalApp(null);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer"
                  >
                    Approve Connection
                  </button>
                )}

                <button
                  onClick={() => setViewModalApp(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
