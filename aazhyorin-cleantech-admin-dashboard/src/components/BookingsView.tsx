import React, { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { adminApi } from '../utils/api';
import { dedupeById, generateReferenceId } from '../utils/helpers';
import { CylinderBooking, Customer, Transaction } from '../types';
import SourceBadge from './SourceBadge';


import { 
  Flame, 
  Plus, 
  User, 
  Truck, 
  Calendar, 
  CheckCircle, 
  MapPin, 
  Eye,
  X, 
  ClipboardList, 
  Smartphone, 
  Printer, 
  ChevronRight, 
  AlertTriangle, 
  XCircle, 
  FileSpreadsheet, 
  Download, 
  ChevronDown, 
  FileText, 
  Search, 
  Filter, 
  Shield, 
  Settings, 
  Users, 
  ArrowRight, 
  TrendingUp, 
  RefreshCw, 
  Layers, 
  Bell, 
  Check, 
  Clock, 
  Upload, 
  Edit2, 
  Play, 
  Circle, 
  BarChart3, 
  Info, 
  CheckSquare, 
  Trash2, 
  ShieldAlert,
  Sun,
  Moon,
  ArrowLeft,
  ChevronLeft,
  DollarSign
} from 'lucide-react';

export default function BookingsView() {
  // Theme state
  const isDarkMode = false;

  // Core database state
  const [bookings, setBookings] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cylinderProducts, setCylinderProducts] = useState<any[]>([]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [prodForm, setProdForm] = useState({ name: '', size: '14.2kg', price: 1499, deliveryCharge: 40, description: '', features: '', imageUrl: '' });

  useEffect(() => {
    adminApi.getBookings().then(data => setBookings(dedupeById(data))).catch(() => {});
    adminApi.getCustomers().then(data => setCustomers(dedupeById(data))).catch(() => {});
    adminApi.getDrivers().then(data => setDrivers(dedupeById(data))).catch(() => {});
    adminApi.getVehicles().then(data => setVehicles(dedupeById(data))).catch(() => {});
    adminApi.getTransactions().then(data => setTransactions(dedupeById(data))).catch(() => {});
    adminApi.getCylinders().then(data => {
      if (Array.isArray(data)) setCylinderProducts(data);
    }).catch(() => setCylinderProducts([]));
  }, []);


  // View Navigation
  const [currentViewTab, setCurrentViewTab] = useState<'orders' | 'reports' | 'inventory' | 'automation'>('orders');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'details' | 'delivery' | 'payment' | 'timeline' | 'notifications' | 'history' | 'admin'>('details');

  // Search & Filter state
  const [localSearch, setLocalSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [capacityFilter, setCapacityFilter] = useState<string>('All');
  const [driverFilter, setDriverFilter] = useState<string>('All');
  const [paymentFilter, setPaymentFilter] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('All');

  // Pagination & Sorting state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<string>('bookingDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const itemsPerPage = 8;

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [showCompleteDeliveryModal, setShowCompleteDeliveryModal] = useState(false);
  const [showRecordPaymentModal, setShowRecordPaymentModal] = useState(false);

  // Action input fields
  const [selectedDriverId, setSelectedDriverId] = useState('DRV-101');
  const [selectedVehicleId, setSelectedVehicleId] = useState('VEH-101');
  const [deliveryRouteInput, setDeliveryRouteInput] = useState('Lekki Phase 1 Commercial Circle');
  
  const [enteredOtp, setEnteredOtp] = useState('');
  const [emptyCollectedInput, setEmptyCollectedInput] = useState<number>(1);
  const [filledDeliveredInput, setFilledDeliveredInput] = useState<number>(1);
  const [deliverySignatureInput, setDeliverySignatureInput] = useState('');
  const [deliveryRemarksInput, setDeliveryRemarksInput] = useState('');

  const [paymentModeInput, setPaymentModeInput] = useState('UPI');
  const [paymentRefInput, setPaymentRefInput] = useState('');

  // Add Refill Request form state
  const [formCustId, setFormCustId] = useState('');
  const [formCylCapacity, setFormCylCapacity] = useState<'Small (10kg)' | 'Medium (20kg)' | 'Large (50kg)'>('Medium (20kg)');
  const [formQty, setFormQty] = useState<number>(1);
  const [formChannel, setFormChannel] = useState<'Web' | 'App' | 'Phone' | 'Admin'>('Admin');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [currentAdmin, setCurrentAdmin] = useState<any>({ name: 'Admin' });

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    adminApi.getCurrentUser().then(setCurrentAdmin).catch(() => {});
  }, []);

  const saveBookings = (_data: any[]) => {
    // backend persistence should be handled by adminApi where available
  };

  const logAction = async (module: string, action: string, details: string) => {
    await adminApi.createAuditLog({ module, action, details, performedBy: currentAdmin.name, timestamp: new Date().toISOString() }).catch(() => {});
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

  const handleOpenAdd = () => {
    setFormCustId('');
    setFormCylCapacity('Medium (20kg)');
    setFormQty(1);
    setFormChannel('Admin');
    setFormNotes('');
    setFormError(null);
    setShowAddModal(true);
  };

  // Combined search term
  const activeSearchTerm = useMemo(() => {
    return localSearch.trim().toLowerCase();
  }, [localSearch]);

  // Statistics calculations
  const stats = useMemo(() => {
    const total = bookings.length;
    const pending = bookings.filter(b => b.status === 'Received' && b.refillStage === 'Booking Received').length;
    const approved = bookings.filter(b => b.refillStage === 'Approved' || b.refillStage === 'Cylinder Allocated').length;
    const assigned = bookings.filter(b => b.status === 'Assigned').length;
    const outForDelivery = bookings.filter(b => b.status === 'Out for Delivery').length;
    const delivered = bookings.filter(b => b.status === 'Delivered').length;
    const cancelled = bookings.filter(b => b.status === 'Cancelled').length;

    const today = bookings.filter(b => b.bookingDate === new Date().toISOString().slice(0, 10)).length;
    const thisMonth = bookings.filter(b => b.bookingDate?.startsWith(new Date().toISOString().slice(0, 7))).length;

    return {
      total,
      pending,
      approved,
      assigned,
      outForDelivery,
      delivered,
      cancelled,
      today,
      thisMonth
    };
  }, [bookings]);

  const refillAnalytics = useMemo(() => {
    const monthCount = 6;
    const now = new Date();
    const months = Array.from({ length: monthCount }).map((_, idx) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (monthCount - 1 - idx), 1);
      return {
        label: date.toLocaleString('default', { month: 'short' }).toUpperCase(),
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      };
    });

    const counts = months.map(monthKey => bookings.filter(b => String(b.bookingDate).startsWith(monthKey.key)).length);
    const bookingRevenue = months.map(monthKey => bookings
      .filter(b => String(b.bookingDate).startsWith(monthKey.key))
      .reduce((sum, b) => sum + (Number(b.amount) || 0), 0)
    );

    const paymentRevenue = transactions
      .filter(t => t.status === 'Successful' && t.type === 'Booking Payment')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const totalRevenue = paymentRevenue || bookingRevenue.reduce((sum, value) => sum + value, 0);
    const lastMonthRevenue = bookingRevenue[bookingRevenue.length - 2] ?? 0;
    const currentMonthRevenue = bookingRevenue[bookingRevenue.length - 1] ?? 0;
    const revenueChange = lastMonthRevenue > 0
      ? ((currentMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
      : 0;

    const commercialCount = bookings.filter(b => (b.customerType || customers.find(c => c.id === b.customerId)?.customerType) === 'Commercial').length;
    const domesticCount = bookings.filter(b => (b.customerType || customers.find(c => c.id === b.customerId)?.customerType) === 'Domestic').length;
    const totalRequests = domesticCount + commercialCount || 1;
    const commercialPercent = Math.round((commercialCount / totalRequests) * 100);
    const domesticPercent = 100 - commercialPercent;

    return {
      months,
      counts,
      bookingRevenue,
      totalRevenue,
      revenueChange,
      lastMonthRevenue,
      commercialPercent,
      domesticPercent,
      requestRatio: {
        domestic: `${domesticPercent}%`,
        commercial: `${commercialPercent}%`
      }
    };
  }, [bookings, customers, transactions]);

  const refillChartPoints = useMemo(() => {
    const maxCount = Math.max(...refillAnalytics.counts, 1);
    return refillAnalytics.counts.map((count, idx) => ({
      x: 30 + idx * 65,
      y: 90 - (count / maxCount) * 70,
      count
    }));
  }, [refillAnalytics.counts]);

  const refillChartPath = useMemo(() => {
    return refillChartPoints.map((point, idx) => `${idx === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  }, [refillChartPoints]);

  const formattedRevenue = useMemo(() => {
    return refillAnalytics.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }, [refillAnalytics.totalRevenue]);

  const revenueTrendLabel = refillAnalytics.lastMonthRevenue > 0
    ? `${refillAnalytics.revenueChange >= 0 ? '+' : ''}${refillAnalytics.revenueChange.toFixed(0)}% vs last month`
    : 'No prior month comparison';

  // Filtered & Sorted Bookings
  const filteredAndSortedBookings = useMemo(() => {
    let result = bookings.map(b => {
      const cust = customers.find(c => c.id === b.customerId);
      return {
        ...b,
        customerType: b.customerType || cust?.customerType || 'Domestic',
        mobileNumber: b.mobileNumber || cust?.phone || 'N/A',
        address: cust?.address || 'N/A',
        city: cust?.city || 'N/A'
      };
    }).filter(b => {
      const searchStr = activeSearchTerm;
      const matchesSearch = !searchStr || 
        b.id.toLowerCase().includes(searchStr) ||
        b.customerId.toLowerCase().includes(searchStr) ||
        b.customerName.toLowerCase().includes(searchStr) ||
        b.mobileNumber.toLowerCase().includes(searchStr);

      const matchesType = typeFilter === 'All' || b.customerType === typeFilter;
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter || b.refillStage === statusFilter;
      const matchesCapacity = capacityFilter === 'All' || b.cylinderSize === capacityFilter;
      const matchesDriver = driverFilter === 'All' || b.assignedDriverId === driverFilter;
      const matchesPayment = paymentFilter === 'All' || b.paymentStatus === paymentFilter;

      const srcNorm = (b.source || (b.bookingChannel === 'App' ? 'MOBILE_APP' : b.bookingChannel === 'Web' ? 'WEBSITE' : '')).toUpperCase();
      let matchesSource = true;
      if (sourceFilter === 'Website') {
        matchesSource = srcNorm === 'WEBSITE' || srcNorm === 'WEB';
      } else if (sourceFilter === 'Mobile App') {
        matchesSource = srcNorm === 'MOBILE_APP' || srcNorm === 'APP';
      }

      return matchesSearch && matchesType && matchesStatus && matchesCapacity && matchesDriver && matchesPayment && matchesSource;
    });

    // Sorting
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
  }, [bookings, customers, activeSearchTerm, typeFilter, statusFilter, capacityFilter, driverFilter, paymentFilter, sortBy, sortOrder]);

  // Pagination slicing
  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedBookings.slice(start, start + itemsPerPage);
  }, [filteredAndSortedBookings, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedBookings.length / itemsPerPage);

  const selectedBooking = useMemo(() => {
    if (!selectedBookId) return null;
    const coreBook = bookings.find(b => b.id === selectedBookId);
    if (!coreBook) return null;
    
    const cust = customers.find(c => c.id === coreBook.customerId);
    const driver = drivers.find(d => d.id === coreBook.assignedDriverId);
    const vehicle = vehicles.find(v => v.id === coreBook.assignedVehicleId);

    return {
      ...coreBook,
      customerType: coreBook.customerType || cust?.customerType || 'Domestic',
      mobileNumber: coreBook.mobileNumber || cust?.phone || 'N/A',
      address: cust?.address || 'N/A',
      doorNo: cust?.doorNo || '',
      street: cust?.street || '',
      area: cust?.area || 'N/A',
      city: cust?.city || 'N/A',
      district: cust?.district || 'N/A',
      state: cust?.state || 'N/A',
      pincode: cust?.pincode || 'N/A',
      assignedDriverName: driver?.name || 'Unassigned',
      assignedVehicleNumber: vehicle?.plateNumber || 'Pending',
      businessName: cust?.businessName || '',
      monthlyAllocation: cust?.monthlyCylinderRequirement || 0,
      creditAccount: cust?.customerType === 'Commercial' ? true : false,
      specialInstructions: cust?.notes || ''
    };
  }, [bookings, selectedBookId, customers, drivers, vehicles]);

  // Simulated notification engine log
  const pushNotificationSim = (booking: CylinderBooking, title: string, content: string) => {
    const updated = bookings.map(b => {
      if (b.id === booking.id) {
        const tim = b.timeline || [];
        const newTim = [
          ...tim,
          {
            user: "Notification Engine",
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: `Notification: ${title}`,
            remarks: `Delivered alert: "${content}"`
          }
        ];
        return { ...b, timeline: newTim };
      }
      return b;
    });
    setBookings(updated);
    saveBookings(updated);
  };

  const handleTransitionStage = (booking: CylinderBooking, nextStage: CylinderBooking['refillStage'], logRemarks: string = '') => {
    const updated = bookings.map(b => {
      if (b.id === booking.id) {
        let coreStatus: CylinderBooking['status'] = b.status;
        if (nextStage === 'Approved') {
          coreStatus = 'Received';
        } else if (nextStage === 'Delivery Assigned') {
          coreStatus = 'Assigned';
        } else if (nextStage === 'Out for Delivery') {
          coreStatus = 'Out for Delivery';
        } else if (nextStage === 'Refill Completed') {
          coreStatus = 'Delivered';
        }

        const currentTimeline = b.timeline || [];
        const newTimeline = [
          ...currentTimeline,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: nextStage as string,
            remarks: logRemarks || `Refill request progressed to ${nextStage}`
          }
        ];

        return {
          ...b,
          status: coreStatus,
          refillStage: nextStage,
          timeline: newTimeline
        };
      }
      return b;
    });

    setBookings(updated);
    saveBookings(updated);
    logAction('Refill Management', 'TRANSITION_STAGE', `Transitioned refill ${booking.id} to stage ${nextStage}`);

    // Trigger Notification simulation
    const updatedBooking = updated.find(b => b.id === booking.id);
    if (updatedBooking) {
      if (nextStage === 'Approved') {
        pushNotificationSim(updatedBooking, "Refill Approved", `LPG refill booking ${booking.id} has been verified and approved.`);
      } else if (nextStage === 'Out for Delivery') {
        pushNotificationSim(updatedBooking, "Out for Delivery", `LPG Delivery agent is out for delivery. Refill: ${booking.id}. OTP: ${booking.otp}`);
      } else if (nextStage === 'Refill Completed') {
        pushNotificationSim(updatedBooking, "Refill Completed", `LPG refill booking ${booking.id} successfully delivered. Empty cylinder received.`);
      }
    }

    // Call backend API to trigger verification and email notification
    adminApi.updateBookingStage(booking.id, nextStage).then(() => {
      triggerToast(`Booking verified & transitioned to ${nextStage} (Email notification sent)`);
    }).catch(err => {
      console.warn("Backend stage update warning:", err);
    });

    triggerToast(`Booking transitioned to ${nextStage}`);
  };

  // Walk-in Refill Request Submission
  const handleSaveRefill = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const targetCust = customers.find(c => c.id === formCustId);
    if (!targetCust) {
      setFormError('Duplicate / Validation Error: Active customer ID not found in database.');
      return;
    }

    if (targetCust.status !== 'Active') {
      setFormError(`Customer Account is '${targetCust.status}'. Refills can only be scheduled for active accounts.`);
      return;
    }

    // Cylinder eligibility validation
    const maxActive = targetCust.currentActiveCylinders || 1;
    if (formQty > maxActive) {
      setFormError(`Cylinder Eligibility Block: Customer is connection-restricted to refilling a maximum of ${maxActive} cylinder(s).`);
      return;
    }

    // Duplicate booking check (customer has another active booking in 'Received', 'Assigned', or 'Out for Delivery' status)
    const activeBookingExists = bookings.some(b => 
      b.customerId === formCustId && 
      ['Received', 'Assigned', 'Out for Delivery'].includes(b.status)
    );
    if (activeBookingExists) {
      setFormError('Duplicate Refill Block: An active cylinder booking is already in progress for this customer account.');
      return;
    }

    const pricePerCyl = formCylCapacity.includes('Small') ? 4500 : formCylCapacity.includes('Medium') ? 8500 : 17000;
    const deliveryFee = 500;
    const totalCost = (pricePerCyl * formQty) + deliveryFee;
    const newId = `BOOK-${Math.floor(1000 + Math.random() * 9000)}`;
    const deliveryOtpCode = Math.floor(1000 + Math.random() * 9000).toString();

    const newBooking: CylinderBooking = {
      id: newId,
      customerId: formCustId,
      customerName: targetCust.name,
      customerType: targetCust.customerType,
      cylinderSize: formCylCapacity,
      quantity: formQty,
      bookingDate: new Date().toISOString().split('T')[0],
      amount: totalCost,
      status: 'Received',
      refillStage: 'Booking Received',
      otp: deliveryOtpCode,
      otpVerified: false,
      paymentStatus: targetCust.customerType === 'Commercial' ? 'Pending' : 'Paid', // Commercial has credit terms
      paymentMode: targetCust.customerType === 'Commercial' ? 'Credit Ledger' : 'Immediate UPI Check',
      paymentReference: targetCust.customerType === 'Commercial' ? '' : `REF-PG-${Math.floor(100000 + Math.random() * 900000)}`,
      mobileNumber: targetCust.phone,
      bookingChannel: formChannel,
      cylinderType: formCylCapacity.includes('Small') ? 'Composite cylinder' : 'Standard Steel Cylinder',
      emptyCylindersExpected: formQty,
      depositStatus: 'Paid',
      refillPrice: pricePerCyl * formQty,
      deliveryCharges: deliveryFee,
      taxes: 0,
      discount: 0,
      specialInstructions: formNotes,
      timeline: [
        { user: currentAdmin.name, date: new Date().toISOString().split('T')[0], time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), action: 'Booking Received', remarks: `Refill logged via ${formChannel} channel. Notes: ${formNotes}` }
      ]
    };

    adminApi.createBooking(newBooking).catch(() => {});
    const updated = [newBooking, ...bookings];
    setBookings(updated);
    saveBookings(updated);
    
    logAction('Refill Management', 'CREATE_BOOKING', `Created new refill booking ${newId} for ${targetCust.name}`);
    pushNotificationSim(newBooking, "Booking Confirmed", `Hello ${targetCust.name}, your refill request ${newId} is confirmed. Quantity: ${formQty} cylinders.`);

    triggerToast(`Booking request ${newId} logged successfully!`);
    setShowAddModal(false);
  };

  // Cylinder allocation checks
  const handleAllocateCylinders = (booking: CylinderBooking) => {
    // Generate mock serial numbers
    const serials = Array.from({ length: booking.quantity }, (_, i) => `CYL-SR-${Math.floor(10000 + Math.random() * 90000)}`);
    
    const updated = bookings.map(b => {
      if (b.id === booking.id) {
        const timelineList = b.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Cylinder Allocated',
            remarks: `Allocated cylinders: ${serials.join(', ')}`
          }
        ];
        return {
          ...b,
          refillStage: 'Cylinder Allocated' as const,
          filledCylindersAllocated: b.quantity,
          cylinderSerialNumbers: serials,
          timeline: newTimeline
        };
      }
      return b;
    });

    setBookings(updated);
    saveBookings(updated);
    logAction('Refill Management', 'ALLOCATE_CYLINDERS', `Allocated cylinders for booking ${booking.id}`);
    triggerToast("Cylinders allocated!");
  };

  // Assign Logistics Dispatch Crew
  const handleAssignDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;

    const driverObj = drivers.find(d => d.id === selectedDriverId);
    const vehicleObj = vehicles.find(v => v.id === selectedVehicleId);

    const updated = bookings.map(b => {
      if (b.id === selectedBooking.id) {
        const timelineList = b.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Delivery Assigned',
            remarks: `Assigned delivery crew: Driver ${driverObj?.name} and Vehicle ${vehicleObj?.plateNumber}. Route: ${deliveryRouteInput}`
          }
        ];

        return {
          ...b,
          status: 'Assigned' as const,
          refillStage: 'Delivery Assigned' as const,
          assignedDriverId: selectedDriverId,
          assignedVehicleId: selectedVehicleId,
          deliveryExecutive: driverObj?.name,
          deliveryVehicle: vehicleObj?.plateNumber,
          route: deliveryRouteInput,
          deliveryTimeSlot: "10:00 AM - 01:00 PM",
          timeline: newTimeline
        };
      }
      return b;
    });

    setBookings(updated);
    saveBookings(updated);
    logAction('Refill Management', 'ASSIGN_DELIVERY', `Assigned delivery crew to booking ${selectedBooking.id}`);
    
    const targetBooking = updated.find(b => b.id === selectedBooking.id);
    if (targetBooking) {
      pushNotificationSim(targetBooking, "Delivery Assigned", `Delivery agent ${driverObj?.name} assigned to dispatch your LPG cylinders.`);
    }

    triggerToast("Delivery logistics crew scheduled!");
    setShowDispatchModal(false);
  };

  // Complete Delivery Swaps (with OTP / remarks)
  const handleCompleteDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;

    // OTP validation
    if (enteredOtp.trim() !== selectedBooking.otp) {
      alert("Invalid Security OTP: The code provided does not match the delivery security token!");
      return;
    }

    const updated = bookings.map(b => {
      if (b.id === selectedBooking.id) {
        const timelineList = b.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Empty Cylinder Collected',
            remarks: `Collected ${emptyCollectedInput} empty cylinder(s). Swapped with ${filledDeliveredInput} filled cylinder(s).`
          },
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Refill Completed',
            remarks: `Refill completed. OTP verified. Customer Signature: ${deliverySignatureInput}. Remarks: ${deliveryRemarksInput}`
          }
        ];

        return {
          ...b,
          status: 'Delivered' as const,
          refillStage: 'Refill Completed' as const,
          otpVerified: true,
          emptyCylindersCollected: Number(emptyCollectedInput),
          signatureCaptured: deliverySignatureInput,
          deliveryRemarks: deliveryRemarksInput,
          deliveryDate: new Date().toISOString().split('T')[0],
          timeline: newTimeline
        };
      }
      return b;
    });

    setBookings(updated);
    saveBookings(updated);
    logAction('Refill Management', 'COMPLETE_DELIVERY', `Completed refill delivery for booking ${selectedBooking.id}`);
    
    const targetBooking = updated.find(b => b.id === selectedBooking.id);
    if (targetBooking) {
      pushNotificationSim(targetBooking, "Delivered Successfully", `Your LPG cylinders have been swapped & delivered. OTP Verified.`);
    }

    triggerToast("Delivery completed!");
    setShowCompleteDeliveryModal(false);
  };

  // Record payment for refill bookings
  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking || !paymentRefInput.trim()) return;

    const updated = bookings.map(b => {
      if (b.id === selectedBooking.id) {
        const timelineList = b.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Payment Completed',
            remarks: `Recorded payment of Rs. ${b.amount} via ${paymentModeInput}. Ref ID: ${paymentRefInput}`
          }
        ];
        return {
          ...b,
          paymentStatus: 'Paid' as const,
          paymentMode: paymentModeInput,
          paymentReference: paymentRefInput,
          timeline: newTimeline
        };
      }
      return b;
    });

    setBookings(updated);
    saveBookings(updated);
    logAction('Refill Management', 'RECORD_PAYMENT', `Recorded payment for refill booking ${selectedBooking.id}`);

    const targetBooking = updated.find(b => b.id === selectedBooking.id);
    if (targetBooking) {
      pushNotificationSim(targetBooking, "Payment Received", `Payment of Rs. ${selectedBooking.amount} received via ${paymentModeInput}. Ref: ${paymentRefInput}`);
    }

    triggerToast("Payment recorded successfully!");
    setShowRecordPaymentModal(false);
  };

  // Cancel booking request
  const handleCancelBooking = (booking: CylinderBooking) => {
    if (!confirm(`Are you sure you want to cancel booking request ${booking.id}?`)) return;

    const updated = bookings.map(b => {
      if (b.id === booking.id) {
        const timelineList = b.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Cancelled',
            remarks: "Booking cancelled by administrator."
          }
        ];
        return {
          ...b,
          status: 'Cancelled' as const,
          paymentStatus: b.paymentStatus === 'Paid' ? ('Refunded' as const) : b.paymentStatus,
          timeline: newTimeline
        };
      }
      return b;
    });

    setBookings(updated);
    saveBookings(updated);
    logAction('Refill Management', 'CANCEL_BOOKING', `Cancelled refill booking ${booking.id}`);
    triggerToast("Refill booking cancelled.", "error");
  };

  // EXPORTS
  const handleExportCSV = () => {
    let headers = 'ID,Customer ID,Name,Type,Cylinder,Qty,Amount,Stage,Payment,Booking Date\n';
    let rows = filteredAndSortedBookings.map(b => 
      `"${b.id}","${b.customerId}","${b.customerName}","${b.customerType}","${b.cylinderSize}","${b.quantity}","${b.amount}","${b.refillStage || b.status}","${b.paymentStatus}","${b.bookingDate}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `refills_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('Refill Management', 'EXPORT_CSV', 'Exported refills listings to CSV format');
  };

  const handleExportExcel = () => {
    let tabSeparated = 'Refill Request ID\tCustomer ID\tName\tType\tCylinder Size\tQuantity\tTotal Amount\tStage Status\tPayment Status\tBooking Date\n';
    filteredAndSortedBookings.forEach(b => {
      tabSeparated += `${b.id}\t${b.customerId}\t${b.customerName}\t${b.customerType}\t${b.cylinderSize}\t${b.quantity}\t${b.amount}\t${b.refillStage || b.status}\t${b.paymentStatus}\t${b.bookingDate}\n`;
    });

    const blob = new Blob([tabSeparated], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `refills_export_${new Date().toISOString().split('T')[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('Refill Management', 'EXPORT_EXCEL', 'Exported refills matrix to XLS spreadsheet');
  };

  const handlePrintDeliverySlip = () => {
    if (!selectedBooking) return;
    const displayRefId = (selectedBooking.bookingNumber && selectedBooking.bookingNumber.startsWith('AZR-'))
      ? selectedBooking.bookingNumber
      : (selectedBooking.id && selectedBooking.id.startsWith('AZR-'))
        ? selectedBooking.id
        : generateReferenceId('RF');

    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Aazhyorin Cleantech Hub", 20, 20);
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("Cylinder Refill Dispatch Slip / Invoice", 20, 30);
    doc.line(20, 35, 190, 35);

    doc.setFont("helvetica", "bold");
    doc.text("Refill Information:", 20, 45);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Refill ID: ${displayRefId}`, 20, 55);
    doc.text(`Booking Date: ${selectedBooking.bookingDate}`, 20, 63);
    doc.text(`Customer Name: ${selectedBooking.customerName} (${selectedBooking.customerType})`, 20, 71);
    doc.text(`Mobile Phone: ${selectedBooking.mobileNumber}`, 20, 79);
    doc.text(`Logistics Address: ${selectedBooking.address}`, 20, 87);

    doc.setFont("helvetica", "bold");
    doc.text("Dispatch Crew details:", 20, 105);
    doc.setFont("helvetica", "normal");
    doc.text(`Technician: ${selectedBooking.assignedDriverName || 'Unassigned'}`, 20, 115);
    doc.text(`Vehicle plate: ${selectedBooking.assignedVehicleNumber || 'Pending'}`, 20, 123);
    doc.text(`Delivery route: ${selectedBooking.route || 'Unassigned'}`, 20, 131);
    doc.text(`OTP security token: ${selectedBooking.otp || 'N/A'}`, 20, 139);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.text(`Generated on: ${new Date().toLocaleString()} | Dispatch operator: ${currentAdmin.name}`, 20, 260);

    doc.save(`refill_slip_${displayRefId}.pdf`);
    logAction('Refill Management', 'PRINT_SLIP', `Downloaded refill delivery slip for booking ${displayRefId}`);
  };

  const getStageBadge = (stage: CylinderBooking['refillStage']) => {
    switch (stage) {
      case 'Refill Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-250';
      case 'Booking Received':
      case 'Verification':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Stock Availability Check':
      case 'Approved':
      case 'Cylinder Allocated':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Delivery Assigned':
      case 'Out for Delivery':
      case 'Empty Cylinder Collected':
      case 'Filled Cylinder Delivered':
      case 'Payment Completed':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-50 text-slate-650 border-slate-200';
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

      {/* HEADER CONTROL */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-slate-200/60 dark:border-slate-800">
        <div>
          <h2 className={`text-xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            Refill & Cylinder Logistics Matrix
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
            Track refills, schedule truck dispatches, swap empty cylinders, verify security OTPs, and generate dispatch slips.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {selectedBookId && (
            <button
              onClick={() => setSelectedBookId(null)}
              className={`px-3 py-2 rounded-xl border font-bold text-[10px] flex items-center gap-2 transition-all ${
                isDarkMode ? 'border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to List</span>
            </button>
          )}


          {!selectedBookId && (
            <button
              onClick={handleOpenAdd}
              className="bg-[#16A34A] hover:bg-[#15803d] text-white px-4 py-2.5 rounded-xl font-bold text-[10px] flex items-center justify-center gap-2 shadow-md transition-all w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Create Refill Request</span>
            </button>
          )}
        </div>
      </div>

      {/* MODULE MAIN NAVIGATION TABS */}
      {!selectedBookId && (
        <div className="flex border-b border-slate-200/60 dark:border-slate-800 pb-px">
          {(['orders', 'reports', 'inventory', 'automation'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => {
                setCurrentViewTab(tab);
                setCurrentPage(1);
              }}
              className={`px-5 py-3 border-b-2 font-bold text-[11px] capitalize tracking-wide transition-all ${
                currentViewTab === tab 
                  ? 'border-[#16A34A] text-[#16A34A] font-extrabold' 
                  : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-400 hover:text-slate-655'
              }`}
            >
              {tab === 'orders' ? 'Refill Bookings' : tab}
            </button>
          ))}
        </div>
      )}

      {/* RENDER VIEW TAB */}
      {selectedBooking ? (
        // ==========================================
        // REFILL DETAILS PANEL TABS
        // ==========================================
        <div className="space-y-6">
          
          {/* PROFILE SUMMARY BAR */}
          <div className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl flex items-center justify-center bg-green-50 text-[#16A34A]">
                <Flame className="h-8 w-8 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Refill request {selectedBooking.id}
                  </h3>
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                    selectedBooking.customerType === 'Commercial' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-green-50 text-[#16A34A] border-green-200'
                  }`}>
                    {selectedBooking.customerType}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1 font-mono font-bold">
                  Cust ID: {selectedBooking.customerId} | Name: {selectedBooking.customerName}
                </span>
                {selectedBooking.businessName && (
                  <span className="text-[10px] font-bold text-slate-500 block mt-0.5">
                    Business Entity: {selectedBooking.businessName}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <span className={`px-3 py-1.5 rounded-full border text-[10px] font-bold ${getStageBadge(selectedBooking.refillStage)}`}>
                Stage: {selectedBooking.refillStage || selectedBooking.status}
              </span>
              
              <button
                onClick={handlePrintDeliverySlip}
                className={`px-3 py-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                  isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Slip</span>
              </button>
            </div>
          </div>

          {/* TAB HEADERS */}
          <div className="flex border-b border-slate-200/60 dark:border-slate-800 overflow-x-auto pb-px">
            {(['details', 'delivery', 'payment', 'timeline', 'notifications', 'history', 'admin'] as const).map(tab => (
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
                
                {/* Booking Information */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Booking Specifications
                  </span>
                  <div className="grid grid-cols-2 gap-y-3 font-semibold text-slate-650 dark:text-slate-350">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Booking Date</span>
                      <span>{selectedBooking.bookingDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Booking Channel</span>
                      <span className="text-[#16A34A] font-bold">{selectedBooking.bookingChannel || 'Web'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Applied From</span>
                      <SourceBadge source={selectedBooking.source || (selectedBooking.bookingChannel === 'App' ? 'MOBILE_APP' : selectedBooking.bookingChannel === 'Web' ? 'WEBSITE' : undefined)} />
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Cylinder capacity</span>
                      <span>{selectedBooking.cylinderSize}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Quantity</span>
                      <span>{selectedBooking.quantity} cylinder(s)</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Cylinder Type</span>
                      <span>{selectedBooking.cylinderType || 'Standard Steel Cylinder'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Empty Swaps expected</span>
                      <span>{selectedBooking.emptyCylindersExpected || selectedBooking.quantity} empty units</span>
                    </div>
                  </div>

                  {selectedBooking.cylinderSerialNumbers && selectedBooking.cylinderSerialNumbers.length > 0 && (
                    <div className="pt-2 font-semibold">
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Filled Cylinder serial Allocations</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {selectedBooking.cylinderSerialNumbers.map(ser => (
                          <span key={ser} className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-[9px] rounded-lg border font-mono font-bold">
                            {ser}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Logistics Coordinates */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Logistics Coordinates
                  </span>
                  <div className="grid grid-cols-2 gap-y-3 font-semibold text-slate-650 dark:text-slate-350">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Door / flat no</span>
                      <span>{selectedBooking.doorNo || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Street</span>
                      <span>{selectedBooking.street || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Locality / Area</span>
                      <span>{selectedBooking.area}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">City Location</span>
                      <span>{selectedBooking.city}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Postal PIN Code</span>
                      <span>{selectedBooking.pincode}</span>
                    </div>
                  </div>

                  <div className="pt-4 font-semibold text-slate-655 dark:text-slate-350">
                    <span className="text-slate-400 block text-[9px] uppercase font-bold">Combined Address Description</span>
                    <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{selectedBooking.address}</span>
                  </div>
                </div>

              </div>
            )}

            {/* DELIVERY TAB */}
            {activeDetailsTab === 'delivery' && (
              <div className="space-y-6">
                
                <div className="flex items-center justify-between border-b pb-2 border-slate-200/60 dark:border-slate-800">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Logistics Dispatch & Route Coordinates
                  </span>
                  
                  {selectedBooking.status === 'Received' && (
                    <button
                      onClick={() => setShowDispatchModal(true)}
                      className="text-[#16A34A] hover:text-green-700 font-bold text-[10px]"
                    >
                      Schedule Dispatch Delivery
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-semibold">
                  
                  <div className="space-y-4">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Scheduling metrics</span>
                    <div className="grid grid-cols-2 gap-y-3 text-slate-655 dark:text-slate-350">
                      <div>
                        <span className="text-slate-400 block text-[9px]">DELIVERY EXECUTIVE</span>
                        <span>{selectedBooking.deliveryExecutive || 'Unassigned'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">DISPATCH VEHICLE</span>
                        <span>{selectedBooking.deliveryVehicle || 'Unassigned'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">ROUTE PATH</span>
                        <span>{selectedBooking.route || 'Unassigned'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">TIME SLOT</span>
                        <span>{selectedBooking.deliveryTimeSlot || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Verification & swaps status</span>
                    <div className="grid grid-cols-2 gap-y-3 text-slate-655 dark:text-slate-350">
                      <div>
                        <span className="text-slate-400 block text-[9px]">DELIVERY OTP CODE</span>
                        <span className="font-mono text-indigo-650 font-bold">{selectedBooking.otp}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">OTP VALIDATION</span>
                        <span className={selectedBooking.otpVerified ? 'text-emerald-600' : 'text-rose-600'}>
                          {selectedBooking.otpVerified ? 'Verified & Cleared' : 'Awaiting Swaps OTP'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">EMPTY SWAPS COLLECTED</span>
                        <span>{selectedBooking.emptyCylindersCollected || 0} cylinders</span>
                      </div>
                      {selectedBooking.signatureCaptured && (
                        <div>
                          <span className="text-slate-400 block text-[9px]">CUSTOMER SIGNATURE</span>
                          <span className="font-italic text-slate-500 font-bold">"{selectedBooking.signatureCaptured}"</span>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* PAYMENT TAB */}
            {activeDetailsTab === 'payment' && (
              <div className="space-y-6">
                
                <div className="flex items-center justify-between border-b pb-2 border-slate-200/60 dark:border-slate-800">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Refill Payment breakdown
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-semibold">
                  
                  <div className="md:col-span-2 space-y-4">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Ledger Statement</span>
                    
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-655 dark:text-slate-300">
                      <div className="flex justify-between py-2">
                        <span>Refill Base Fee ({selectedBooking.cylinderSize})</span>
                        <span>Rs. {(selectedBooking.refillPrice || selectedBooking.amount - 500).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span>Delivery & Dispatch Logistics Charge</span>
                        <span>Rs. {(selectedBooking.deliveryCharges || 500).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between py-2.5 font-extrabold border-t text-[12px] text-slate-850 dark:text-white">
                        <span>Total Refill Charge</span>
                        <span>Rs. {selectedBooking.amount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
                    isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'
                  }`}>
                    <div>
                      <span className="text-slate-400 text-[9px] block">PAYMENT STATE</span>
                      <span className={`text-base font-black block mt-1 ${
                        selectedBooking.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-rose-600 animate-pulse'
                      }`}>
                        {selectedBooking.paymentStatus === 'Paid' ? 'Fully Paid' : 'Awaiting Clearance'}
                      </span>
                    </div>

                    {selectedBooking.paymentStatus === 'Paid' ? (
                      <div className="mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-800 space-y-2 text-[10px]">
                        <div>
                          <span className="text-slate-400 block">Payment Mode:</span>
                          <span>{selectedBooking.paymentMode || 'PG Settlement'}</span>
                        </div>
                        {selectedBooking.paymentReference && (
                          <div>
                            <span className="text-slate-400 block">Gateway Ref:</span>
                            <span className="font-mono">{selectedBooking.paymentReference}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowRecordPaymentModal(true)}
                        className="mt-6 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-xl shadow-sm transition-all"
                      >
                        Record Refill Payment
                      </button>
                    )}
                  </div>

                </div>

              </div>
            )}

            {/* TIMELINE TAB */}
            {activeDetailsTab === 'timeline' && (
              <div className="space-y-6">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Cylinder refill workflow timeline logs
                </span>

                <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-3.5 space-y-6 font-semibold">
                  {selectedBooking.timeline && selectedBooking.timeline.length > 0 ? (
                    selectedBooking.timeline.map((log, idx) => (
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
                            {log.remarks || 'Workflow step logged.'}
                          </p>
                          <span className="text-[9px] text-[#16A34A] font-bold block mt-0.5">
                            Operator: {log.user}
                          </span>
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-slate-400">
                      No timelines logged yet.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* NOTIFICATIONS TAB */}
            {activeDetailsTab === 'notifications' && (
              <div className="space-y-6">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Automated customer notifications dispatch audit
                </span>

                <div className="space-y-3 max-h-96 overflow-y-auto font-semibold">
                  {selectedBooking.timeline?.filter(l => l.action.startsWith("Notification:")).map((log, idx) => (
                    <div 
                      key={idx}
                      className={`p-4 rounded-xl border ${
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
                      <div className="flex items-center gap-4 mt-2 text-[8px] font-bold text-slate-400 uppercase">
                        <span>SMS: DELIVERED</span>
                        <span>Email: DELIVERED</span>
                        <span>WhatsApp: SENT</span>
                      </div>
                    </div>
                  ))}

                  {(!selectedBooking.timeline?.some(l => l.action.startsWith("Notification:"))) && (
                    <div className="text-center py-8 text-slate-400">
                      No notification logs recorded for this refill booking.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* REFILL HISTORY TAB */}
            {activeDetailsTab === 'history' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Customer historical refill ledger
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">AVG MONTHLY USAGE</span>
                    <span className="text-base font-black mt-1 block">1.5 cylinders</span>
                  </div>
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">TOTAL REFILLS COMPLETED</span>
                    <span className="text-base font-black mt-1 block text-emerald-600">8 swaps</span>
                  </div>
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">PREFERRED TIME SLOT</span>
                    <span className="text-base font-black mt-1 block">Morning Slot</span>
                  </div>
                </div>

                <div className="pt-4 space-y-3">
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Historical Refill request records
                  </span>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[10px]">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                          <th className="py-2">Order ID</th>
                          <th className="py-2">Date</th>
                          <th className="py-2">Size</th>
                          <th className="py-2">Quantity</th>
                          <th className="py-2 text-right">Amount Paid</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-slate-100 dark:border-slate-800">
                          <td className="py-2.5 font-mono">BOOK-9210</td>
                          <td className="py-2.5">2026-06-15</td>
                          <td className="py-2.5">{selectedBooking.cylinderSize}</td>
                          <td className="py-2.5">1 unit</td>
                          <td className="py-2.5 text-right font-bold">Rs. {selectedBooking.amount}</td>
                        </tr>
                        <tr className="border-b border-slate-100 dark:border-slate-800">
                          <td className="py-2.5 font-mono">BOOK-8104</td>
                          <td className="py-2.5">2026-05-10</td>
                          <td className="py-2.5">{selectedBooking.cylinderSize}</td>
                          <td className="py-2.5">1 unit</td>
                          <td className="py-2.5 text-right font-bold">Rs. {selectedBooking.amount}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* ADMIN ACTIONS TAB */}
            {activeDetailsTab === 'admin' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Administrative Override Controls
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  
                  <div className={`p-4 rounded-xl border space-y-2.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Verification & stock check</span>
                    <button
                      onClick={() => handleTransitionStage(selectedBooking, 'Verification', 'Initiated subscriber profile verification.')}
                      disabled={selectedBooking.refillStage !== 'Booking Received'}
                      className="w-full py-2 bg-blue-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-blue-700 text-white font-bold rounded-xl text-[10px] shadow-sm"
                    >
                      Verify Customer Info
                    </button>

                    <button
                      onClick={() => handleTransitionStage(selectedBooking, 'Approved', 'Validated cylinder count and approved refill request.')}
                      disabled={selectedBooking.refillStage !== 'Verification'}
                      className="w-full py-2 bg-amber-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-amber-700 text-white font-bold rounded-xl text-[10px] shadow-sm"
                    >
                      Approve Refill Request
                    </button>
                  </div>

                  <div className={`p-4 rounded-xl border space-y-2.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Inventory Mapping</span>
                    <button
                      onClick={() => handleAllocateCylinders(selectedBooking)}
                      disabled={selectedBooking.refillStage !== 'Approved'}
                      className="w-full py-2 bg-indigo-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-indigo-700 text-white font-bold rounded-xl text-[10px] shadow-sm"
                    >
                      Allocate Cylinder Serials
                    </button>
                  </div>

                  <div className={`p-4 rounded-xl border space-y-2.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Logistics schedule</span>
                    <button
                      onClick={() => setShowDispatchModal(true)}
                      disabled={selectedBooking.refillStage !== 'Cylinder Allocated'}
                      className="w-full py-2 bg-indigo-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-indigo-700 text-white font-bold rounded-xl text-[10px] shadow-sm"
                    >
                      Assign Delivery Crew
                    </button>

                    <button
                      onClick={() => handleTransitionStage(selectedBooking, 'Out for Delivery', 'Dispatched crew out for swap delivery.')}
                      disabled={selectedBooking.refillStage !== 'Delivery Assigned'}
                      className="w-full py-2 bg-[#16A34A] disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-[#15803d] text-white font-bold rounded-xl text-[10px] shadow-sm animate-pulse-slow"
                    >
                      Dispatch: Out for Delivery
                    </button>
                  </div>

                  <div className={`p-4 rounded-xl border space-y-2.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Swaps confirmation</span>
                    <button
                      onClick={() => setShowCompleteDeliveryModal(true)}
                      disabled={selectedBooking.refillStage !== 'Out for Delivery'}
                      className="w-full py-2 bg-emerald-650 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-emerald-700 text-white font-bold rounded-xl text-[10px] shadow-sm"
                    >
                      Complete Swaps & Deliver
                    </button>
                  </div>

                  <div className={`p-4 rounded-xl border space-y-2.5 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                    <span className="text-slate-400 text-[9px] block uppercase">Logistics cancellation</span>
                    <button
                      onClick={() => handleCancelBooking(selectedBooking)}
                      disabled={['Refill Completed', 'Cancelled'].includes(selectedBooking.status)}
                      className="w-full py-2 bg-rose-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-rose-700 text-white font-bold rounded-xl text-[10px] shadow-sm"
                    >
                      Cancel Refill Request
                    </button>
                  </div>

                </div>

              </div>
            )}

          </div>

        </div>
      ) : (
        // ==========================================
        // MAIN DATA VIEWS OR REPORTS OR INVENTORY
        // ==========================================
        <div className="space-y-6">
          
          {currentViewTab === 'orders' && (
            // ==========================================
            // REFILL BOOKINGS SEARCH & LIST
            // ==========================================
            <div className="space-y-6 animate-fade-in">
              
              {/* STATS TILES */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3.5">
                {[
                  { label: "TOTAL BOOKINGS", val: stats.total, color: "text-slate-900 dark:text-white" },
                  { label: "PENDING VERIF", val: stats.pending, color: "text-blue-600 dark:text-blue-400" },
                  { label: "APPROVED", val: stats.approved, color: "text-amber-600 dark:text-amber-400" },
                  { label: "DISPATCH ASSIGNED", val: stats.assigned, color: "text-indigo-600 dark:text-indigo-400" },
                  { label: "OUT FOR DISPATCH", val: stats.outForDelivery, color: "text-indigo-600 dark:text-indigo-400 font-bold" },
                  { label: "DELIVERED SWAPS", val: stats.delivered, color: "text-emerald-600 dark:text-emerald-400" },
                  { label: "CANCELLED", val: stats.cancelled, color: "text-rose-600 dark:text-rose-400" }
                ].map((t, idx) => (
                  <div key={idx} className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
                    isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <span className="text-slate-600 dark:text-slate-300 text-[9px] font-bold block">{t.label}</span>
                    <span className={`text-base font-black mt-1 block ${t.color}`}>{t.val}</span>
                  </div>
                ))}
              </div>

              {/* LIVE SEARCH & FILTERING PANEL */}
              <div className={`p-4 rounded-2xl border shadow-sm ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="text-[10px] font-extrabold text-slate-500 dark:text-slate-300 uppercase tracking-wider block mb-3">
                  Live Refill Search & Multi-Filter Control panel
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  <div className="relative group col-span-1 sm:col-span-2">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-450 group-focus-within:text-[#16A34A]">
                      <Search className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search Refill ID, Customer name, or mobile..."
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
                    <option value="Booking Received">Booking Received</option>
                    <option value="Verification">Verification</option>
                    <option value="Approved">Approved</option>
                    <option value="Cylinder Allocated">Cylinder Allocated</option>
                    <option value="Delivery Assigned">Delivery Assigned</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Refill Completed">Refill Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  <select
                    value={capacityFilter}
                    onChange={(e) => {
                      setCapacityFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="All">All Cylinder Capacities</option>
                    <option value="Small (10kg)">Small (10kg)</option>
                    <option value="Medium (20kg)">Medium (20kg)</option>
                    <option value="Large (50kg)">Large (50kg)</option>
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
                </div>

                {/* Batch Actions */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-800">
                  <div className="flex items-center gap-2 font-bold text-[10px]">
                    <span className="text-slate-600 dark:text-slate-300 font-bold">Payment Clearance:</span>
                    <select
                      value={paymentFilter}
                      onChange={(e) => {
                        setPaymentFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                      className={`px-2.5 py-1.5 border rounded-xl ${
                        isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-250 text-slate-750'
                      }`}
                    >
                      <option value="All">All Payment Statuses</option>
                      <option value="Paid">Paid & Cleared</option>
                      <option value="Pending">Pending Invoice</option>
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
                      <FileSpreadsheet className="h-3 w-3" />
                      <span>XLS Spreadsheet</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* SVG DYNAMIC ANALYTICS DISPLAY */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Trends Line chart */}
                <div className={`p-4 rounded-2xl border shadow-sm lg:col-span-2 ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] font-extrabold text-slate-500 dark:text-slate-300 uppercase block mb-1">Monthly Refills volume</span>
                  <div className="h-28 flex items-end">
                    <svg viewBox="0 0 400 100" className="w-full h-full overflow-visible">
                      <path d={refillChartPath} fill="none" stroke="#16A34A" strokeWidth="3" />
                      {refillChartPoints.map(point => (
                        <circle key={`${point.x}-${point.y}`} cx={point.x} cy={point.y} r="3.5" fill="#16A34A" />
                      ))}
                    </svg>
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-600 dark:text-slate-300 font-mono font-bold mt-1">
                    {refillAnalytics.months.map(month => (
                      <span key={month.key}>{month.label}</span>
                    ))}
                  </div>
                </div>

                {/* Dom vs Com Pie gauge */}
                <div className={`p-4 rounded-2xl border shadow-sm ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] font-extrabold text-slate-500 dark:text-slate-300 uppercase block mb-1">Domestic vs Commercial Ratio</span>
                  <div className="h-28 flex items-center justify-center relative">
                    <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                      <circle cx="18" cy="18" r="15.915" fill="transparent" stroke={isDarkMode ? '#2D3748' : '#E2E8F0'} strokeWidth="4" />
                      <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#16A34A" strokeWidth="4" strokeDasharray={`${refillAnalytics.commercialPercent} ${100 - refillAnalytics.commercialPercent}`} />
                      <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#818CF8" strokeWidth="4" strokeDasharray={`${refillAnalytics.domesticPercent} ${100 - refillAnalytics.domesticPercent}`} strokeDashoffset="40" />
                    </svg>
                    <div className="absolute text-center text-[10px]">
                      <span className="font-extrabold text-slate-800 dark:text-white">{refillAnalytics.commercialPercent}%</span>
                      <span className="block text-[7px] text-slate-500 dark:text-slate-400 uppercase font-bold">Commercial</span>
                    </div>
                  </div>
                </div>

                {/* Revenue card */}
                <div className={`p-4 rounded-2xl border shadow-sm ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] font-extrabold text-slate-500 dark:text-slate-300 uppercase block mb-1">Refill Revenue yields</span>
                  <div className="h-28 flex flex-col justify-center text-center">
                    <span className="text-[9px] text-slate-600 dark:text-slate-400 font-bold block">TOTAL SALES RECEIVED</span>
                    <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 block mt-1">Rs. {formattedRevenue}</span>
                    <span className="text-[8px] text-[#16A34A] block mt-1 font-bold">{revenueTrendLabel}</span>
                  </div>
                </div>

              </div>

              {/* REFILL BOOKINGS TABLE */}
              <div className="rounded-2xl border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left min-w-[1200px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('id')}>Booking ID</th>
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('bookingDate')}>Date Filed</th>
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('customerName')}>Customer Profile</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4">Capacity</th>
                        <th className="px-6 py-4">Qty</th>
                        <th className="px-6 py-4">Mobile Number</th>
                        <th className="px-6 py-4">Stage Status</th>
                        <th className="px-6 py-4">Applied From</th>
                        <th className="px-6 py-4 text-right">Fee</th>
                        <th className="px-6 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-[11px]">
                      {paginatedBookings.length > 0 ? (
                        paginatedBookings.map(b => (
                          <tr key={b.id} className={`hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors ${
                            isDarkMode ? 'text-slate-350' : 'text-slate-655'
                          }`}>
                            
                            <td className="px-6 py-3.5 font-mono font-bold text-slate-500">{b.id}</td>
                            <td className="px-6 py-3.5">{b.bookingDate}</td>
                            
                            <td className="px-6 py-3.5">
                              <div>
                                <span className={`block font-extrabold text-[12px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                                  {b.customerName}
                                </span>
                                <span className="text-[9px] text-slate-400 font-bold block mt-0.5">{b.customerId}</span>
                              </div>
                            </td>

                            <td className="px-6 py-3.5">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                b.customerType === 'Commercial' 
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-100' 
                                  : 'bg-green-50 text-[#16A34A] border-green-100'
                              }`}>
                                {b.customerType}
                              </span>
                            </td>

                            <td className="px-6 py-3.5">{b.cylinderSize}</td>
                            <td className="px-6 py-3.5">{b.quantity} cyl</td>
                            <td className="px-6 py-3.5 font-mono text-[10px]">{b.mobileNumber}</td>
                            
                            <td className="px-6 py-3.5">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9px] font-bold ${
                                getStageBadge(b.refillStage || b.status)
                              }`}>
                                {b.refillStage || b.status}
                              </span>
                            </td>

                            <td className="px-6 py-3.5">
                              <SourceBadge source={b.source || (b.bookingChannel === 'App' ? 'MOBILE_APP' : b.bookingChannel === 'Web' ? 'WEBSITE' : undefined)} />
                            </td>

                            <td className="px-6 py-3.5 text-right font-extrabold text-slate-800 dark:text-slate-200">
                              Rs. {b.amount.toLocaleString()}
                            </td>

                            <td className="px-6 py-3.5">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => {
                                    setSelectedBookId(b.id);
                                    setActiveDetailsTab('details');
                                  }}
                                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-[#16A34A] rounded-lg border border-transparent"
                                  title="View Refill Details"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>

                                {b.refillStage === 'Booking Received' && (
                                  <button
                                    onClick={() => handleTransitionStage(b, 'Verification', 'Customer subscription and eligibility check approved.')}
                                    className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-[9px] shadow-sm"
                                  >
                                    Verify
                                  </button>
                                )}

                                {b.refillStage === 'Cylinder Allocated' && (
                                  <button
                                    onClick={() => {
                                      setSelectedBookId(b.id);
                                      setShowDispatchModal(true);
                                    }}
                                    className="px-2 py-1 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded text-[9px] shadow-sm"
                                  >
                                    Dispatch
                                  </button>
                                )}

                                {b.refillStage === 'Out for Delivery' && (
                                  <button
                                    onClick={() => {
                                      setSelectedBookId(b.id);
                                      setShowCompleteDeliveryModal(true);
                                    }}
                                    className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[9px] shadow-sm"
                                  >
                                    Confirm OTP
                                  </button>
                                )}

                                {['Delivered', 'Cancelled'].includes(b.status) ? (
                                  <span className="text-[9px] text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">Archived</span>
                                ) : (
                                  <button
                                    onClick={() => handleCancelBooking(b)}
                                    className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-600 dark:text-rose-400 rounded-lg cursor-pointer"
                                    title="Cancel Refill Request"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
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
                              <span className="font-bold text-xs text-slate-450">
                                No cylinder refill requests found matching current filter guidelines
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
                      Showing page {currentPage} of {totalPages} ({filteredAndSortedBookings.length} total)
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

          {/* RENDER REPORTS MODULE VIEW */}
          {currentViewTab === 'reports' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-6 animate-fade-in ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Refill & Delivery Operations Reports
                  </h3>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase">
                    On-demand report generation matrix
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 font-semibold">
                
                {[
                  { title: "Daily Refill Operations", desc: "Today's refill allocations, dispatches, swaps, and completed payments.", action: "Daily Report" },
                  { title: "Monthly Refill Statements", desc: "Monthly cylinders consumption patterns, volumetric demands, and customer divisions.", action: "Monthly Report" },
                  { title: "Delivery & Crew Performance", desc: "Delivery success rates, reschedule limits, and driver trip logs.", action: "Logistics Report" },
                  { title: "Revenue & billing Statements", desc: "Refill prices, delivery charges, discounts applied, and wallet/CoD audits.", action: "Revenue Ledger" }
                ].map((rep, idx) => (
                  <div key={idx} className={`p-4 rounded-xl border flex flex-col justify-between ${
                    isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'
                  }`}>
                    <div>
                      <span className={`block font-bold text-[12px] ${isDarkMode ? 'text-slate-200' : 'text-slate-805'}`}>
                        {rep.title}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">{rep.desc}</p>
                    </div>
                    
                    <button
                      onClick={() => {
                        alert(`Report Generated: Simulated ${rep.action} downloading to desktop.`);
                        logAction("Refill Management", "GENERATE_REPORT", `Generated refill metrics summary: ${rep.action}`);
                      }}
                      className="mt-6 w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                ))}

              </div>

            </div>
          )}

          {/* RENDER INVENTORY STOCKS & CYLINDER CATALOG VIEW */}
          {currentViewTab === 'inventory' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-6 animate-fade-in ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Cylinder Models & Pricing Catalog
                  </h3>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase">
                    Admin Managed Cylinder Models (Auto-syncs to Mobile App & Website)
                  </span>
                </div>
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setProdForm({ name: '', size: '14.2kg', price: 1499, deliveryCharge: 40, description: '', features: '', imageUrl: '' });
                    setShowProductModal(true);
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Cylinder Model</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 font-semibold mb-6">
                <div className={`p-5 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                  <span className="text-slate-400 text-[10px]">TOTAL CYLINDER MODELS IN CATALOG</span>
                  <span className="text-xl font-black text-indigo-600 mt-1.5 block">{cylinderProducts.length} models</span>
                  <span className="text-[9px] text-slate-400 block mt-1">
                    {cylinderProducts.length > 0 ? cylinderProducts.map(p => p.size || p.name).join(' | ') : 'Live Database Catalog'}
                  </span>
                </div>

                <div className={`p-5 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                  <span className="text-slate-400 text-[10px]">ALLOCATED IN TRANSIT</span>
                  <span className="text-xl font-black text-amber-600 mt-1.5 block">
                    {bookings.filter(b => b.status === 'Out for Delivery' || b.status === 'In Transit' || b.status === 'Dispatched').length} units
                  </span>
                  <span className="text-[9px] text-slate-400 block mt-1">On delivery routes today</span>
                </div>

                <div className={`p-5 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                  <span className="text-slate-400 text-[10px]">CYLINDERS SWAPPED & DELIVERED</span>
                  <span className="text-xl font-black text-emerald-600 mt-1.5 block">
                    {bookings.filter(b => b.status === 'Delivered' || b.status === 'Completed').length} units
                  </span>
                  <span className="text-[9px] text-slate-400 block mt-1">Collected and refilled</span>
                </div>
              </div>

              {/* CYLINDER PRODUCTS CATALOG TABLE */}
              <div className="overflow-x-auto rounded-xl border border-slate-200/60 dark:border-slate-800">
                <table className="w-full text-left text-xs font-semibold">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200/60 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-3">Photo / Image</th>
                      <th className="px-4 py-3">Cylinder Model Name</th>
                      <th className="px-4 py-3">Capacity / Size</th>
                      <th className="px-4 py-3">Refill Price</th>
                      <th className="px-4 py-3">Delivery Fee</th>
                      <th className="px-4 py-3">Features & Notes</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {cylinderProducts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-slate-400 text-xs font-medium">
                          No cylinder models found in database catalog. Click "+ Add Cylinder Model" to create one.
                        </td>
                      </tr>
                    ) : (
                      cylinderProducts.map((p, idx) => (
                      <tr key={p.id || idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="px-4 py-2">
                          <div className="w-10 h-10 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden p-1">
                            {p.imageUrl && (p.imageUrl.startsWith('data:image') || p.imageUrl.startsWith('http') || p.imageUrl.startsWith('blob:')) ? (
                              <img src={p.imageUrl} alt={p.name} className="max-h-full max-w-full object-contain" />
                            ) : (
                              <Flame className="h-5 w-5 text-emerald-600" />
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <Flame className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>{p.name}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded-md text-[11px]">
                            {p.size}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-extrabold text-emerald-600 dark:text-emerald-400">
                          ₹{p.price}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          ₹{p.deliveryCharge || 40}
                        </td>
                        <td className="px-4 py-3 text-slate-500 max-w-xs truncate">
                          {p.description || p.features || 'EcoFuel Cylinder'}
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            onClick={() => {
                              setEditingProduct(p);
                              setProdForm({
                                name: p.name || '',
                                size: p.size || '14.2kg',
                                price: p.price || 1499,
                                deliveryCharge: p.deliveryCharge || 40,
                                description: p.description || '',
                                features: p.features || '',
                                imageUrl: p.imageUrl || '',
                              });
                              setShowProductModal(true);
                            }}
                            className="px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300 font-bold text-[11px] rounded-lg border border-indigo-200/50"
                          >
                            Edit Model
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete cylinder model ${p.name}?`)) {
                                adminApi.deleteCylinderProduct(p.id).catch(() => {});
                                setCylinderProducts(prev => prev.filter(item => item.id !== p.id));
                                triggerToast(`Deleted ${p.name} from catalog`);
                              }
                            }}
                            className="px-2 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-[11px] rounded-lg border border-rose-200/50"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* RENDER AUTOMATION RULES VIEW */}
          {currentViewTab === 'automation' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-6 animate-fade-in ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Refill Automation Rules
                  </h3>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase">
                    Auto-assignment & notification controls
                  </span>
                </div>
              </div>

              <div className="max-w-md divide-y divide-slate-150 dark:divide-slate-800 font-bold text-xs">
                
                {[
                  { label: "Automatic Driver Allocation", desc: "Auto-assign closest delivery agent on dispatch approval." },
                  { label: "Auto Notification Alert Engine", desc: "Dispatch SMS/WhatsApp/Emails automatically on booking updates." },
                  { label: "Refill Stock Availability Auto-Check", desc: "Instantly cross-check warehouse balances before approving requests." },
                  { label: "Wallet Auto-Debit Clearance", desc: "Clear payments instantly from advance deposit wallets." }
                ].map((rule, idx) => (
                  <div key={idx} className="flex items-center justify-between py-4">
                    <div>
                      <span className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{rule.label}</span>
                      <p className="text-[9px] text-slate-400 font-medium mt-0.5 leading-normal">{rule.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#16A34A]"></div>
                    </label>
                  </div>
                ))}

              </div>

            </div>
          )}

        </div>
      )}

      {/* SCHEDULE DISPATCH MODAL */}
      {showDispatchModal && selectedBooking && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-md rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Schedule Refill Dispatch
              </span>
              <button onClick={() => setShowDispatchModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAssignDelivery} className="p-5 space-y-4 font-semibold text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Delivery Driver</label>
                  <select
                    value={selectedDriverId}
                    onChange={(e) => setSelectedDriverId(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {drivers.map(d => <option key={d.id} value={d.id}>{d.name} ({d.status})</option>)}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Dispatch Fleet Vehicle</label>
                  <select
                    value={selectedVehicleId}
                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {vehicles.map(v => <option key={v.id} value={v.id}>{v.plateNumber} ({v.type})</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Delivery Route Details *</label>
                <input
                  type="text"
                  required
                  value={deliveryRouteInput}
                  onChange={(e) => setDeliveryRouteInput(e.target.value)}
                  placeholder="e.g. Lekki Phase 1 Residential Circle B"
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowDispatchModal(false)}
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

      {/* COMPLETE DELIVERY MODAL */}
      {showCompleteDeliveryModal && selectedBooking && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-md rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Complete Swap Refill delivery
              </span>
              <button onClick={() => setShowCompleteDeliveryModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCompleteDelivery} className="p-5 space-y-4 font-semibold text-xs">
              
              <div className="bg-amber-50/30 border border-amber-100 p-3 rounded-xl text-[10px] font-semibold text-slate-700 dark:text-slate-350 leading-relaxed">
                OTP security token has been sent to customer: <span className="font-mono text-indigo-650 font-bold">{selectedBooking.otp}</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Enter Security OTP Code *</label>
                <input
                  type="text"
                  required
                  placeholder="4-digit OTP"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Empty Cylinders Collected *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={emptyCollectedInput}
                    onChange={(e) => setEmptyCollectedInput(Number(e.target.value))}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Filled Cylinders Swapped *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={filledDeliveredInput}
                    onChange={(e) => setFilledDeliveredInput(Number(e.target.value))}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Customer Signature Capture (Full Name) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Halima Yusuf"
                  value={deliverySignatureInput}
                  onChange={(e) => setDeliverySignatureInput(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Delivery Notes & Remarks</label>
                <textarea
                  rows={2}
                  value={deliveryRemarksInput}
                  onChange={(e) => setDeliveryRemarksInput(e.target.value)}
                  placeholder="Optional delivery details..."
                  className={`w-full p-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCompleteDeliveryModal(false)}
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
                  Complete Delivery
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {showRecordPaymentModal && selectedBooking && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-sm rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Record Refill Payment
              </span>
              <button onClick={() => setShowRecordPaymentModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="p-5 space-y-4 font-semibold text-xs">
              <div className="bg-emerald-50/20 border border-emerald-100 p-3 rounded-xl text-[10px] text-slate-700 dark:text-slate-300">
                Amount Owed: <span className="text-[#16A34A] font-extrabold">Rs. {selectedBooking.amount}</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Payment Gateway / Mode</label>
                <select
                  value={paymentModeInput}
                  onChange={(e) => setPaymentModeInput(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Corporate Account Clearing">Corporate Account Clearing</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Reference ID / Reference *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. REF-UPI-33211"
                  value={paymentRefInput}
                  onChange={(e) => setPaymentRefInput(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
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
                  className="px-4.5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-xl text-[10px]"
                >
                  Clear Payment
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* CREATE WALK-IN REFILL MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-xl rounded-2xl border shadow-xl overflow-hidden animate-scale-in max-h-[90vh] flex flex-col ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Create Cylinder Refill Request
              </span>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRefill} className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                
                {formError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl flex items-start gap-2.5 font-semibold text-[10px]">
                    <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Subscriber Details
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 font-semibold text-xs">
                      <label className="text-slate-500">Customer ID Reference *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. CUST-9021"
                        value={formCustId}
                        onChange={(e) => setFormCustId(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5 font-semibold text-xs">
                      <label className="text-slate-500">Booking Channel</label>
                      <select
                        value={formChannel}
                        onChange={(e) => setFormChannel(e.target.value as any)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <option value="Admin">Admin Portal</option>
                        <option value="Phone">Phone Call Helpline</option>
                        <option value="Web">Web Dashboard</option>
                        <option value="App">Mobile App</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Cylinder Specifications
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 font-semibold text-xs">
                      <label className="text-slate-500">Cylinder Size Capacity</label>
                      <select
                        value={formCylCapacity}
                        onChange={(e) => setFormCylCapacity(e.target.value as any)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <option value="Small (10kg)">Small (10kg)</option>
                        <option value="Medium (20kg)">Medium (20kg)</option>
                        <option value="Large (50kg)">Large (50kg)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5 font-semibold text-xs">
                      <label className="text-slate-500">Quantity of cylinders *</label>
                      <input
                        type="number"
                        required
                        min={1}
                        max={10}
                        value={formQty}
                        onChange={(e) => setFormQty(Number(e.target.value))}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 font-semibold text-xs">
                  <label className="text-slate-500">Refill Remarks & Special Instructions</label>
                  <textarea
                    rows={3}
                    placeholder="Type details such as delivery slots, access gates, or cylinder swapping notes..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className={`w-full p-3 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  />
                </div>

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
                  Submit Booking
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ADD CYLINDER PRODUCT MODEL MODAL */}
      {showProductModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="px-5 py-4 bg-slate-50 dark:bg-slate-850 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-emerald-600" />
                <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                  {editingProduct ? 'Edit Cylinder Model' : 'Add New Cylinder Model'}
                </h3>
              </div>
              <button onClick={() => { setShowProductModal(false); setEditingProduct(null); }} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              if (!prodForm.name || !prodForm.price) return alert("Please fill model name and price");
              const prodData = {
                id: editingProduct ? editingProduct.id : `cyl-${prodForm.size.toLowerCase().replace(/[^a-z0-9]/g, '') || 'custom'}`,
                name: prodForm.name,
                size: prodForm.size,
                price: Number(prodForm.price),
                deliveryCharge: Number(prodForm.deliveryCharge || 40),
                description: prodForm.description || 'EcoFuel Cylinder',
                features: prodForm.features || 'Bio-CNG EcoFuel',
                imageUrl: prodForm.imageUrl || '',
                available: true
              };
              try {
                if (editingProduct) {
                  await adminApi.updateCylinderProduct(editingProduct.id, prodData);
                  triggerToast(`Updated ${prodData.name} model & image!`);
                } else {
                  await adminApi.createCylinderProduct(prodData);
                  triggerToast(`Added ${prodData.name} (₹${prodData.price}) to catalog!`);
                }
                // Re-fetch from backend so image is confirmed saved and persists after refresh
                adminApi.getCylinders().then(data => {
                  if (Array.isArray(data)) setCylinderProducts(data);
                }).catch(() => {
                  // Fallback: optimistic update if re-fetch fails
                  if (editingProduct) {
                    setCylinderProducts(prev => prev.map(item => item.id === editingProduct.id ? prodData : item));
                  } else {
                    setCylinderProducts(prev => [...prev, prodData]);
                  }
                });
              } catch (err: any) {
                const msg = err?.message || 'Failed to save cylinder product. Please try again.';
                alert(`Save failed: ${msg}`);
                return;
              }
              setShowProductModal(false);
              setEditingProduct(null);
            }} className="p-5 space-y-4 overflow-y-auto">
              
              {/* Cylinder Image Upload */}
              <div className="space-y-2 font-semibold text-xs">
                <label className="text-slate-500 block">Cylinder Photo / Image (Local Upload / URL)</label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden p-1 shrink-0">
                    {prodForm.imageUrl ? (
                      <img src={prodForm.imageUrl} alt="Preview" className="max-h-full max-w-full object-contain" />
                    ) : (
                      <Flame className="h-8 w-8 text-emerald-600" />
                    )}
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <label className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all">
                      <Upload className="h-4 w-4 text-[#16A34A]" />
                      <span>Upload Photo from Computer / Device</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            // Read base64 for instant local preview
                            const reader = new FileReader();
                            reader.onload = async (ev) => {
                              const base64Url = ev.target?.result as string;
                              if (base64Url) {
                                // Show preview immediately
                                setProdForm(prev => ({ ...prev, imageUrl: base64Url }));
                                // Try to upload to server for a persistent URL
                                try {
                                  const serverUrl = await adminApi.uploadCylinderImage(file);
                                  setProdForm(prev => ({ ...prev, imageUrl: serverUrl }));
                                  triggerToast('Cylinder photo uploaded successfully!');
                                } catch {
                                  // Server upload unavailable — base64 preview is already set, proceed silently
                                  triggerToast('Photo selected (base64 mode — restart backend to persist URL)');
                                }
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                    <input
                      type="text"
                      placeholder="Or paste online image URL..."
                      value={prodForm.imageUrl || ''}
                      onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                      className="w-full px-3 py-1.5 border rounded-xl text-xs focus:outline-none bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 font-semibold text-xs">
                <label className="text-slate-500">Model Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5 KG EcoFuel / 14.2 KG EcoFuel"
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 font-semibold text-xs">
                  <label className="text-slate-500">Capacity Size *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 5kg, 14.2kg, 19kg"
                    value={prodForm.size}
                    onChange={(e) => setProdForm({ ...prodForm, size: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl focus:outline-none bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5 font-semibold text-xs">
                  <label className="text-slate-500">Refill Price (₹) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 1499"
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-xl focus:outline-none bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5 font-semibold text-xs">
                <label className="text-slate-500">Delivery Fee (₹)</label>
                <input
                  type="number"
                  placeholder="Default: 40"
                  value={prodForm.deliveryCharge}
                  onChange={(e) => setProdForm({ ...prodForm, deliveryCharge: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
                />
              </div>

              <div className="space-y-1.5 font-semibold text-xs">
                <label className="text-slate-500">Description & Target Users</label>
                <input
                  type="text"
                  placeholder="e.g. Perfect for medium families"
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
                />
              </div>

              <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-850 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0 -mx-5 -mb-5 mt-4">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 border font-bold rounded-xl text-xs border-slate-200 text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md"
                >
                  Save Cylinder Model
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
