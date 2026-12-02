import React, { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { adminApi } from '../utils/api';
import { dedupeById } from '../utils/helpers';

import { Customer, CylinderBooking, Transaction, CustomerActivityLog } from '../types';

import { 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  User, 
  Users,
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
  ArrowLeft
} from 'lucide-react';
import { saveCustomers } from '../data/mockData';

interface CustomersViewProps {
  searchTerm: string;
}

export default function CustomersView({ searchTerm: appSearchTerm }: CustomersViewProps) {
  // Theme state
  const isDarkMode = false;

  // Core database state
  const [customers, setCustomers] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [currentAdmin, setCurrentAdmin] = useState<any>({ name: 'Admin' });

  useEffect(() => {
    adminApi.getCurrentUser().then(setCurrentAdmin).catch(() => {});
  }, []);

  const logAction = async (module: string, action: string, details: string) => {
    await adminApi.createAuditLog({ module, action, details, performedBy: currentAdmin.name, timestamp: new Date().toISOString() }).catch(() => {});
  };

  useEffect(() => {
    adminApi.getCustomers().then(data => setCustomers(dedupeById(data))).catch(() => {});
    adminApi.getBookings().then(setBookings).catch(() => {});
    adminApi.getTransactions().then(setTransactions).catch(() => {});
  }, []);

  // Navigation / View states
  const [selectedCustId, setSelectedCustId] = useState<string | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'overview' | 'orders' | 'cylinders' | 'payments' | 'documents' | 'activity' | 'notes'>('overview');

  // Search & Filter state
  const [localSearch, setLocalSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [salesExecFilter, setSalesExecFilter] = useState<string>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [balanceFilter, setBalanceFilter] = useState<string>('All'); // 'All' | 'HasBalance' | 'OverLimit'

  // Pagination & Sorting state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const itemsPerPage = 8;

  // Modals state
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  
  // Sales Executive Assignment Modal State
  const [showAssignExecModal, setShowAssignExecModal] = useState(false);
  const [assignExecTargetCust, setAssignExecTargetCust] = useState<Customer | null>(null);
  const [selectedExecName, setSelectedExecName] = useState<string>('Tharun Ravi');

  // Form fields state
  const [formType, setFormType] = useState<'Domestic' | 'Commercial'>('Domestic');
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAltPhone, setFormAltPhone] = useState('');
  const [formStatus, setFormStatus] = useState<'Active' | 'Suspended' | 'Pending' | 'Inactive' | 'Blocked'>('Active');
  
  const [formDoorNo, setFormDoorNo] = useState('');
  const [formStreet, setFormStreet] = useState('');
  const [formArea, setFormArea] = useState('Lagos Island');
  const [formLandmark, setFormLandmark] = useState('');
  const [formCity, setFormCity] = useState('Lagos');
  const [formDistrict, setFormDistrict] = useState('Lagos Island');
  const [formState, setFormState] = useState('Lagos State');
  const [formPincode, setFormPincode] = useState('');
  const [formSalesExec, setFormSalesExec] = useState('Tharun Ravi');
  const [formNotes, setFormNotes] = useState('');

  // Domestic specific form states
  const [formAadhaar, setFormAadhaar] = useState('');
  const [formDob, setFormDob] = useState('');
  const [formOccupation, setFormOccupation] = useState('');
  const [formFamilyMembers, setFormFamilyMembers] = useState<number>(1);
  const [formDeliveryTime, setFormDeliveryTime] = useState('Morning (09:00 AM - 12:00 PM)');
  const [formCylType, setFormCylType] = useState('LPG Cylinder');
  const [formCylCapacity, setFormCylCapacity] = useState('Medium (20kg)');
  const [formDeposit, setFormDeposit] = useState<number>(0);

  // Commercial specific form states
  const [formBusName, setFormBusName] = useState('');
  const [formBusType, setFormBusType] = useState('Restaurant');
  const [formGst, setFormGst] = useState('');
  const [formPan, setFormPan] = useState('');
  const [formTradeLicense, setFormTradeLicense] = useState('');
  const [formContactPerson, setFormContactPerson] = useState('');
  const [formDesignation, setFormDesignation] = useState('');
  const [formOfficeAddr, setFormOfficeAddr] = useState('');
  const [formDeliveryAddr, setFormDeliveryAddr] = useState('');
  const [formCreditLimit, setFormCreditLimit] = useState<number>(50000);
  const [formPaymentTerms, setFormPaymentTerms] = useState('Net 30');
  const [formMonthlyRequirement, setFormMonthlyRequirement] = useState<number>(10);
  const [formBillingCycle, setFormBillingCycle] = useState<'Weekly' | 'Bi-weekly' | 'Monthly'>('Monthly');

  // Form error state
  const [formError, setFormError] = useState<string | null>(null);

  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };


  // Helper lists
  const salesExecutives = ['Tharun Ravi', 'Sarah Jenkins', 'David Kojo', 'James Osei', 'Elena Rostova'];
  const cities = ['Lagos', 'Abuja', 'Accra', 'Ibadan', 'Port Harcourt'];

  // Combined search term
  const activeSearchTerm = useMemo(() => {
    return (appSearchTerm || localSearch).trim().toLowerCase();
  }, [appSearchTerm, localSearch]);

  // Statistics Calculations
  const stats = useMemo(() => {
    const total = customers.length;
    const domestic = customers.filter(c => c.customerType === 'Domestic').length;
    const commercial = customers.filter(c => c.customerType === 'Commercial').length;
    const active = customers.filter(c => c.status === 'Active').length;
    const inactive = customers.filter(c => c.status === 'Inactive' || c.status === 'Suspended').length;

    const today = new Date();
    const todayKey = today.toISOString().split('T')[0];
    const thisMonthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

    const newToday = customers.filter(c => {
      if (!c.joinedDate) return false;
      const joined = new Date(c.joinedDate);
      if (Number.isNaN(joined.getTime())) return false;
      return joined.toISOString().split('T')[0] === todayKey;
    }).length;

    const newThisMonth = customers.filter(c => {
      if (!c.joinedDate) return false;
      const joined = new Date(c.joinedDate);
      if (Number.isNaN(joined.getTime())) return false;
      return `${joined.getFullYear()}-${String(joined.getMonth() + 1).padStart(2, '0')}` === thisMonthKey;
    }).length;
    
    // Pending Payments (Customers with negative wallet balance/outstanding balance)
    const pendingPayments = customers.filter(c => c.walletBalance < 0).length;

    // Active Orders (Customers who have bookings not delivered or cancelled)
    const activeOrderCustIds = new Set(
      bookings
        .filter(b => ['Received', 'Assigned', 'Out for Delivery'].includes(b.status))
        .map(b => b.customerId)
    );
    const withActiveOrders = customers.filter(c => activeOrderCustIds.has(c.id)).length;

    return {
      total,
      domestic,
      commercial,
      active,
      inactive,
      newToday,
      newThisMonth,
      pendingPayments,
      withActiveOrders
    };
  }, [customers, bookings]);

  const chartMonths = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 6 }).map((_, idx) => {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - 5 + idx, 1);
      const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
      return {
        monthKey,
        label: monthDate.toLocaleString('default', { month: 'short' }).toUpperCase(),
        date: monthDate
      };
    });
  }, []);

  const customerGrowthTrend = useMemo(() => {
    const monthlyCounts = chartMonths.reduce<Record<string, number>>((acc, month) => {
      acc[month.monthKey] = 0;
      return acc;
    }, {});

    customers.forEach(c => {
      if (!c.joinedDate) return;
      const date = new Date(c.joinedDate);
      if (Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyCounts[key] !== undefined) {
        monthlyCounts[key] += 1;
      }
    });

    let cumulative = 0;
    const maxValue = Math.max(1, ...chartMonths.map(month => {
      cumulative += monthlyCounts[month.monthKey] || 0;
      return cumulative;
    }));

    cumulative = 0;
    return chartMonths.map((month, idx) => {
      cumulative += monthlyCounts[month.monthKey] || 0;
      const y = 110 - (cumulative / maxValue) * 85;
      return {
        ...month,
        count: cumulative,
        x: 10 + idx * 80,
        y
      };
    });
  }, [customers, chartMonths]);

  const monthlyRegistrations = useMemo(() => {
    const monthlyCounts = chartMonths.reduce<Record<string, number>>((acc, month) => {
      acc[month.monthKey] = 0;
      return acc;
    }, {});

    customers.forEach(c => {
      if (!c.joinedDate) return;
      const date = new Date(c.joinedDate);
      if (Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyCounts[key] !== undefined) {
        monthlyCounts[key] += 1;
      }
    });

    const maxCount = Math.max(1, ...Object.values(monthlyCounts));

    return chartMonths.map(month => ({
      ...month,
      count: monthlyCounts[month.monthKey] || 0,
      height: 16 + ((monthlyCounts[month.monthKey] || 0) / maxCount) * 96
    }));
  }, [customers, chartMonths]);

  // Sorting & Filtering
  const filteredAndSortedCustomers = useMemo(() => {
    let result = customers.filter(cust => {
      // Search match
      const searchStr = activeSearchTerm;
      const matchesSearch = !searchStr || 
        cust.id.toLowerCase().includes(searchStr) ||
        cust.name.toLowerCase().includes(searchStr) ||
        cust.email.toLowerCase().includes(searchStr) ||
        cust.phone.toLowerCase().includes(searchStr) ||
        (cust.businessName && cust.businessName.toLowerCase().includes(searchStr));

      const matchesType = typeFilter === 'All' || cust.customerType === typeFilter;
      const matchesStatus = statusFilter === 'All' || cust.status === statusFilter;
      const matchesExec = salesExecFilter === 'All' || cust.assignedSalesExecutive === salesExecFilter;
      const matchesCity = cityFilter === 'All' || cust.city === cityFilter;
      
      let matchesBalance = true;
      if (balanceFilter === 'HasBalance') {
        matchesBalance = cust.walletBalance < 0; // Negative wallet means outstanding balance
      } else if (balanceFilter === 'OverLimit') {
        matchesBalance = cust.customerType === 'Commercial' && cust.creditLimit !== undefined && Math.abs(cust.walletBalance) > cust.creditLimit;
      }

      return matchesSearch && matchesType && matchesStatus && matchesExec && matchesCity && matchesBalance;
    });

    // Sorting
    result.sort((a, b) => {
      let valA: any = a[sortBy as keyof Customer];
      let valB: any = b[sortBy as keyof Customer];

      // Handle custom properties
      if (sortBy === 'outstandingBalance') {
        valA = a.walletBalance < 0 ? Math.abs(a.walletBalance) : 0;
        valB = b.walletBalance < 0 ? Math.abs(b.walletBalance) : 0;
      }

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
  }, [customers, activeSearchTerm, typeFilter, statusFilter, salesExecFilter, cityFilter, balanceFilter, sortBy, sortOrder]);

  // Pagination slicing
  const paginatedCustomers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedCustomers.slice(start, start + itemsPerPage);
  }, [filteredAndSortedCustomers, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedCustomers.length / itemsPerPage);

  const selectedCustomer = useMemo(() => {
    return customers.find(c => c.id === selectedCustId) || null;
  }, [customers, selectedCustId]);

  // Selected customer computed information (Orders, Cylinders, Payments)
  const customerSummary = useMemo(() => {
    if (!selectedCustomer) return null;
    const custBookings = bookings.filter(b => b.customerId === selectedCustomer.id);
    const custTx = transactions.filter(t => t.customerId === selectedCustomer.id);

    const totalPurchase = custTx.filter(t => t.status === 'Successful').reduce((sum, t) => sum + t.amount, 0);
    const outstanding = selectedCustomer.walletBalance < 0 ? Math.abs(selectedCustomer.walletBalance) : 0;
    const advance = selectedCustomer.walletBalance > 0 ? selectedCustomer.walletBalance : 0;
    
    const lastPaymentTx = [...custTx]
      .filter(t => t.status === 'Successful' && t.type === 'Booking Payment')
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];

    const activeCyl = selectedCustomer.currentActiveCylinders || custBookings.filter(b => b.status === 'Assigned' || b.status === 'Out for Delivery').reduce((sum, b) => sum + b.quantity, 0);
    const refilledCyl = custBookings.filter(b => b.status === 'Delivered').reduce((sum, b) => sum + b.quantity, 0);
    
    return {
      bookings: custBookings,
      transactions: custTx,
      totalPurchase,
      outstanding,
      advance,
      lastPayment: lastPaymentTx ? { amount: lastPaymentTx.amount, date: lastPaymentTx.timestamp.split(' ')[0], method: lastPaymentTx.method } : null,
      activeCyl,
      refilledCyl,
      returnedCyl: Math.floor(refilledCyl * 0.8) // Mocked calculation
    };
  }, [selectedCustomer, bookings, transactions]);

  // Dynamic status/clearance badge colors
  const getStatusBadge = (status: Customer['status']) => {
    switch (status) {
      case 'Active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Suspended':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Pending':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Inactive':
        return 'bg-slate-100 text-slate-650 border-slate-300';
      case 'Blocked':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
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

  // Add / Edit submission
  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Common validations
    if (!formName.trim() || !formEmail.trim() || !formPhone.trim() || !formPincode.trim()) {
      setFormError('Please fill out all required basic fields.');
      return;
    }

    if (!formEmail.includes('@') || !formEmail.includes('.')) {
      setFormError('Please enter a valid email address.');
      return;
    }

    // Pincode validation (6-digit numerical)
    if (!/^\d{6}$/.test(formPincode.trim())) {
      setFormError('PIN Code must be a 6-digit numerical value.');
      return;
    }

    // Duplicate mobile check
    const duplicatePhone = customers.some(c => 
      c.phone.replace(/[\s+-]/g, '') === formPhone.replace(/[\s+-]/g, '') && 
      (!editingCustomer || c.id !== editingCustomer.id)
    );
    if (duplicatePhone) {
      setFormError('Mobile number is already registered for another customer.');
      return;
    }

    // Type specific validation
    if (formType === 'Commercial') {
      if (!formBusName.trim() || !formGst.trim() || !formPan.trim() || !formContactPerson.trim()) {
        setFormError('Please complete all required business details.');
        return;
      }
      // GST validation (15-digit code)
      if (!/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/.test(formGst.trim().toUpperCase())) {
        setFormError('Please enter a valid 15-digit GSTIN number.');
        return;
      }
      // PAN validation (10-character code)
      if (!/^[A-Z]{5}\d{4}[A-Z]{1}$/.test(formPan.trim().toUpperCase())) {
        setFormError('Please enter a valid 10-character alphanumeric PAN ID.');
        return;
      }
    }

    const customerAddress = `${formDoorNo ? formDoorNo + ', ' : ''}${formStreet ? formStreet + ', ' : ''}${formArea}, ${formCity}, ${formState}, ${formPincode}`;

    if (editingCustomer) {
      // Edit operation
      const updatedList = customers.map(c => {
        if (c.id === editingCustomer.id) {
          const updatedLogs = c.activityLogs || [];
          const newLog: CustomerActivityLog = {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Updated',
            details: `Profile metadata modified by ${currentAdmin.name}`
          };

          return {
            ...c,
            name: formName.trim(),
            email: formEmail.trim(),
            phone: formPhone.trim(),
            alternatePhone: formAltPhone.trim(),
            address: customerAddress,
            doorNo: formDoorNo,
            street: formStreet,
            area: formArea,
            landmark: formLandmark,
            city: formCity,
            district: formDistrict,
            state: formState,
            pincode: formPincode,
            status: formStatus,
            notes: formNotes,
            assignedSalesExecutive: formSalesExec,
            
            // Domestic details
            aadhaarNumber: formType === 'Domestic' ? formAadhaar : undefined,
            dob: formType === 'Domestic' ? formDob : undefined,
            occupation: formType === 'Domestic' ? formOccupation : undefined,
            familyMembers: formType === 'Domestic' ? formFamilyMembers : undefined,
            preferredDeliveryTime: formType === 'Domestic' ? formDeliveryTime : undefined,
            cylinderType: formType === 'Domestic' ? formCylType : undefined,
            cylinderCapacity: formType === 'Domestic' ? formCylCapacity : undefined,
            depositAmount: formType === 'Domestic' ? Number(formDeposit) : undefined,

            // Commercial details
            businessName: formType === 'Commercial' ? formBusName.trim() : undefined,
            businessType: formType === 'Commercial' ? formBusType : undefined,
            gstNumber: formType === 'Commercial' ? formGst.toUpperCase().trim() : undefined,
            panNumber: formType === 'Commercial' ? formPan.toUpperCase().trim() : undefined,
            tradeLicenseNumber: formType === 'Commercial' ? formTradeLicense.trim() : undefined,
            contactPerson: formType === 'Commercial' ? formContactPerson.trim() : undefined,
            designation: formType === 'Commercial' ? formDesignation.trim() : undefined,
            officeAddress: formType === 'Commercial' ? formOfficeAddr.trim() : undefined,
            deliveryAddress: formType === 'Commercial' ? formDeliveryAddr.trim() : undefined,
            creditLimit: formType === 'Commercial' ? Number(formCreditLimit) : undefined,
            paymentTerms: formType === 'Commercial' ? formPaymentTerms : undefined,
            monthlyCylinderRequirement: formType === 'Commercial' ? Number(formMonthlyRequirement) : undefined,
            billingCycle: formType === 'Commercial' ? formBillingCycle : undefined,

            activityLogs: [newLog, ...updatedLogs]
          };
        }
        return c;
      });

      setCustomers(updatedList);
      saveCustomers(updatedList);
      logAction('Customer Management', 'UPDATE_CUSTOMER', `Updated customer account credentials for '${formName}' (${editingCustomer.id})`);
      triggerToast('Customer profile updated successfully!');
    } else {
      // Create operation
      const newId = `CUST-${Math.floor(1000 + Math.random() * 9000)}`;
      const newLog: CustomerActivityLog = {
        user: currentAdmin.name,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: 'Customer Created',
        details: `Account registered as ${formType} by ${currentAdmin.name}`
      };

      const newCustomer: Customer = {
        id: newId,
        customerType: formType,
        name: formName.trim(),
        email: formEmail.trim(),
        phone: formPhone.trim(),
        alternatePhone: formAltPhone.trim(),
        address: customerAddress,
        doorNo: formDoorNo,
        street: formStreet,
        area: formArea,
        landmark: formLandmark,
        city: formCity,
        district: formDistrict,
        state: formState,
        pincode: formPincode,
        status: formStatus,
        notes: formNotes,
        assignedSalesExecutive: formSalesExec,
        joinedDate: new Date().toISOString().split('T')[0],
        referralCode: `${formName.substring(0, 4).toUpperCase()}${Math.floor(100 + Math.random() * 900)}`,
        referralCount: 0,
        walletBalance: 0,
        documents: [],
        secondaryAddresses: [],
        
        // Domestic
        aadhaarNumber: formType === 'Domestic' ? formAadhaar : undefined,
        dob: formType === 'Domestic' ? formDob : undefined,
        occupation: formType === 'Domestic' ? formOccupation : undefined,
        familyMembers: formType === 'Domestic' ? formFamilyMembers : undefined,
        preferredDeliveryTime: formType === 'Domestic' ? formDeliveryTime : undefined,
        cylinderType: formType === 'Domestic' ? formCylType : undefined,
        cylinderCapacity: formType === 'Domestic' ? formCylCapacity : undefined,
        depositAmount: formType === 'Domestic' ? Number(formDeposit) : undefined,

        // Commercial
        businessName: formType === 'Commercial' ? formBusName.trim() : undefined,
        businessType: formType === 'Commercial' ? formBusType : undefined,
        gstNumber: formType === 'Commercial' ? formGst.toUpperCase().trim() : undefined,
        panNumber: formType === 'Commercial' ? formPan.toUpperCase().trim() : undefined,
        tradeLicenseNumber: formType === 'Commercial' ? formTradeLicense.trim() : undefined,
        contactPerson: formType === 'Commercial' ? formContactPerson.trim() : undefined,
        designation: formType === 'Commercial' ? formDesignation.trim() : undefined,
        officeAddress: formType === 'Commercial' ? formOfficeAddr.trim() : undefined,
        deliveryAddress: formType === 'Commercial' ? formDeliveryAddr.trim() : undefined,
        creditLimit: formType === 'Commercial' ? Number(formCreditLimit) : undefined,
        paymentTerms: formType === 'Commercial' ? formPaymentTerms : undefined,
        monthlyCylinderRequirement: formType === 'Commercial' ? Number(formMonthlyRequirement) : undefined,
        billingCycle: formType === 'Commercial' ? formBillingCycle : undefined,

        activityLogs: [newLog]
      };

      const updatedList = [newCustomer, ...customers];
      setCustomers(updatedList);
      saveCustomers(updatedList);
      logAction('Customer Management', 'CREATE_CUSTOMER', `Created new customer '${formName}' (${newId}) as ${formType}`);
      triggerToast(`Successfully registered new ${formType} customer!`);
    }

    setShowAddEditModal(false);
  };

  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setFormType('Domestic');
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormAltPhone('');
    setFormStatus('Active');
    setFormDoorNo('');
    setFormStreet('');
    setFormArea('Lagos Island');
    setFormLandmark('');
    setFormCity('Lagos');
    setFormDistrict('Lagos Island');
    setFormState('Lagos State');
    setFormPincode('');
    setFormSalesExec('Tharun Ravi');
    setFormNotes('');
    
    // Domestic fields
    setFormAadhaar('');
    setFormDob('');
    setFormOccupation('');
    setFormFamilyMembers(1);
    setFormDeliveryTime('Morning (09:00 AM - 12:00 PM)');
    setFormCylType('LPG Cylinder');
    setFormCylCapacity('Medium (20kg)');
    setFormDeposit(0);

    // Commercial fields
    setFormBusName('');
    setFormBusType('Restaurant');
    setFormGst('');
    setFormPan('');
    setFormTradeLicense('');
    setFormContactPerson('');
    setFormDesignation('');
    setFormOfficeAddr('');
    setFormDeliveryAddr('');
    setFormCreditLimit(50000);
    setFormPaymentTerms('Net 30');
    setFormMonthlyRequirement(10);
    setFormBillingCycle('Monthly');

    setFormError(null);
    setShowAddEditModal(true);
  };

  const handleOpenEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormType(customer.customerType);
    setFormName(customer.name);
    setFormEmail(customer.email);
    setFormPhone(customer.phone);
    setFormAltPhone(customer.alternatePhone || '');
    setFormStatus(customer.status);
    setFormDoorNo(customer.doorNo || '');
    setFormStreet(customer.street || '');
    setFormArea(customer.area);
    setFormLandmark(customer.landmark || '');
    setFormCity(customer.city || 'Lagos');
    setFormDistrict(customer.district || 'Lagos Island');
    setFormState(customer.state || 'Lagos State');
    setFormPincode(customer.pincode || '');
    setFormSalesExec(customer.assignedSalesExecutive || 'Tharun Ravi');
    setFormNotes(customer.notes || '');

    if (customer.customerType === 'Domestic') {
      setFormAadhaar(customer.aadhaarNumber || '');
      setFormDob(customer.dob || '');
      setFormOccupation(customer.occupation || '');
      setFormFamilyMembers(customer.familyMembers || 1);
      setFormDeliveryTime(customer.preferredDeliveryTime || 'Morning (09:00 AM - 12:00 PM)');
      setFormCylType(customer.cylinderType || 'LPG Cylinder');
      setFormCylCapacity(customer.cylinderCapacity || 'Medium (20kg)');
      setFormDeposit(customer.depositAmount || 0);
    } else {
      setFormBusName(customer.businessName || '');
      setFormBusType(customer.businessType || 'Restaurant');
      setFormGst(customer.gstNumber || '');
      setFormPan(customer.panNumber || '');
      setFormTradeLicense(customer.tradeLicenseNumber || '');
      setFormContactPerson(customer.contactPerson || '');
      setFormDesignation(customer.designation || '');
      setFormOfficeAddr(customer.officeAddress || '');
      setFormDeliveryAddr(customer.deliveryAddress || '');
      setFormCreditLimit(customer.creditLimit || 50000);
      setFormPaymentTerms(customer.paymentTerms || 'Net 30');
      setFormMonthlyRequirement(customer.monthlyCylinderRequirement || 10);
      setFormBillingCycle(customer.billingCycle || 'Monthly');
    }

    setFormError(null);
    setShowAddEditModal(true);
  };

  const handleUpdateStatus = (cust: Customer, newStatus: Customer['status']) => {
    const updated = customers.map(c => {
      if (c.id === cust.id) {
        const logs = c.activityLogs || [];
        const newLog: CustomerActivityLog = {
          user: currentAdmin.name,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'Status Changed',
          details: `Account status updated from ${c.status} to ${newStatus} by ${currentAdmin.name}`
        };
        return { ...c, status: newStatus, activityLogs: [newLog, ...logs] };
      }
      return c;
    });

    setCustomers(updated);
    saveCustomers(updated);
    logAction('Customer Management', 'UPDATE_STATUS', `Updated status of customer '${cust.name}' to ${newStatus}`);
    triggerToast(`Customer status updated to ${newStatus}`);
  };

  const handleDeleteCustomer = (cust: Customer) => {
    if (confirm(`Are you sure you want to permanently delete customer '${cust.name}' (${cust.id})?`)) {
      const filtered = customers.filter(c => c.id !== cust.id);
      setCustomers(filtered);
      saveCustomers(filtered);
      logAction('Customer Management', 'DELETE_CUSTOMER', `Permanently deleted customer '${cust.name}' (${cust.id})`);
      triggerToast('Customer account deleted.', 'error');
      if (selectedCustId === cust.id) {
        setSelectedCustId(null);
      }
    }
  };

  const handleOpenAssignExec = (cust: Customer) => {
    setAssignExecTargetCust(cust);
    setSelectedExecName(cust.assignedSalesExecutive || 'Tharun Ravi');
    setShowAssignExecModal(true);
  };

  const handleSaveExecAssignment = () => {
    if (!assignExecTargetCust) return;

    const updated = customers.map(c => {
      if (c.id === assignExecTargetCust.id) {
        const logs = c.activityLogs || [];
        const newLog: CustomerActivityLog = {
          user: currentAdmin.name,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'Executive Changed',
          details: `Assigned sales executive changed from '${c.assignedSalesExecutive || 'None'}' to '${selectedExecName}' by ${currentAdmin.name}`
        };
        return { ...c, assignedSalesExecutive: selectedExecName, activityLogs: [newLog, ...logs] };
      }
      return c;
    });

    setCustomers(updated);
    saveCustomers(updated);
    logAction('Customer Management', 'CHANGE_EXECUTIVE', `Assigned sales executive '${selectedExecName}' to customer '${assignExecTargetCust.name}'`);
    triggerToast(`Assigned executive updated to ${selectedExecName}`);
    setShowAssignExecModal(false);
  };

  // Profile Documents Management
  const handleUploadDocument = () => {
    if (!selectedCustomer) return;
    const docName = prompt("Enter document filename (e.g. gst_cert.pdf):");
    if (!docName) return;

    const docTypeOptions = selectedCustomer.customerType === 'Domestic' 
      ? ['Aadhaar', 'Address Proof']
      : ['GST Certificate', 'Trade License', 'PAN', 'Address Proof', 'Business Registration'];

    const typePrompt = prompt(`Enter document type from options:\n${docTypeOptions.join(', ')}`);
    if (!typePrompt || !docTypeOptions.includes(typePrompt)) {
      alert("Invalid document type entered!");
      return;
    }

    const updated = customers.map(c => {
      if (c.id === selectedCustomer.id) {
        const docs = c.documents || [];
        const logs = c.activityLogs || [];
        
        const newDoc = {
          name: docName,
          type: typePrompt as any,
          url: "#",
          status: 'Pending' as const,
          uploadedAt: new Date().toISOString().split('T')[0]
        };

        const newLog: CustomerActivityLog = {
          user: currentAdmin.name,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'Documents Uploaded',
          details: `Uploaded new ${typePrompt} document: '${docName}'`
        };

        return { ...c, documents: [...docs, newDoc], activityLogs: [newLog, ...logs] };
      }
      return c;
    });

    setCustomers(updated);
    saveCustomers(updated);
    logAction('Customer Management', 'UPLOAD_DOCUMENT', `Uploaded new ${typePrompt} document for '${selectedCustomer.name}'`);
    triggerToast("Document uploaded! Pending verification.");
  };

  const handleVerifyDocument = (docName: string) => {
    if (!selectedCustomer) return;

    const updated = customers.map(c => {
      if (c.id === selectedCustomer.id) {
        const logs = c.activityLogs || [];
        const newLog: CustomerActivityLog = {
          user: currentAdmin.name,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'Documents Verified',
          details: `Verified document '${docName}'`
        };

        return {
          ...c,
          documents: c.documents.map(d => d.name === docName ? { ...d, status: 'Verified' as const } : d),
          activityLogs: [newLog, ...logs]
        };
      }
      return c;
    });

    setCustomers(updated);
    saveCustomers(updated);
    logAction('Customer Management', 'VERIFY_DOCUMENT', `Verified document '${docName}' for customer '${selectedCustomer.name}'`);
    triggerToast("Document marked as verified!");
  };

  const handleRejectDocument = (docName: string) => {
    if (!selectedCustomer) return;

    const updated = customers.map(c => {
      if (c.id === selectedCustomer.id) {
        const logs = c.activityLogs || [];
        const newLog: CustomerActivityLog = {
          user: currentAdmin.name,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'Documents Rejected',
          details: `Rejected document '${docName}'`
        };

        return {
          ...c,
          documents: c.documents.map(d => d.name === docName ? { ...d, status: 'Rejected' as const } : d),
          activityLogs: [newLog, ...logs]
        };
      }
      return c;
    });

    setCustomers(updated);
    saveCustomers(updated);
    logAction('Customer Management', 'REJECT_DOCUMENT', `Rejected document '${docName}' for customer '${selectedCustomer.name}'`);
    triggerToast("Document status updated to Rejected", "error");
  };

  const handleAddNote = (noteText: string) => {
    if (!selectedCustomer || !noteText.trim()) return;

    const updated = customers.map(c => {
      if (c.id === selectedCustomer.id) {
        const existingNotes = c.notes ? c.notes + "\n" : "";
        const formattedNote = `[${new Date().toISOString().split('T')[0]} - ${currentAdmin.name}]: ${noteText.trim()}`;
        return {
          ...c,
          notes: existingNotes + formattedNote
        };
      }
      return c;
    });

    setCustomers(updated);
    saveCustomers(updated);
    triggerToast("Note added successfully!");
  };

  // EXPORTS
  const handleExportCSV = () => {
    let headers = 'ID,Type,Name,Email,Phone,City,Sales Executive,Wallet Balance,Status,Joined Date\n';
    let rows = filteredAndSortedCustomers.map(c => 
      `"${c.id}","${c.customerType}","${c.name}","${c.email}","${c.phone}","${c.city}","${c.assignedSalesExecutive || ''}","${c.walletBalance}","${c.status}","${c.joinedDate}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `customer_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('Customer Management', 'EXPORT_CSV', 'Exported customer lists to CSV format');
  };

  const handleExportExcel = () => {
    // Basic Excel simulation with CSV
    let tabSeparated = 'ID\tType\tName\tEmail\tPhone\tCity\tSales Executive\tWallet Balance\tStatus\tRegistration Date\n';
    filteredAndSortedCustomers.forEach(c => {
      tabSeparated += `${c.id}\t${c.customerType}\t${c.name}\t${c.email}\t${c.phone}\t${c.city}\t${c.assignedSalesExecutive || ''}\t${c.walletBalance}\t${c.status}\t${c.joinedDate}\n`;
    });

    const blob = new Blob([tabSeparated], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `customer_export_${new Date().toISOString().split('T')[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('Customer Management', 'EXPORT_EXCEL', 'Exported customer records to XLS spreadsheet');
  };

  const handleExportPDF = () => {
    if (!selectedCustomer || !customerSummary) return;

    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Aazhyorin Cleantech Hub", 20, 20);
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("Enterprise Customer Profile Summary Sheet", 20, 30);
    doc.line(20, 35, 190, 35);

    // Profile Details
    doc.setFont("helvetica", "bold");
    doc.text("Basic Account Summary:", 20, 45);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Customer ID: ${selectedCustomer.id}`, 20, 55);
    doc.text(`Customer Name: ${selectedCustomer.name}`, 20, 63);
    doc.text(`Account Type: ${selectedCustomer.customerType}`, 20, 71);
    doc.text(`Email Address: ${selectedCustomer.email}`, 20, 79);
    doc.text(`Mobile Phone: ${selectedCustomer.phone}`, 20, 87);
    doc.text(`Registration Date: ${selectedCustomer.joinedDate}`, 20, 95);
    doc.text(`Assigned Executive: ${selectedCustomer.assignedSalesExecutive || 'None'}`, 20, 103);
    doc.text(`Status: ${selectedCustomer.status}`, 20, 111);

    // Financial details
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Financial Ledgers:", 20, 125);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Total Purchases Spend: Rs. ${customerSummary.totalPurchase.toLocaleString()}`, 20, 135);
    doc.text(`Outstanding Balance Due: Rs. ${customerSummary.outstanding.toLocaleString()}`, 20, 143);
    doc.text(`Security Advance Deposit: Rs. ${customerSummary.advance.toLocaleString()}`, 20, 151);

    if (selectedCustomer.customerType === 'Commercial') {
      doc.text(`Business Entity: ${selectedCustomer.businessName || 'N/A'} (${selectedCustomer.businessType || 'N/A'})`, 20, 159);
      doc.text(`GSTIN Number: ${selectedCustomer.gstNumber || 'N/A'}`, 20, 167);
      doc.text(`PAN ID: ${selectedCustomer.panNumber || 'N/A'}`, 20, 175);
    } else {
      doc.text(`Family Members: ${selectedCustomer.familyMembers || 'N/A'}`, 20, 159);
      doc.text(`Cylinder Capacity Preferred: ${selectedCustomer.cylinderCapacity || 'N/A'}`, 20, 167);
    }

    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.text(`Generated on: ${new Date().toLocaleString()} by administrator ${currentAdmin.name}`, 20, 270);

    doc.save(`customer_profile_${selectedCustomer.id}.pdf`);
    logAction('Customer Management', 'EXPORT_PDF', `Exported customer profile PDF for '${selectedCustomer.name}' (${selectedCustomer.id})`);
  };

  const handlePrint = () => {
    if (!selectedCustomer) return;
    window.print();
    logAction('Customer Management', 'PRINT_PROFILE', `Printed customer profile screen for '${selectedCustomer.name}'`);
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

      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-slate-200/60 dark:border-slate-800">
        <div>
          <h2 className={`text-xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            Customer CRM Console
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
            Manage domestic and commercial accounts, cylinder security profiles, documents, and payments.
          </p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {selectedCustId && (
            <button
              onClick={() => setSelectedCustId(null)}
              className={`px-3 py-2 rounded-xl border font-bold text-[10px] flex items-center gap-2 transition-all ${
                isDarkMode ? 'border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to List</span>
            </button>
          )}


          {!selectedCustId && (
            <button
              onClick={handleOpenAdd}
              className="bg-[#16A34A] hover:bg-[#15803d] text-white px-4 py-2.5 rounded-xl font-bold text-[10px] flex items-center justify-center gap-2 shadow-md shadow-green-600/15 transition-all w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Add Customer</span>
            </button>
          )}
        </div>
      </div>

      {/* MAPPED PROFILE VIEW OR TABLE DASHBOARD */}
      {selectedCustomer ? (
        // ==========================================
        // INDIVIDUAL CUSTOMER PROFILE PAGE
        // ==========================================
        <div className="space-y-6">
          
          {/* PROFILE SUMMARY BAR */}
          <div className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-2xl flex items-center justify-center ${
                selectedCustomer.customerType === 'Commercial' ? 'bg-indigo-50 text-indigo-600' : 'bg-green-50 text-[#16A34A]'
              }`}>
                {selectedCustomer.customerType === 'Commercial' ? <Building className="h-8 w-8" /> : <User className="h-8 w-8" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    {selectedCustomer.name}
                  </h3>
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                    selectedCustomer.customerType === 'Commercial' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-green-50 text-[#16A34A] border-green-200'
                  }`}>
                    {selectedCustomer.customerType}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1 font-mono font-bold">
                  {selectedCustomer.id} | Joined: {selectedCustomer.joinedDate}
                </span>
                {selectedCustomer.businessName && (
                  <span className="text-[10px] font-bold text-slate-500 block mt-0.5">
                    Entity: {selectedCustomer.businessName} ({selectedCustomer.businessType})
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <span className={`px-3 py-1.5 rounded-full border text-[10px] font-bold ${getStatusBadge(selectedCustomer.status)}`}>
                {selectedCustomer.status}
              </span>
              
              <button
                onClick={handlePrint}
                className={`px-3 py-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                  isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Profile</span>
              </button>

              <button
                onClick={handleExportPDF}
                className="bg-red-650 hover:bg-red-700 text-white px-3.5 py-2 rounded-xl font-bold text-[10px] flex items-center gap-1.5 shadow-sm shadow-red-600/10 transition-all"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          {/* PROFILE TABS */}
          <div className="flex border-b border-slate-200/60 dark:border-slate-800 overflow-x-auto pb-px">
            {(['overview', 'orders', 'cylinders', 'payments', 'documents', 'activity', 'notes'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveProfileTab(tab)}
                className={`px-5 py-3.5 border-b-2 font-bold text-[11px] capitalize tracking-wide transition-all shrink-0 ${
                  activeProfileTab === tab 
                    ? 'border-[#16A34A] text-[#16A34A] font-extrabold' 
                    : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-400 hover:text-slate-650'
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
            
            {/* OVERVIEW TAB */}
            {activeProfileTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Basic Details */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Basic Profile Specifications
                  </span>
                  <div className="grid grid-cols-2 gap-y-3 font-semibold">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Registered Email</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Mobile Number</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.phone}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Alt Mobile</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.alternatePhone || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Assigned Executive</span>
                      <span className="text-[#16A34A] font-bold">{selectedCustomer.assignedSalesExecutive || 'N/A'}</span>
                    </div>
                  </div>

                  {selectedCustomer.customerType === 'Domestic' ? (
                    <div className="pt-4 space-y-3">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                        Personal Info (Domestic)
                      </span>
                      <div className="grid grid-cols-2 gap-y-3 font-semibold">
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">Aadhaar Card</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.aadhaarNumber || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">Date of Birth</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.dob || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">Occupation</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.occupation || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">Delivery Window</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.preferredDeliveryTime || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-4 space-y-3">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                        Business Registration Details
                      </span>
                      <div className="grid grid-cols-2 gap-y-3 font-semibold">
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">GSTIN Number</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.gstNumber || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">PAN Number</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.panNumber || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">Trade License</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.tradeLicenseNumber || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">Contact Liaison</span>
                          <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>
                            {selectedCustomer.contactPerson || 'N/A'}{selectedCustomer.designation ? ` (${selectedCustomer.designation})` : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Address Info */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Address Records
                  </span>
                  <div className="grid grid-cols-2 gap-y-3 font-semibold">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Door / Flat No</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.doorNo || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Street Name</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.street || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Locality / Area</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.area}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">landmark</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.landmark || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">City</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.city}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Postal Pincode</span>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.pincode}</span>
                    </div>
                  </div>

                  <div className="pt-4 font-semibold">
                    <span className="text-slate-400 block text-[9px] uppercase">Combined Logistics Address</span>
                    <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedCustomer.address}</span>
                  </div>
                </div>

              </div>
            )}

            {/* ORDERS TAB */}
            {activeProfileTab === 'orders' && (
              <div className="space-y-4">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Cylinder Booking History
                </span>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] bg-slate-100/50 dark:bg-slate-800/50">
                        <th className="py-2.5">Order No</th>
                        <th className="py-2.5">Date</th>
                        <th className="py-2.5">Capacity Spec</th>
                        <th className="py-2.5">Quantity</th>
                        <th className="py-2.5">Status</th>
                        <th className="py-2.5">Delivery Date</th>
                        <th className="py-2.5">Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold">
                      {customerSummary?.bookings && customerSummary.bookings.length > 0 ? (
                        customerSummary.bookings.map(b => (
                          <tr key={b.id} className={isDarkMode ? 'text-slate-350' : 'text-slate-700'}>
                            <td className="py-3 font-mono font-bold text-slate-500">{b.id}</td>
                            <td className="py-3">{b.bookingDate}</td>
                            <td className="py-3">{b.cylinderSize}</td>
                            <td className="py-3">{b.quantity} units</td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                b.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}>
                                {b.status}
                              </span>
                            </td>
                            <td className="py-3">{b.deliveryDate || 'Pending'}</td>
                            <td className="py-3 font-bold">{b.paymentStatus}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400">
                            No orders found for this customer account.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CYLINDERS TAB */}
            {activeProfileTab === 'cylinders' && (
              <div className="space-y-6">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Cylinder Deposits & Inventory Ledger
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className={`p-4 rounded-xl border font-semibold ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 block text-[9px]">CYLINDER CAPACITY</span>
                    <span className={`text-base font-extrabold block mt-0.5 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                      {selectedCustomer.customerType === 'Domestic' ? (selectedCustomer.cylinderCapacity || 'Medium (20kg)') : 'Commercial Multitype'}
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl border font-semibold ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 block text-[9px]">DEPOSIT AMOUNT</span>
                    <span className={`text-base font-extrabold block mt-0.5 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                      Rs. {selectedCustomer.customerType === 'Domestic' ? (selectedCustomer.depositAmount || 0).toLocaleString() : 'Corporate Agreement'}
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl border font-semibold ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 block text-[9px]">ACTIVE IN TRANSIT</span>
                    <span className={`text-base font-extrabold block mt-0.5 text-indigo-650 ${isDarkMode ? 'text-indigo-400' : ''}`}>
                      {customerSummary?.activeCyl || 0} cylinders
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl border font-semibold ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 block text-[9px]">REFILLED ALL-TIME</span>
                    <span className={`text-base font-extrabold block mt-0.5 text-emerald-650 ${isDarkMode ? 'text-emerald-400' : ''}`}>
                      {customerSummary?.refilledCyl || 0} refilled
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 font-semibold">
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[10px] block">Returned Cylinders</span>
                    <span className="text-lg font-extrabold text-slate-500 mt-1 block">{customerSummary?.returnedCyl || 0}</span>
                  </div>
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[10px] block">Billing Cycles</span>
                    <span className={`text-lg font-extrabold mt-1 block ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                      {selectedCustomer.billingCycle || 'N/A'}
                    </span>
                  </div>
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[10px] block">Monthly Cylinder Requirement</span>
                    <span className="text-lg font-extrabold text-[#16A34A] mt-1 block">
                      {selectedCustomer.monthlyCylinderRequirement || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* PAYMENTS TAB */}
            {activeProfileTab === 'payments' && (
              <div className="space-y-6">
                
                <div className="flex items-center justify-between border-b pb-2 border-slate-200/60 dark:border-slate-800">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Financial Credit & Invoices Matrix
                  </span>
                  
                  {selectedCustomer.customerType === 'Commercial' && (
                    <span className="text-slate-400 font-semibold text-[10px]">
                      Credit Limit: <span className="text-indigo-600 font-bold">Rs. {(selectedCustomer.creditLimit || 0).toLocaleString()}</span> | Terms: <span className="font-bold">{selectedCustomer.paymentTerms}</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className={`p-5 rounded-2xl border font-semibold ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">TOTAL PURCHASE INVOICES</span>
                    <span className={`text-lg font-extrabold mt-1 block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                      Rs. {customerSummary?.totalPurchase.toLocaleString()}
                    </span>
                  </div>

                  <div className={`p-5 rounded-2xl border font-semibold ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">OUTSTANDING BALANCE DUE</span>
                    <span className={`text-lg font-extrabold mt-1 block ${
                      (customerSummary?.outstanding || 0) > 0 ? 'text-rose-600' : isDarkMode ? 'text-slate-400' : 'text-slate-800'
                    }`}>
                      Rs. {customerSummary?.outstanding.toLocaleString()}
                    </span>
                  </div>

                  <div className={`p-5 rounded-2xl border font-semibold ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">ADVANCE BALANCE IN WALLET</span>
                    <span className="text-lg font-extrabold text-emerald-600 mt-1 block">
                      Rs. {customerSummary?.advance.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Last Payment info */}
                {customerSummary?.lastPayment && (
                  <div className={`p-4 rounded-xl border text-[10px] font-semibold flex items-center justify-between ${
                    isDarkMode ? 'border-slate-800 bg-slate-850 text-slate-300' : 'border-slate-200 bg-emerald-50/20 text-slate-700'
                  }`}>
                    <span>
                      Last Payment Received: <span className="font-extrabold">Rs. {customerSummary.lastPayment.amount}</span> on <span className="font-mono">{customerSummary.lastPayment.date}</span> via <span className="font-bold">{customerSummary.lastPayment.method}</span>
                    </span>
                    <span className="text-emerald-600 font-bold uppercase tracking-wider">Cleared & Verified</span>
                  </div>
                )}

                {/* Transaction history list */}
                <div className="space-y-3.5">
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    ledger Ledger transactions
                  </span>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] bg-slate-100/50 dark:bg-slate-800/50">
                          <th className="py-2">Reference ID</th>
                          <th className="py-2">Date</th>
                          <th className="py-2">Type</th>
                          <th className="py-2">Method</th>
                          <th className="py-2">Status</th>
                          <th className="py-2 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold">
                        {customerSummary?.transactions && customerSummary.transactions.length > 0 ? (
                          customerSummary.transactions.map(t => (
                            <tr key={t.id} className={isDarkMode ? 'text-slate-350' : 'text-slate-700'}>
                              <td className="py-2.5 font-mono font-bold text-slate-500">{t.id}</td>
                              <td className="py-2.5">{t.timestamp}</td>
                              <td className="py-2.5">{t.type}</td>
                              <td className="py-2.5">{t.method}</td>
                              <td className="py-2.5">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                  t.status === 'Successful' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {t.status}
                                </span>
                              </td>
                              <td className={`py-2.5 text-right font-extrabold ${
                                t.type.includes('Payout') ? 'text-rose-600' : 'text-emerald-600'
                              }`}>
                                {t.type.includes('Payout') ? '-' : '+'} Rs. {t.amount.toLocaleString()}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="py-6 text-center text-slate-400">
                              No financial ledger transactions found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* DOCUMENTS TAB */}
            {activeProfileTab === 'documents' && (
              <div className="space-y-6">
                
                <div className="flex items-center justify-between border-b pb-2 border-slate-200/60 dark:border-slate-800">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Identity & Compliance Certificates
                  </span>
                  
                  <button
                    onClick={handleUploadDocument}
                    className="text-[#16A34A] hover:text-green-700 font-bold text-[10px] flex items-center gap-1"
                  >
                    <span>+ Upload Document</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedCustomer.documents && selectedCustomer.documents.length > 0 ? (
                    selectedCustomer.documents.map((doc, idx) => (
                      <div 
                        key={idx} 
                        className={`p-4 rounded-xl border flex items-center justify-between font-semibold ${
                          isDarkMode ? 'border-slate-850 bg-slate-850' : 'border-slate-100 bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-slate-400" />
                          <div>
                            <span className={`block font-bold text-[11px] ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                              {doc.name}
                            </span>
                            <span className="text-[9px] text-slate-400 block mt-0.5">
                              Type: {doc.type} {doc.uploadedAt ? `| Uploaded: ${doc.uploadedAt}` : ''}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            doc.status === 'Verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                            doc.status === 'Pending' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-rose-50 text-rose-700 border-rose-100'
                          } border`}>
                            {doc.status}
                          </span>

                          {doc.status === 'Pending' && (
                            <div className="flex gap-1.5 ml-2">
                              <button
                                onClick={() => handleVerifyDocument(doc.name)}
                                className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                                title="Approve & Verify"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleRejectDocument(doc.name)}
                                className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                                title="Reject"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="sm:col-span-2 text-center py-8 text-slate-400 font-medium">
                      No compliance documents uploaded yet.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TIMELINE TAB */}
            {activeProfileTab === 'activity' && (
              <div className="space-y-6">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Customer Operations History Timeline
                </span>

                <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-3.5 space-y-6 font-semibold">
                  {selectedCustomer.activityLogs && selectedCustomer.activityLogs.length > 0 ? (
                    selectedCustomer.activityLogs.map((log, idx) => (
                      <div key={idx} className="relative">
                        
                        {/* Timeline node */}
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
                            {log.details || 'Operation registered.'}
                          </p>
                          <span className="text-[9px] text-[#16A34A] font-bold block mt-0.5">
                            Triggered by: {log.user}
                          </span>
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-slate-400">
                      No timeline activities recorded yet.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* NOTES TAB */}
            {activeProfileTab === 'notes' && (
              <div className="space-y-4">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Internal Administrative Notes history
                </span>

                <textarea
                  placeholder="Type a new internal support note..."
                  rows={4}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold text-slate-700 dark:text-slate-200"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddNote(e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                />
                
                <span className="text-[9px] text-slate-400 block mt-1">
                  Press Enter to submit Note. Notes are appended with your name and timestamp.
                </span>

                <div className="pt-4 space-y-3">
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Notes Archive
                  </span>
                  
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {selectedCustomer.notes ? (
                      selectedCustomer.notes.split('\n').reverse().map((note, idx) => (
                        <div 
                          key={idx} 
                          className={`p-3 rounded-lg border text-[10px] font-medium leading-normal ${
                            isDarkMode ? 'border-slate-850 bg-slate-850/50 text-slate-300' : 'border-slate-100 bg-slate-50 text-slate-700'
                          }`}
                        >
                          {note}
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-400 block text-center py-4 font-medium">No notes written yet.</span>
                    )}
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            
            <div className={`p-4 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-400 text-[9px] block">TOTAL CUSTOMERS</span>
              <span className={`text-xl font-extrabold mt-1.5 block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {stats.total}
              </span>
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-400 text-[9px] block">DOMESTIC / COM</span>
              <span className={`text-xl font-extrabold mt-1.5 block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {stats.domestic} <span className="text-slate-400 text-xs font-normal">/ {stats.commercial}</span>
              </span>
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-400 text-[9px] block">ACTIVE / DEACT</span>
              <span className={`text-xl font-extrabold mt-1.5 block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {stats.active} <span className="text-slate-400 text-xs font-normal">/ {stats.inactive}</span>
              </span>
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-400 text-[9px] block">REG (TODAY / MONTH)</span>
              <span className="text-xl font-extrabold text-[#16A34A] mt-1.5 block">
                {stats.newToday} <span className="text-slate-400 text-xs font-normal">/ {stats.newThisMonth}</span>
              </span>
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-slate-400 text-[9px] block">PENDING PAYMENTS</span>
              <span className={`text-xl font-extrabold mt-1.5 block ${stats.pendingPayments > 0 ? 'text-rose-600 animate-pulse' : 'text-[#16A34A]'}`}>
                {stats.pendingPayments} <span className="text-slate-400 text-xs font-normal">accounts</span>
              </span>
            </div>

          </div>

          {/* SVG ANALYTICS CHARTS SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            
            {/* Chart 1: Customer Growth line chart */}
            <div className={`p-4 rounded-2xl border shadow-sm lg:col-span-2 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2">
                Customer Cumulative growth trend
              </span>
              <div className="h-44 flex items-end">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 500 120" preserveAspectRatio="none">
                  {/* Grid lines */}
                  <line x1="0" y1="20" x2="500" y2="20" stroke={isDarkMode ? "#2D3748" : "#EDF2F7"} strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="0" y1="60" x2="500" y2="60" stroke={isDarkMode ? "#2D3748" : "#EDF2F7"} strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="0" y1="100" x2="500" y2="100" stroke={isDarkMode ? "#2D3748" : "#EDF2F7"} strokeWidth="1" strokeDasharray="3,3" />
                  
                  {/* Chart Path */}
                  <path
                    d={customerGrowthTrend.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')}
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Gradient Area */}
                  <path
                    d={`${customerGrowthTrend.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')} L 490 120 L 10 120 Z`}
                    fill="url(#growthGrad)"
                    opacity="0.12"
                  />

                  <defs>
                    <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#16A34A" />
                      <stop offset="100%" stopColor="#16A34A" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Nodes */}
                  {customerGrowthTrend.map(pt => (
                    <circle key={pt.monthKey} cx={pt.x} cy={pt.y} r="3.5" fill="#16A34A" />
                  ))}
                </svg>
              </div>
              <div className="flex justify-between text-slate-400 text-[8px] mt-1 font-mono">
                {customerGrowthTrend.map(pt => (
                  <span key={pt.monthKey}>{pt.label}</span>
                ))}
              </div>
            </div>

            {/* Chart 2: Domestic vs Commercial ratio donut */}
            <div className={`p-4 rounded-2xl border shadow-sm ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2">
                Domestic vs Commercial Ratio
              </span>
              <div className="h-44 flex items-center justify-center relative">
                <svg viewBox="0 0 36 36" className="w-32 h-32 -rotate-90">
                  {/* Outer circle (Commercial) */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="transparent" 
                    stroke={isDarkMode ? "#2D3748" : "#E2E8F0"} 
                    strokeWidth="3.5"
                  />
                  {/* Domestic part */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="transparent" 
                    stroke="#16A34A" 
                    strokeWidth="3.5" 
                    strokeDasharray={`${(stats.domestic / (stats.total || 1)) * 100} ${100 - (stats.domestic / (stats.total || 1)) * 100}`}
                    strokeDashoffset="0"
                  />
                  {/* Commercial part */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="transparent" 
                    stroke="#818CF8" 
                    strokeWidth="3.5" 
                    strokeDasharray={`${(stats.commercial / (stats.total || 1)) * 100} ${100 - (stats.commercial / (stats.total || 1)) * 100}`}
                    strokeDashoffset={`${100 - (stats.domestic / (stats.total || 1)) * 100}`}
                  />
                </svg>
                
                {/* Center count labels */}
                <div className="absolute text-center">
                  <span className={`text-base font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    {stats.total}
                  </span>
                  <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wider">Total</span>
                </div>
              </div>
              <div className="flex items-center justify-center gap-3 text-[9px] font-bold mt-1">
                <div className="flex items-center gap-1.5 text-[#16A34A]">
                  <span className="w-2.5 h-2.5 bg-[#16A34A] rounded-full" />
                  <span>Domestic ({Math.round((stats.domestic / (stats.total || 1)) * 100)}%)</span>
                </div>
                <div className="flex items-center gap-1.5 text-indigo-500">
                  <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full" />
                  <span>Commercial ({Math.round((stats.commercial / (stats.total || 1)) * 100)}%)</span>
                </div>
              </div>
            </div>

            {/* Chart 3: Monthly Registrations / Revenue by Customer Type bar */}
            <div className={`p-4 rounded-2xl border shadow-sm ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2">
                Monthly Registrations Growth
              </span>
              <div className="h-44 flex items-end justify-between px-2 pt-4">
                {monthlyRegistrations.map(month => (
                  <div key={month.monthKey} className="flex flex-col items-center w-8">
                    <div
                      className="w-full bg-[#16A34A] rounded-t-md"
                      style={{ height: `${month.height}px` }}
                    />
                    <span className="text-[8px] text-slate-400 mt-1.5 font-mono">{month.label}</span>
                  </div>
                ))}
              </div>
              <p className="text-[8px] text-slate-400 text-center mt-2.5 font-semibold">
                Quarter-over-Quarter onboarding volume: <span className="text-[#16A34A] font-bold">{Math.round((monthlyRegistrations[monthlyRegistrations.length - 1].count / Math.max(1, monthlyRegistrations[0].count || 1) - 1) * 100)}%</span>
              </p>
            </div>

          </div>

          {/* ADVANCED MULTI-FILTER BAR */}
          <div className={`p-4 rounded-2xl border shadow-sm ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-3.5">
              Live Query Search & Filtering Panel
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              
              {/* Local Search input */}
              <div className="relative group col-span-1 sm:col-span-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#16A34A] transition-colors">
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

              {/* Type Filter */}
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

              {/* Status Filter */}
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
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
                <option value="Pending">Pending</option>
                <option value="Inactive">Inactive</option>
                <option value="Blocked">Blocked</option>
              </select>

              {/* Exec Filter */}
              <select
                value={salesExecFilter}
                onChange={(e) => {
                  setSalesExecFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                  isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <option value="All">All Sales Executives</option>
                {salesExecutives.map(e => <option key={e} value={e}>{e}</option>)}
              </select>

              {/* City Filter */}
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

            {/* Batch Exports and additional filters line */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 mt-3.5 border-t border-slate-200/60 dark:border-slate-800">
              
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Ledger Filter:</span>
                <select
                  value={balanceFilter}
                  onChange={(e) => {
                    setBalanceFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 border rounded-xl focus:outline-none font-bold text-[10px] ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-250 text-slate-700'
                  }`}
                >
                  <option value="All">All Financial Ledger Conditions</option>
                  <option value="HasBalance">Outstanding Ledger Balance</option>
                  <option value="OverLimit">Exceeds Corporate Credit Limit</option>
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
                  <span>XLS Spreadsheet</span>
                </button>
              </div>

            </div>

          </div>

          {/* CUSTOMERS DATA TABLE */}
          <div className={`rounded-2xl border shadow-sm overflow-hidden ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left min-w-[1200px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                    <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('id')}>Customer ID</th>
                    <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('customerType')}>Type</th>
                    <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('name')}>Profile Details</th>
                    <th className="px-6 py-4">Contact Phone</th>
                    <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('city')}>City</th>
                    <th className="px-6 py-4">Sales Executive</th>
                    <th className="px-6 py-4 text-right cursor-pointer" onClick={() => handleSort('outstandingBalance')}>Outstanding</th>
                    <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('status')}>Account Status</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-[11px]">
                  {paginatedCustomers.length > 0 ? (
                    paginatedCustomers.map((cust) => {
                      const outstanding = cust.walletBalance < 0 ? Math.abs(cust.walletBalance) : 0;
                      return (
                        <tr key={cust.id} className={`hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors ${
                          isDarkMode ? 'text-slate-300' : 'text-slate-650'
                        }`}>
                          
                          {/* ID */}
                          <td className="px-6 py-3.5 font-mono font-bold text-slate-700 dark:text-slate-200">
                            {cust.id}
                          </td>

                          {/* TYPE */}
                          <td className="px-6 py-3.5">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                              cust.customerType === 'Commercial' 
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-100' 
                                : 'bg-green-50 text-[#16A34A] border-green-100'
                            }`}>
                              {cust.customerType || 'Domestic'}
                            </span>
                          </td>

                          {/* DETAILS */}
                          <td className="px-6 py-3.5">
                            <div>
                              <span className={`block font-extrabold text-[12px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                                {cust.name}
                              </span>
                              {cust.businessName ? (
                                <span className="text-[10px] text-slate-700 dark:text-slate-300 font-bold block mt-0.5">
                                  {cust.businessName} ({cust.businessType})
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-600 dark:text-slate-300 font-bold block mt-0.5">
                                  {cust.email}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* CONTACT */}
                          <td className="px-6 py-3.5 font-mono text-[10px] font-bold text-slate-700 dark:text-slate-200">
                            {cust.phone}
                          </td>

                          {/* CITY */}
                          <td className="px-6 py-3.5 font-bold text-slate-700 dark:text-slate-200">
                            {cust.city}
                          </td>

                          {/* SALES EXEC */}
                          <td className="px-6 py-3.5 font-bold">
                            <span className={cust.assignedSalesExecutive ? 'text-slate-700 dark:text-slate-200' : 'text-amber-600 dark:text-amber-400 font-extrabold'}>
                              {cust.assignedSalesExecutive || 'Unassigned'}
                            </span>
                          </td>

                          {/* OUTSTANDING */}
                          <td className={`px-6 py-3.5 text-right font-extrabold ${outstanding > 0 ? 'text-rose-600' : 'text-slate-700 dark:text-slate-200'}`}>
                            Rs. {outstanding.toLocaleString()}
                          </td>

                          {/* STATUS */}
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[9px] font-bold ${
                              getStatusBadge(cust.status)
                            }`}>
                              {cust.status === 'Active' && <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />}
                              {cust.status}
                            </span>
                          </td>

                          {/* ACTIONS */}
                          <td className="px-6 py-3.5">
                            <div className="flex items-center justify-center gap-2">
                              
                              <button
                                onClick={() => setSelectedCustId(cust.id)}
                                title="View detailed profile"
                                className="p-1.5 hover:bg-emerald-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#16A34A] rounded-lg transition-colors border border-transparent"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>

                              <button
                                onClick={() => handleOpenEdit(cust)}
                                title="Modify account"
                                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 rounded-lg transition-colors border border-transparent"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>

                              <button
                                onClick={() => handleOpenAssignExec(cust)}
                                title="Reassign Sales Executive"
                                className="p-1.5 hover:bg-indigo-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 rounded-lg transition-colors border border-transparent"
                              >
                                <User className="h-3.5 w-3.5" />
                              </button>

                              <select
                                value={cust.status}
                                onChange={(e) => handleUpdateStatus(cust, e.target.value as Customer['status'])}
                                className={`px-2 py-0.5 rounded border text-[9px] font-bold ${
                                  isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-650'
                                }`}
                              >
                                <option value="Active">Activate</option>
                                <option value="Suspended">Suspend</option>
                                <option value="Blocked">Block</option>
                                <option value="Inactive">Deactivate</option>
                              </select>

                              <button
                                onClick={() => handleDeleteCustomer(cust)}
                                title="Permanently delete account"
                                className="p-1.5 hover:bg-red-50 text-slate-450 hover:text-red-650 rounded-lg transition-colors border border-transparent"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>

                            </div>
                          </td>

                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={9} className="px-6 py-12 text-center text-slate-450">
                        <div className="flex flex-col items-center justify-center gap-2.5">
                          <Users className="h-8 w-8 text-slate-300 animate-pulse" />
                          <span className="font-bold text-xs text-slate-400">
                            No customers found matching current filters
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION BAR */}
            {totalPages > 1 && (
              <div className="px-6 py-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-400">
                  Showing page {currentPage} of {totalPages} ({filteredAndSortedCustomers.length} total)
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

      {/* SALES EXEC ASSIGNMENT MODAL */}
      {showAssignExecModal && assignExecTargetCust && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-sm rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Reassign Sales Executive
              </span>
              <button 
                onClick={() => setShowAssignExecModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-[10px] text-slate-400 font-semibold leading-normal">
                Set the active executive responsible for account '{assignExecTargetCust.name}' ({assignExecTargetCust.id}).
              </p>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">Sales Executive</label>
                <select
                  value={selectedExecName}
                  onChange={(e) => setSelectedExecName(e.target.value)}
                  className={`w-full px-3 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {salesExecutives.map(exec => <option key={exec} value={exec}>{exec}</option>)}
                </select>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-850/50 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setShowAssignExecModal(false)}
                className={`px-4 py-2 border font-bold rounded-xl transition-all ${
                  isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-650 hover:bg-slate-100'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveExecAssignment}
                className="px-4.5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-xl transition-all shadow-md"
              >
                Assign
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ADD / EDIT CUSTOMER MODAL */}
      {showAddEditModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-2xl rounded-2xl border shadow-xl overflow-hidden animate-scale-in max-h-[90vh] flex flex-col ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {editingCustomer ? `Edit Customer (${editingCustomer.id})` : 'Register New Customer'}
              </span>
              <button 
                onClick={() => setShowAddEditModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveCustomer} className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                
                {formError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl flex items-start gap-2.5 font-semibold text-[10px]">
                    <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Primary Type Selection */}
                <div className="space-y-2">
                  <label className="font-extrabold text-slate-450 uppercase text-[9px] tracking-wider block">Customer Classification</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer font-bold">
                      <input
                        type="radio"
                        name="customerType"
                        checked={formType === 'Domestic'}
                        disabled={!!editingCustomer}
                        onChange={() => setFormType('Domestic')}
                        className="w-4 h-4 accent-[#16A34A]"
                      />
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>Domestic Household</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer font-bold">
                      <input
                        type="radio"
                        name="customerType"
                        checked={formType === 'Commercial'}
                        disabled={!!editingCustomer}
                        onChange={() => setFormType('Commercial')}
                        className="w-4 h-4 accent-[#16A34A]"
                      />
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>Commercial / Industrial Entity</span>
                    </label>
                  </div>
                </div>

                {/* Section 1: Basic Information */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Basic Profile details
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Customer Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Alaric Sterling"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Primary Contact Phone *</label>
                      <input
                        type="text"
                        required
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="e.g. +234 812 345 6789"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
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
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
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
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Account Status</label>
                      <select
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value as any)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Suspended">Suspended</option>
                        <option value="Pending">Pending</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Blocked">Blocked</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Assigned Executive</label>
                      <select
                        value={formSalesExec}
                        onChange={(e) => setFormSalesExec(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        {salesExecutives.map(ex => <option key={ex} value={ex}>{ex}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section 2: Address Information */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Address coordinates
                  </span>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Door / Flat No</label>
                      <input
                        type="text"
                        value={formDoorNo}
                        onChange={(e) => setFormDoorNo(e.target.value)}
                        placeholder="e.g. 14"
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
                        placeholder="e.g. Kingsway Road"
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
                        placeholder="e.g. 101233"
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
                        placeholder="e.g. Lagos Island"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-700 dark:text-slate-350 block">Landmark</label>
                      <input
                        type="text"
                        value={formLandmark}
                        onChange={(e) => setFormLandmark(e.target.value)}
                        placeholder="e.g. Near Shell"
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
                        placeholder="e.g. Lagos"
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
                        placeholder="e.g. Lagos State"
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Domestic Customer Specifications */}
                {formType === 'Domestic' && (
                  <div className="space-y-4">
                    <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                      Domestic Household Configurations
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Aadhaar Number (Optional)</label>
                        <input
                          type="text"
                          value={formAadhaar}
                          onChange={(e) => setFormAadhaar(e.target.value)}
                          placeholder="12-digit number"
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
                          placeholder="e.g. Engineer"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Family Members Count</label>
                        <input
                          type="number"
                          value={formFamilyMembers}
                          min={1}
                          onChange={(e) => setFormFamilyMembers(Number(e.target.value))}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Preferred Delivery Slot</label>
                        <select
                          value={formDeliveryTime}
                          onChange={(e) => setFormDeliveryTime(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <option value="Morning (09:00 AM - 12:00 PM)">Morning (09:00 AM - 12:00 PM)</option>
                          <option value="Afternoon (12:00 PM - 03:00 PM)">Afternoon (12:00 PM - 03:00 PM)</option>
                          <option value="Evening (03:00 PM - 06:00 PM)">Evening (03:00 PM - 06:00 PM)</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Cylinder Capacity preferred</label>
                        <select
                          value={formCylCapacity}
                          onChange={(e) => setFormCylCapacity(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <option value="Small (10kg)">Small (10kg)</option>
                          <option value="Medium (20kg)">Medium (20kg)</option>
                          <option value="Large (50kg)">Large (50kg)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Cylinder Security Deposit * (Rs.)</label>
                        <input
                          type="number"
                          value={formDeposit}
                          onChange={(e) => setFormDeposit(Number(e.target.value))}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Section 4: Commercial Customer Specifications */}
                {formType === 'Commercial' && (
                  <div className="space-y-4">
                    <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                      Commercial Business Parameters
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Registered Business Name *</label>
                        <input
                          type="text"
                          required
                          value={formBusName}
                          onChange={(e) => setFormBusName(e.target.value)}
                          placeholder="e.g. Sterling Kitchens Ltd"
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
                          <option value="Catering">Catering</option>
                          <option value="Factory">Factory</option>
                          <option value="Hospital">Hospital</option>
                          <option value="School">School</option>
                          <option value="College">College</option>
                          <option value="Apartment">Apartment</option>
                          <option value="Industry">Industry</option>
                          <option value="Retail Shop">Retail Shop</option>
                          <option value="Others">Others</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">GSTIN Registration *</label>
                        <input
                          type="text"
                          required
                          value={formGst}
                          onChange={(e) => setFormGst(e.target.value)}
                          placeholder="15-digit GST Code"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">PAN ID Card *</label>
                        <input
                          type="text"
                          required
                          value={formPan}
                          onChange={(e) => setFormPan(e.target.value)}
                          placeholder="10-character PAN"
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
                          placeholder="License Reference ID"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Primary Contact Person *</label>
                        <input
                          type="text"
                          required
                          value={formContactPerson}
                          onChange={(e) => setFormContactPerson(e.target.value)}
                          placeholder="Liaison Name"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Designation</label>
                        <input
                          type="text"
                          value={formDesignation}
                          onChange={(e) => setFormDesignation(e.target.value)}
                          placeholder="e.g. Managing Director"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-semibold">
                      <div className="space-y-1.5">
                        <label className="text-slate-500 block">Registered Office Address</label>
                        <textarea
                          rows={2}
                          value={formOfficeAddr}
                          onChange={(e) => setFormOfficeAddr(e.target.value)}
                          className={`w-full p-2.5 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-250 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-slate-500 block">Logistics Delivery Address</label>
                        <textarea
                          rows={2}
                          value={formDeliveryAddr}
                          onChange={(e) => setFormDeliveryAddr(e.target.value)}
                          className={`w-full p-2.5 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-250 text-slate-700'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Credit Limit (Rs.)</label>
                        <input
                          type="number"
                          value={formCreditLimit}
                          onChange={(e) => setFormCreditLimit(Number(e.target.value))}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Payment Terms</label>
                        <input
                          type="text"
                          value={formPaymentTerms}
                          onChange={(e) => setFormPaymentTerms(e.target.value)}
                          placeholder="e.g. Net 30"
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Monthly Cylinder Requirement</label>
                        <input
                          type="number"
                          value={formMonthlyRequirement}
                          onChange={(e) => setFormMonthlyRequirement(Number(e.target.value))}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Billing Cycle</label>
                        <select
                          value={formBillingCycle}
                          onChange={(e) => setFormBillingCycle(e.target.value as any)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
                            isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <option value="Weekly">Weekly</option>
                          <option value="Bi-weekly">Bi-weekly</option>
                          <option value="Monthly">Monthly</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Section 5: Notes */}
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 dark:text-slate-350 block">Internal Account Notes</label>
                  <textarea
                    rows={3}
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="Type details regarding security clearance, credit limits, or general support comments..."
                    className={`w-full p-3 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  />
                </div>

              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-850 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddEditModal(false)}
                  className={`px-4 py-2 border font-bold rounded-xl transition-all ${
                    isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-650 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-xl transition-all shadow-md"
                >
                  Save Account
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
