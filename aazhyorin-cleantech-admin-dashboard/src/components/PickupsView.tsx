import React, { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { adminApi } from '../utils/api';
import { dedupeById, generateReferenceId } from '../utils/helpers';
import { PickupRequest, Customer, Transaction } from '../types';
import SourceBadge from './SourceBadge';

import { 
  Truck, 
  Plus, 
  User, 
  Calendar, 
  Check, 
  MapPin, 
  Scale, 
  AlertTriangle, 
  Navigation, 
  Sparkles,
  IndianRupee,
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Download,
  Coins,
  Layers,
  History,
  FileSpreadsheet,
  Building,
  UserCheck,
  Search,
  Filter,
  ArrowUpRight,
  Clock,
  ShieldCheck,
  Trash2,
  RotateCcw,
  Sun,
  Moon,
  Eye,
  X,
  FileText,
  Paperclip,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { savePickups, logAction, saveCustomers } from '../data/mockData';

export default function PickupsView() {
  // Theme state
  const isDarkMode = false;

  // Core Entity Database States
  const [pickups, setPickups] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);

  useEffect(() => {
    adminApi.getPickups().then(data => setPickups(dedupeById(data))).catch(() => {});
    adminApi.getCustomers().then(data => setCustomers(dedupeById(data))).catch(() => {});
    adminApi.getDrivers().then(data => setDrivers(dedupeById(data))).catch(() => {});
    adminApi.getVehicles().then(data => setVehicles(dedupeById(data))).catch(() => {});
  }, []);

  // Navigation states
  const [currentViewTab, setCurrentViewTab] = useState<'pickups' | 'reports' | 'recycling' | 'rewards'>('pickups');
  const [selectedPickupId, setSelectedPickupId] = useState<string | null>(null);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'details' | 'customer' | 'assignment' | 'execution' | 'payment' | 'recycling' | 'timeline' | 'communication'>('details');

  // Search & Multi-Filter States
  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');

  // Pagination & Sorting States
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<string>('scheduledDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const itemsPerPage = 8;

  const formatCollectionId = (pickup: any, index?: number) => {
    if (!pickup) return '';
    if (pickup.pickupNumber && String(pickup.pickupNumber).startsWith('AAZ-COL-')) {
      return pickup.pickupNumber;
    }
    if (pickup.id && String(pickup.id).startsWith('AAZ-COL-')) {
      return pickup.id;
    }
    const idx = (typeof index === 'number' ? index : 0) + 1;
    return `AAZ-COL-${String(idx).padStart(4, '0')}`;
  };

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);

  // Walk-in Collection Form states
  const [formCustId, setFormCustId] = useState('');
  const [formAlternateMobile, setFormAlternateMobile] = useState('');
  const [formCategory, setFormCategory] = useState<PickupRequest['plasticCategory']>('PET Bottles');
  const [formEstWeight, setFormEstWeight] = useState<number>(10);
  const [formBags, setFormBags] = useState<number>(1);
  const [formMethod, setFormMethod] = useState('Curbside');
  const [formCondition, setFormCondition] = useState<PickupRequest['plasticCondition']>('Clean & Dry');
  const [formSegregated, setFormSegregated] = useState<boolean>(true);
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formDate, setFormDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [formSlot, setFormSlot] = useState('08:00 AM - 11:00 AM');

  // Dispatch / Schedule Form states
  const [scheduleDateInput, setScheduleDateInput] = useState('');
  const [scheduleSlotInput, setScheduleSlotInput] = useState('08:00 AM - 11:00 AM');
  const [scheduleDriverId, setScheduleDriverId] = useState('DRV-101');
  const [scheduleVehicleId, setScheduleVehicleId] = useState('VEH-101');
  const [schedulePriority, setSchedulePriority] = useState<PickupRequest['collectionPriority']>('Medium');

  // Interactive scale simulator states (for completion modal)
  const [scaleTared, setScaleTared] = useState(false);
  const [scaleStabilized, setScaleStabilized] = useState(true);
  const [scaleReading, setScaleReading] = useState(15.0);
  const [verifyActualWeight, setVerifyActualWeight] = useState<number>(15.0);
  const [photoBeforeChecked, setPhotoBeforeChecked] = useState(true);
  const [photoAfterChecked, setPhotoAfterChecked] = useState(true);
  const [execRemarksInput, setExecRemarksInput] = useState('');
  const [custSignatureInput, setCustSignatureInput] = useState('');

  // Payment states
  const [payMethodInput, setPayMethodInput] = useState<PickupRequest['paymentMethod']>('Wallet');
  const [payRefInput, setPayRefInput] = useState('');

  // Recycling states
  const [recyclingBatchInput, setRecyclingBatchInput] = useState('');
  const [recyclingCenterInput, setRecyclingCenterInput] = useState('Aazhyor Recycling Base VI');
  const [recyclingStageInput, setRecyclingStageInput] = useState<PickupRequest['recyclingStage']>('Awaiting Sorting');

  // Attachment upload states
  const [attachmentNameInput, setAttachmentNameInput] = useState('');
  const [attachmentTypeInput, setAttachmentTypeInput] = useState<'Image' | 'Video' | 'Audio' | 'Document'>('Image');

  // Communication message states
  const [commTypeInput, setCommTypeInput] = useState<'Call' | 'Email' | 'SMS' | 'WhatsApp' | 'Internal Note'>('Internal Note');
  const [commMsgInput, setCommMsgInput] = useState('');

  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const [currentAdmin, setCurrentAdmin] = useState<any>({ name: 'Admin', role: 'Super Admin' });
  useEffect(() => {
    adminApi.getCurrentUser().then(setCurrentAdmin).catch(() => {});
  }, []);

  const activeSearchTerm = useMemo(() => {
    return localSearch.trim().toLowerCase();
  }, [localSearch]);

  // Rate card matrix (per Kg based on category)
  const rateCard: Record<string, { rate: number; label: string }> = {
    'PET Bottles': { rate: 150, label: 'Polyethylene Terephthalate (#1)' },
    'HDPE': { rate: 180, label: 'High-Density Polyethylene (#2)' },
    'LDPE': { rate: 120, label: 'Low-Density Polyethylene (#4)' },
    'PVC': { rate: 100, label: 'Polyvinyl Chloride (#3)' },
    'PP': { rate: 140, label: 'Polypropylene (#5)' },
    'PS': { rate: 80, label: 'Polystyrene (#6)' },
    'Mixed Plastic': { rate: 90, label: 'Mixed Clean Polymers' },
    'Plastic Containers': { rate: 130, label: 'Rigid Plastic Containers' },
    'Plastic Packaging': { rate: 110, label: 'Flexible Packaging Film' },
    'Industrial Plastic Waste': { rate: 220, label: 'Heavy Duty Scrap' },
    'Agricultural Plastic': { rate: 90, label: 'Greenhouse & Silage Films' },
    'Others': { rate: 70, label: 'Unclassified Recyclables' }
  };

  // Compute metrics
  const stats = useMemo(() => {
    const total = pickups.length;
    const pending = pickups.filter(p => p.status === 'Pending').length;
    const scheduled = pickups.filter(p => p.status === 'Scheduled').length;
    const inProgress = pickups.filter(p => p.status === 'In Progress').length;
    const completed = pickups.filter(p => p.status === 'Completed').length;
    const cancelled = pickups.filter(p => p.status === 'Cancelled').length;

    // Total weight and payout value
    const totalWeight = pickups.reduce((sum, p) => sum + (p.actualWeight || p.estimatedWeight || 0), 0);
    const totalPayout = pickups.reduce((sum, p) => sum + (p.totalCost || 0), 0);

    const activeExecutives = drivers.filter(d => d.status === 'Online').length;
    const todayCollections = pickups.filter(p => p.scheduledDate === '2026-07-18').length;

    return {
      total,
      pending,
      scheduled,
      inProgress,
      completed,
      cancelled,
      totalWeight: Math.round(totalWeight),
      totalPayout: Math.round(totalPayout),
      activeExecutives,
      todayCollections
    };
  }, [pickups, drivers]);

  // Filtered & Sorted Collection list
  const filteredAndSortedCollections = useMemo(() => {
    let result = pickups.map(p => {
      const cust = customers.find(c => c.id === p.customerId);
      return {
        ...p,
        customerType: p.customerType || cust?.customerType || 'Domestic',
        mobileNumber: p.mobileNumber || p.mobileNumber || cust?.phone || 'N/A',
        email: p.email || cust?.email || 'N/A',
        address: cust?.address || p.address || 'N/A'
      };
    }).filter(p => {
      const searchStr = activeSearchTerm;
      const matchesSearch = !searchStr || 
        p.id.toLowerCase().includes(searchStr) ||
        p.customerId.toLowerCase().includes(searchStr) ||
        p.customerName.toLowerCase().includes(searchStr) ||
        p.mobileNumber.toLowerCase().includes(searchStr);

      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesCategory = categoryFilter === 'All' || p.plasticCategory === categoryFilter || p.wasteCategory === categoryFilter;
      const matchesType = typeFilter === 'All' || p.customerType === typeFilter;
      const matchesPriority = priorityFilter === 'All' || p.collectionPriority === priorityFilter;

      const srcNorm = (p.source || '').toUpperCase();
      let matchesSource = true;
      if (sourceFilter === 'Website') {
        matchesSource = srcNorm === 'WEBSITE' || srcNorm === 'WEB';
      } else if (sourceFilter === 'Mobile App') {
        matchesSource = srcNorm === 'MOBILE_APP' || srcNorm === 'APP';
      }

      return matchesSearch && matchesStatus && matchesCategory && matchesType && matchesPriority && matchesSource;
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
  }, [pickups, customers, activeSearchTerm, statusFilter, categoryFilter, typeFilter, priorityFilter, sourceFilter, sortBy, sortOrder]);

  // Sliced collections
  const paginatedCollections = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedCollections.slice(start, start + itemsPerPage);
  }, [filteredAndSortedCollections, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedCollections.length / itemsPerPage);

  const selectedCollection = useMemo(() => {
    if (!selectedPickupId) return null;
    const coreP = pickups.find(p => p.id === selectedPickupId);
    if (!coreP) return null;

    const cust = customers.find(c => c.id === coreP.customerId);
    const driver = drivers.find(d => d.id === coreP.assignedDriverId);
    const vehicle = vehicles.find(v => v.id === coreP.assignedVehicleId);

    return {
      ...coreP,
      customerType: coreP.customerType || cust?.customerType || 'Domestic',
      mobileNumber: coreP.mobileNumber || cust?.phone || 'N/A',
      email: coreP.email || cust?.email || 'N/A',
      doorNo: coreP.doorNo || cust?.doorNo || '',
      street: coreP.street || cust?.street || '',
      landmark: coreP.landmark || cust?.landmark || '',
      city: coreP.city || cust?.city || 'N/A',
      district: coreP.district || cust?.district || 'N/A',
      state: coreP.state || cust?.state || 'N/A',
      pincode: coreP.pincode || cust?.pincode || 'N/A',
      assignedDriverName: driver?.name || 'Unassigned',
      assignedVehiclePlate: vehicle?.plateNumber || 'Pending',
      rewardPointsBalance: cust?.rewardPoints || 0,
      totalPlasticCollectedHistory: 245.0,
      outstandingPayments: cust?.outstandingPayments || 0,
      notes: cust?.notes || 'No customer notes saved.'
    };
  }, [pickups, selectedPickupId, customers, drivers, vehicles]);

  // Simulate Timeline & Push WhatsApp logs
  const pushTimelineAndNotify = (pickup: PickupRequest, action: string, remarks: string) => {
    const updated = pickups.map(p => {
      if (p.id === pickup.id) {
        const timeLog = p.timeline || [];
        const newTimeLog = [
          ...timeLog,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action,
            remarks
          }
        ];
        return { ...p, timeline: newTimeLog };
      }
      return p;
    });

    setPickups(updated);
    savePickups(updated);

    // Simulate WhatsApp alert log
    const alertUpdated = updated.find(p => p.id === pickup.id);
    if (alertUpdated) {
      const comms = alertUpdated.communicationLog || [];
      const newComms = [
        ...comms,
        {
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          user: "Notification Engine",
          type: "WhatsApp" as const,
          message: `Auto-alert sent: "Plastic pickup request ${pickup.id} updated with action '${action}'. Status details: ${remarks}"`
        }
      ];
      const secondUpdated = updated.map(p => {
        if (p.id === pickup.id) {
          return { ...p, communicationLog: newComms };
        }
        return p;
      });
      setPickups(secondUpdated);
      savePickups(secondUpdated);
    }
  };

  const handleTransitionStatus = (pickup: PickupRequest, nextStatus: PickupRequest['status'], logRemarks: string = '') => {
    const updated = pickups.map(p => {
      if (p.id === pickup.id) {
        const timelineList = p.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: nextStatus,
            remarks: logRemarks || `Collection request status updated to ${nextStatus}`
          }
        ];
        return {
          ...p,
          status: nextStatus,
          timeline: newTimeline
        };
      }
      return p;
    });

    setPickups(updated);
    savePickups(updated);
    logAction('Plastic Collection', 'UPDATE_STATUS', `Transitioned collection ${pickup.id} to status ${nextStatus}`);
    
    const targetPickup = updated.find(p => p.id === pickup.id);
    if (targetPickup) {
      pushTimelineAndNotify(targetPickup, `Status: ${nextStatus}`, `Collection progressed to ${nextStatus}.`);
    }

    triggerToast(`Status updated to ${nextStatus}`);
  };

  // Submit new collection request
  const handleSaveCollection = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const targetCust = customers.find(c => c.id === formCustId);
    if (!targetCust) {
      setFormError('Validation Error: Active customer ID not found in database.');
      return;
    }

    if (formEstWeight <= 0) {
      setFormError('Validation Error: Estimated weight must be greater than zero.');
      return;
    }

    // Duplicate request prevention (check if customer has another request submitted today)
    const duplicateExists = pickups.some(p => 
      p.customerId === formCustId && 
      p.scheduledDate === formDate &&
      ['Pending', 'Scheduled', 'Assigned', 'In Progress'].includes(p.status)
    );
    if (duplicateExists) {
      setFormError('Duplicate Blocker: A collection request is already scheduled for this customer on the selected date.');
      return;
    }

    const priceKg = rateCard[formCategory]?.rate || 100;
    const newId = `PICK-${Math.floor(1000 + Math.random() * 9000)}`;

    const newRequest: PickupRequest = {
      id: newId,
      customerId: formCustId,
      customerName: targetCust.name,
      address: targetCust.address,
      area: targetCust.area || 'Lekki Sector',
      wasteCategory: formCategory,
      plasticCategory: formCategory,
      estimatedWeight: formEstWeight,
      scheduledDate: formDate,
      scheduledSlot: formSlot,
      status: 'Pending',
      pricePerKg: priceKg,
      customerType: targetCust.customerType,
      mobileNumber: targetCust.phone,
      email: targetCust.email,
      doorNo: targetCust.doorNo || '',
      street: targetCust.street || '',
      landmark: targetCust.landmark || '',
      city: targetCust.city || 'Lagos',
      district: targetCust.district || 'Lekki',
      state: targetCust.state || 'Lagos State',
      pincode: targetCust.pincode || '101211',
      numberOfBags: formBags,
      collectionMethod: formMethod,
      plasticCondition: formCondition,
      segregated: formSegregated,
      payoutStatus: 'Pending',
      timeline: [
        {
          user: currentAdmin.name,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'Request Created',
          remarks: `Collection request logged via Admin Panel. Notes: ${formNotes}`
        }
      ],
      communicationLog: [
        {
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          user: currentAdmin.name,
          type: 'Internal Note',
          message: 'Plastic collection request created.'
        }
      ]
    };

    const updatedList = [newRequest, ...pickups];
    setPickups(updatedList);
    savePickups(updatedList);

    logAction('Plastic Collection', 'CREATE_REQUEST', `Created plastic collection request ${newId} for ${targetCust.name}`);
    triggerToast(`Request ${newId} submitted successfully!`);
    
    pushTimelineAndNotify(newRequest, "Notification: Request Submitted", `Your plastic collection request ${newId} is received.`);

    setShowAddModal(false);
  };

  // Schedule Collection Dispatch
  const handleScheduleCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollection) return;

    const driverObj = drivers.find(d => d.id === scheduleDriverId);
    const vehicleObj = vehicles.find(v => v.id === scheduleVehicleId);

    const updated = pickups.map(p => {
      if (p.id === selectedCollection.id) {
        const timelineList = p.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Scheduled',
            remarks: `Scheduled collection for ${scheduleDateInput} Slot ${scheduleSlotInput}. Assigned crew: Executive ${driverObj?.name} and Fleet Vehicle ${vehicleObj?.plateNumber}`
          }
        ];

        return {
          ...p,
          status: 'Scheduled' as const,
          scheduledDate: scheduleDateInput,
          scheduledSlot: scheduleSlotInput,
          assignedDriverId: scheduleDriverId,
          assignedVehicleId: scheduleVehicleId,
          assignedExecutive: driverObj?.name,
          collectionPriority: schedulePriority,
          timeline: newTimeline
        };
      }
      return p;
    });

    setPickups(updated);
    savePickups(updated);
    logAction('Plastic Collection', 'SCHEDULE_COLLECTION', `Scheduled collection route for request ${selectedCollection.id}`);
    
    const targetPickup = updated.find(p => p.id === selectedCollection.id);
    if (targetPickup) {
      pushTimelineAndNotify(targetPickup, "Notification: Collection Scheduled", `Collection route scheduled for ${scheduleDateInput}. Executive: ${driverObj?.name}`);
    }

    triggerToast("Collection route scheduled!");
    setShowScheduleModal(false);
  };

  // Weight Verification & Complete Collection (Digital Scale simulation)
  const handleCompleteCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollection) return;

    if (verifyActualWeight <= 0) {
      alert("Invalid Weight: Actual weight verified must be greater than zero Kg.");
      return;
    }

    const priceKg = selectedCollection.pricePerKg || 100;
    const valuePlastic = verifyActualWeight * priceKg;
    const bonusInc = selectedCollection.customerType === 'Commercial' ? 1000 : 200;
    const payoutTotal = valuePlastic + bonusInc;
    const certCode = `CERT-PL-${Math.floor(100000 + Math.random() * 900000)}`;
    const batchCode = `BATCH-PL-${Math.floor(1000 + Math.random() * 9000)}`;
    const points = Math.round(verifyActualWeight * 10);

    const updated = pickups.map(p => {
      if (p.id === selectedCollection.id) {
        const timelineList = p.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Weight Recorded',
            remarks: `Recorded actual scale weight: ${verifyActualWeight} kg. Number of bags collected: ${p.numberOfBags || 1}`
          },
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Payment Completed',
            remarks: `Processed payment of Rs. ${payoutTotal} (Base: Rs. ${valuePlastic} + Bonus: Rs. ${bonusInc}). Paid via Wallet.`
          },
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Collection Closed',
            remarks: `Collection request marked as Completed. Swaps complete. Green certificate: ${certCode}. Remarks: ${execRemarksInput}`
          }
        ];

        return {
          ...p,
          status: 'Completed' as const,
          actualWeight: verifyActualWeight,
          completedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          totalCost: payoutTotal,
          payoutStatus: 'Approved' as const,
          signatureCaptured: custSignatureInput,
          plasticValue: valuePlastic,
          bonusIncentive: bonusInc,
          paymentMethod: 'Wallet' as const,
          paymentStatus: 'Paid' as const,
          transactionReference: `TXN-PG-${Math.floor(100000 + Math.random() * 900000)}`,
          greenCertificateNumber: certCode,
          batchNumber: batchCode,
          recyclingCenter: recyclingCenterInput,
          recyclingStage: 'Awaiting Sorting' as const,
          recycledQuantity: verifyActualWeight,
          rewardPointsEarned: points,
          timeline: newTimeline
        };
      }
      return p;
    });

    setPickups(updated);
    savePickups(updated);

    // Update customer's reward points and outstanding ledger
    const targetCust = customers.find(c => c.id === selectedCollection.customerId);
    if (targetCust) {
      const updatedCustomers = customers.map(c => {
        if (c.id === targetCust.id) {
          return {
            ...c,
            rewardPoints: (c.rewardPoints || 0) + points,
            greenWalletBalance: (c.greenWalletBalance || 0) + payoutTotal
          };
        }
        return c;
      });
      setCustomers(updatedCustomers);
      saveCustomers(updatedCustomers);
    }

    logAction('Plastic Collection', 'COMPLETE_COLLECTION', `Completed plastic collection ${selectedCollection.id}. Payout: Rs. ${payoutTotal}`);
    
    const targetPickup = updated.find(p => p.id === selectedCollection.id);
    if (targetPickup) {
      pushTimelineAndNotify(targetPickup, "Notification: Collection Completed", `Collection request ${selectedCollection.id} completed. Weight: ${verifyActualWeight} kg. Wallet credited Rs. ${payoutTotal}`);
    }

    triggerToast("Collection successfully completed!");
    setShowVerifyModal(false);
  };

  // Record manual payment payout
  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollection || !payRefInput.trim()) return;

    const updated = pickups.map(p => {
      if (p.id === selectedCollection.id) {
        const timelineList = p.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Payment Completed',
            remarks: `Recorded incentive payout of Rs. ${p.totalCost} via ${payMethodInput}. Ref: ${payRefInput}`
          }
        ];
        return {
          ...p,
          paymentStatus: 'Paid' as const,
          paymentMethod: payMethodInput,
          transactionReference: payRefInput,
          timeline: newTimeline
        };
      }
      return p;
    });

    setPickups(updated);
    savePickups(updated);
    logAction('Plastic Collection', 'RECORD_PAYMENT', `Recorded payment payout for collection ${selectedCollection.id}`);

    const targetPickup = updated.find(p => p.id === selectedCollection.id);
    if (targetPickup) {
      pushTimelineAndNotify(targetPickup, "Notification: Payment Processed", `Incentive payment of Rs. ${selectedCollection.totalCost} processed via ${payMethodInput}`);
    }

    triggerToast("Payment recorded successfully!");
  };

  // Update recycling facilities details
  const handleUpdateRecycling = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollection || !recyclingBatchInput.trim()) return;

    const updated = pickups.map(p => {
      if (p.id === selectedCollection.id) {
        const timelineList = p.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Recycling Updated',
            remarks: `Recycling batch state updated to ${recyclingStageInput} at center ${recyclingCenterInput}. Batch ID: ${recyclingBatchInput}`
          }
        ];

        return {
          ...p,
          batchNumber: recyclingBatchInput,
          recyclingCenter: recyclingCenterInput,
          recyclingStage: recyclingStageInput,
          dispatchDate: new Date().toISOString().split('T')[0],
          timeline: newTimeline
        };
      }
      return p;
    });

    setPickups(updated);
    savePickups(updated);
    logAction('Plastic Collection', 'UPDATE_RECYCLING', `Updated recycling processing info for batch ${recyclingBatchInput}`);
    triggerToast("Recycling details updated!");
  };

  // Cancel Collection Request
  const handleCancelCollection = (pickup: PickupRequest) => {
    if (!confirm(`Are you sure you want to cancel collection request ${pickup.id}?`)) return;

    const updated = pickups.map(p => {
      if (p.id === pickup.id) {
        const timelineList = p.timeline || [];
        const newTimeline = [
          ...timelineList,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Cancelled',
            remarks: "Collection request cancelled by administrator."
          }
        ];
        return {
          ...p,
          status: 'Cancelled' as const,
          payoutStatus: 'Rejected' as const,
          timeline: newTimeline
        };
      }
      return p;
    });

    setPickups(updated);
    savePickups(updated);
    logAction('Plastic Collection', 'CANCEL_REQUEST', `Cancelled collection request ${pickup.id}`);
    triggerToast("Collection request cancelled.", "error");
  };

  // Delete collection request
  const handleDeleteCollection = (pickup: PickupRequest) => {
    if (!confirm(`CAUTION: Are you absolutely sure you want to delete collection record ${pickup.id}?`)) return;

    const updated = pickups.filter(p => p.id !== pickup.id);
    setPickups(updated);
    savePickups(updated);
    logAction('Plastic Collection', 'DELETE_REQUEST', `Deleted collection request ${pickup.id}`);
    triggerToast("Collection record deleted.", "error");
    setSelectedPickupId(null);
  };

  // Add attachment
  const handleAddAttachment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollection || !attachmentNameInput.trim()) return;

    const updated = pickups.map(p => {
      if (p.id === selectedCollection.id) {
        const fileList = p.attachments || [];
        const newFileList = [
          ...fileList,
          {
            name: attachmentNameInput,
            type: attachmentTypeInput,
            url: "#",
            uploadedAt: new Date().toISOString().split('T')[0]
          }
        ];
        return { ...p, attachments: newFileList };
      }
      return p;
    });

    setPickups(updated);
    savePickups(updated);
    triggerToast("Attachment uploaded!");
    setAttachmentNameInput('');
  };

  // Save communication note
  const handleAddCommLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollection || !commMsgInput.trim()) return;

    const updated = pickups.map(p => {
      if (p.id === selectedCollection.id) {
        const logList = p.communicationLog || [];
        const newLogList = [
          ...logList,
          {
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            user: currentAdmin.name,
            type: commTypeInput,
            message: commMsgInput
          }
        ];
        return { ...p, communicationLog: newLogList };
      }
      return p;
    });

    setPickups(updated);
    savePickups(updated);
    triggerToast("Communication log updated!");
    setCommMsgInput('');
  };

  // EXPORTS
  const handleExportCSV = () => {
    let headers = 'ID,Customer ID,Name,Type,Plastic Category,Est Weight,Actual Weight,Status,Payment,Scheduled Date\n';
    let rows = filteredAndSortedCollections.map(p => 
      `"${p.id}","${p.customerId}","${p.customerName}","${p.customerType}","${p.plasticCategory || p.wasteCategory}","${p.estimatedWeight}","${p.actualWeight || ''}","${p.status}","${p.paymentStatus || 'Pending'}","${p.scheduledDate}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `collections_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('Plastic Collection', 'EXPORT_CSV', 'Exported plastic collection listings to CSV sheet');
  };

  const handleExportExcel = () => {
    let tabSeparated = 'Collection ID\tCustomer ID\tName\tType\tCategory\tEst Weight\tActual Weight\tStatus\tPayment Status\tDate Scheduled\n';
    filteredAndSortedCollections.forEach(p => {
      tabSeparated += `${p.id}\t${p.customerId}\t${p.customerName}\t${p.customerType}\t${p.plasticCategory || p.wasteCategory}\t${p.estimatedWeight}\t${p.actualWeight || ''}\t${p.status}\t${p.paymentStatus || 'Pending'}\t${p.scheduledDate}\n`;
    });

    const blob = new Blob([tabSeparated], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `collections_export_${new Date().toISOString().split('T')[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('Plastic Collection', 'EXPORT_EXCEL', 'Exported collection matrix to XLS spreadsheet');
  };

  const handlePrintCollectionSlip = () => {
    if (!selectedCollection) return;
    const displayRefId = (selectedCollection.pickupNumber && selectedCollection.pickupNumber.startsWith('AZR-'))
      ? selectedCollection.pickupNumber
      : (selectedCollection.id && selectedCollection.id.startsWith('AZR-'))
        ? selectedCollection.id
        : generateReferenceId('PP');

    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Aazhyorin Cleantech Hub", 20, 20);
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("Plastic Waste Collection Slip & Payout Invoice", 20, 30);
    doc.line(20, 35, 190, 35);

    doc.setFont("helvetica", "bold");
    doc.text("Collection Information:", 20, 45);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Collection ID: ${displayRefId}`, 20, 55);
    doc.text(`Request Date: ${selectedCollection.scheduledDate}`, 20, 63);
    doc.text(`Category: ${selectedCollection.plasticCategory || selectedCollection.wasteCategory}`, 20, 71);
    doc.text(`Customer Name: ${selectedCollection.customerName} (${selectedCollection.customerType})`, 20, 79);
    doc.text(`Mobile Phone: ${selectedCollection.mobileNumber}`, 20, 87);
    doc.text(`Address Coordinates: ${selectedCollection.address}`, 20, 95);

    doc.setFont("helvetica", "bold");
    doc.text("Verified Weight & Payout:", 20, 115);
    doc.setFont("helvetica", "normal");
    doc.text(`Estimated weight: ${selectedCollection.estimatedWeight} Kg`, 20, 125);
    doc.text(`Actual weight: ${selectedCollection.actualWeight || 'Unweighed'} Kg`, 20, 133);
    doc.text(`Rate per Kg: Rs. ${selectedCollection.pricePerKg}`, 20, 141);
    doc.text(`Total Payout Cost: Rs. ${selectedCollection.totalCost || 0}`, 20, 149);
    doc.text(`Reward Points: ${selectedCollection.rewardPointsEarned || 0} pts`, 20, 157);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.text(`Generated on: ${new Date().toLocaleString()} | Operations officer: ${currentAdmin.name}`, 20, 260);

    doc.save(`collection_slip_${displayRefId}.pdf`);
    logAction('Plastic Collection', 'PRINT_SLIP', `Downloaded plastic collection slip PDF for request ${displayRefId}`);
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
    setFormAlternateMobile('');
    setFormCategory('PET Bottles');
    setFormEstWeight(10);
    setFormBags(1);
    setFormMethod('Curbside');
    setFormCondition('Clean & Dry');
    setFormSegregated(true);
    setFormNotes('');
    setFormError(null);
    setShowAddModal(true);
  };

  const getStatusBadge = (stat: PickupRequest['status']) => {
    switch (stat) {
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-250';
      case 'Pending':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Scheduled':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'In Progress':
        return 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse-slow';
      default:
        return 'bg-slate-50 text-slate-655 border-slate-200';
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
            Plastic Collection & Recycling Operations
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
            evacuate polymer wastes, schedule route collections, verify digital scale weights, credit wallets, and route batches to recycling centers.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {selectedPickupId && (
            <button
              onClick={() => setSelectedPickupId(null)}
              className={`px-3 py-2 rounded-xl border font-bold text-[10px] flex items-center gap-2 transition-all ${
                isDarkMode ? 'border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Back to Directory</span>
            </button>
          )}


          {!selectedPickupId && (
            <button
              onClick={handleOpenAdd}
              className="bg-[#16A34A] hover:bg-[#15803d] text-white px-4 py-2.5 rounded-xl font-bold text-[10px] flex items-center justify-center gap-2 shadow-md transition-all w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Create Collection Request</span>
            </button>
          )}
        </div>
      </div>

      {/* MODULE MAIN TABS */}
      {!selectedPickupId && (
        <div className="flex border-b border-slate-200/60 dark:border-slate-800 pb-px">
          {(['pickups', 'reports', 'recycling', 'rewards'] as const).map(tab => (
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
              {tab === 'pickups' ? 'Collections Directory' : tab === 'reports' ? 'Operational Reports' : tab === 'recycling' ? 'Recycling facilities' : 'Rewards Ledger'}
            </button>
          ))}
        </div>
      )}

      {/* COMPONENT TAB SCREENS */}
      {selectedCollection ? (
        // ==========================================
        // COLLECTION DETAILS TABS VIEW
        // ==========================================
        <div className="space-y-6 animate-fade-in font-sans">
          
          {/* PROFILE SUMMARY BAR */}
          <div className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl flex items-center justify-center bg-green-50 text-[#16A34A]">
                <Truck className="h-8 w-8 animate-bounce-slow" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Collection request {formatCollectionId(selectedCollection)}
                  </h3>
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                    selectedCollection.customerType === 'Commercial' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-green-50 text-[#16A34A] border-green-200'
                  }`}>
                    {selectedCollection.customerType}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1 font-mono font-bold">
                  Cust ID: {selectedCollection.customerId} | Name: {selectedCollection.customerName}
                </span>
                <span className="text-[10px] text-indigo-650 font-bold block mt-0.5">
                  Category: {selectedCollection.plasticCategory || selectedCollection.wasteCategory}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <SourceBadge source={selectedCollection.source} />
              <span className={`px-3 py-1.5 rounded-full border text-[10px] font-bold ${getStatusBadge(selectedCollection.status)}`}>
                State: {selectedCollection.status}
              </span>
              
              <button
                onClick={handlePrintCollectionSlip}
                className={`px-3 py-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                  isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Collection Slip</span>
              </button>
            </div>
          </div>

          {/* TAB HEADERS */}
          <div className="flex border-b border-slate-200/60 dark:border-slate-800 overflow-x-auto pb-px">
            {(['details', 'customer', 'assignment', 'execution', 'payment', 'recycling', 'timeline', 'communication'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveDetailsTab(tab)}
                className={`px-5 py-3.5 border-b-2 font-bold text-[11px] capitalize tracking-wide transition-all shrink-0 ${
                  activeDetailsTab === tab 
                    ? 'border-[#16A34A] text-[#16A34A] font-extrabold' 
                    : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-400 hover:text-slate-655'
                }`}
              >
                {tab === 'communication' ? 'WhatsApp Comms' : tab}
              </button>
            ))}
          </div>

          {/* DETAIL TABS CONTENT */}
          <div className={`p-6 rounded-2xl border shadow-sm min-h-[300px] ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            {/* DETAILS TAB */}
            {activeDetailsTab === 'details' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-semibold">
                
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Request Specifications
                  </span>
                  
                  <div className="grid grid-cols-2 gap-y-3 text-slate-655 dark:text-slate-350">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Category</span>
                      <span>{selectedCollection.plasticCategory || selectedCollection.wasteCategory}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Estimated Weight</span>
                      <span>{selectedCollection.estimatedWeight} Kg</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Number of bags</span>
                      <span>{selectedCollection.numberOfBags || 1} bag(s)</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Collection method</span>
                      <span>{selectedCollection.collectionMethod || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Resin code rate</span>
                      <span>Rs. {selectedCollection.pricePerKg} / Kg</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Segment check</span>
                      <span>{selectedCollection.segregated ? 'Segregated Polymers' : 'Mixed Wastes'}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Logistics Coordinates
                  </span>
                  
                  <div className="grid grid-cols-2 gap-y-3 text-slate-655 dark:text-slate-350">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Door / Plot no</span>
                      <span>{selectedCollection.doorNo || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Street</span>
                      <span>{selectedCollection.street || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Landmark</span>
                      <span>{selectedCollection.landmark || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Locality Area</span>
                      <span>{selectedCollection.area}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">City</span>
                      <span>{selectedCollection.city}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">PIN Code</span>
                      <span>{selectedCollection.pincode}</span>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* CUSTOMER PROFILE CONTEXT TAB */}
            {activeDetailsTab === 'customer' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Customer account parameters & reward ledger
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">TOTAL RECLAIMED</span>
                    <span className="text-base font-black mt-1 block text-emerald-600">
                      {selectedCollection.totalPlasticCollectedHistory} Kg
                    </span>
                  </div>
                  
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">LOYALTY LEVEL</span>
                    <span className="text-base font-black mt-1 block text-indigo-650">
                      {selectedCollection.loyaltyLevel || 'Gold Level'}
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">REWARD POINTS</span>
                    <span className="text-base font-black mt-1 block text-amber-500">
                      {selectedCollection.rewardPointsBalance} pts
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">OUTSTANDING PAYMENTS</span>
                    <span className="text-base font-black mt-1 block">
                      Rs. {selectedCollection.outstandingPayments}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Admin customer notes</span>
                  <p className="text-[10px] font-medium text-slate-500 mt-1 italic">
                    "{selectedCollection.notes}"
                  </p>
                </div>

              </div>
            )}

            {/* SCHEDULING & ASSIGNMENT TAB */}
            {activeDetailsTab === 'assignment' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Collection dispatch routing & truck assignment
                </span>

                <form onSubmit={handleScheduleCollection} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  
                  <div className="space-y-1.5">
                    <label className="text-slate-500">Collection Date *</label>
                    <input
                      type="date"
                      required
                      value={scheduleDateInput}
                      onChange={(e) => setScheduleDateInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Time Slot</label>
                    <select
                      value={scheduleSlotInput}
                      onChange={(e) => setScheduleSlotInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                      }`}
                    >
                      <option value="08:00 AM - 11:00 AM">08:00 AM - 11:00 AM</option>
                      <option value="11:00 AM - 02:00 PM">11:00 AM - 02:00 PM</option>
                      <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Collection Executive *</label>
                    <select
                      value={scheduleDriverId}
                      onChange={(e) => setScheduleDriverId(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                      }`}
                    >
                      {drivers.map(d => (
                        <option key={d.id} value={d.id}>{d.name} ({d.status})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Dispatch Truck Vehicle *</label>
                    <select
                      value={scheduleVehicleId}
                      onChange={(e) => setScheduleVehicleId(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                      }`}
                    >
                      {vehicles.map(v => (
                        <option key={v.id} value={v.id}>{v.plateNumber} ({v.type})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Collection Priority</label>
                    <select
                      value={schedulePriority}
                      onChange={(e) => setSchedulePriority(e.target.value as any)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-755'
                      }`}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Emergency">Emergency</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={['Completed', 'Cancelled'].includes(selectedCollection.status)}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-sm transition-all"
                    >
                      Schedule Dispatch
                    </button>
                  </div>

                </form>

                <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-400 block text-[9px]">ASSIGNED EXECUTIVE</span>
                    <span className="text-[12px] font-bold">{selectedCollection.assignedExecutive || 'Unassigned'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px]">ASSIGNED VEHICLE</span>
                    <span className="text-[12px] font-bold">{selectedCollection.assignedVehiclePlate || 'Unassigned'}</span>
                  </div>
                </div>

              </div>
            )}

            {/* WEIGHT VERIFICATION & EXECUTION TAB */}
            {activeDetailsTab === 'execution' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Collection execution, scale calibration & verify actual weight
                </span>

                {selectedCollection.status !== 'Completed' && selectedCollection.status !== 'Cancelled' ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* Scale Calibration simulator */}
                    <div className="p-4 rounded-xl border space-y-4">
                      <span className="text-slate-400 text-[9px] block">DIGITAL SCALE VERIFICATION</span>
                      
                      <div className="p-4 bg-slate-900 text-green-400 rounded-xl font-mono text-center relative border border-slate-800">
                        <span className="text-[9px] text-green-500/50 absolute top-1 left-2">SCALE READY</span>
                        <div className="text-2xl font-black">{scaleReading.toFixed(1)} Kg</div>
                        <span className="text-[8px] text-green-500/30 block mt-1">
                          {scaleStabilized ? 'STABLE' : 'CALIBRATING'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => setScaleReading(0)}
                          className="py-1 bg-slate-700 text-white rounded text-[8px] font-bold"
                        >
                          Tare scale
                        </button>
                        <button
                          onClick={() => {
                            setScaleStabilized(false);
                            setTimeout(() => {
                              setScaleReading(selectedCollection.estimatedWeight + (Math.random() * 5));
                              setScaleStabilized(true);
                            }, 1000);
                          }}
                          className="py-1 bg-slate-700 text-white rounded text-[8px] font-bold"
                        >
                          Weigh bags
                        </button>
                        <button
                          onClick={() => setVerifyActualWeight(scaleReading)}
                          className="py-1 bg-[#16A34A] text-white rounded text-[8px] font-bold"
                        >
                          Lock weight
                        </button>
                      </div>
                    </div>

                    <form onSubmit={handleCompleteCollection} className="md:col-span-2 grid grid-cols-2 gap-4 text-xs">
                      
                      <div className="space-y-1.5">
                        <label className="text-slate-500">Actual Weight Verified (Kg) *</label>
                        <input
                          type="number"
                          required
                          min={0.1}
                          step={0.1}
                          value={verifyActualWeight}
                          onChange={(e) => setVerifyActualWeight(Number(e.target.value))}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-slate-500">Customer Signature verification *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Alaric Sterling"
                          value={custSignatureInput}
                          onChange={(e) => setCustSignatureInput(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>

                      <div className="col-span-2 space-y-3">
                        <label className="text-slate-500 block">Verification photos check</label>
                        <div className="flex flex-wrap gap-4 text-[10px]">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              id="photoBefore"
                              checked={photoBeforeChecked}
                              onChange={(e) => setPhotoBeforeChecked(e.target.checked)}
                              className="h-3.5 w-3.5 text-green-600"
                            />
                            <label htmlFor="photoBefore">Before collection photo attached</label>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              id="photoAfter"
                              checked={photoAfterChecked}
                              onChange={(e) => setPhotoAfterChecked(e.target.checked)}
                              className="h-3.5 w-3.5 text-green-600"
                            />
                            <label htmlFor="photoAfter">After collection photo attached</label>
                          </div>
                        </div>
                      </div>

                      <div className="col-span-2 space-y-1.5">
                        <label className="text-slate-500">Remarks & Special observations</label>
                        <input
                          type="text"
                          placeholder="Type details such as moisture level, sorting checks..."
                          value={execRemarksInput}
                          onChange={(e) => setExecRemarksInput(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>

                      <div className="col-span-2 flex justify-between items-center pt-2">
                        {selectedCollection.status === 'Scheduled' && (
                          <button
                            type="button"
                            onClick={() => handleTransitionStatus(selectedCollection, 'In Progress', 'Crew dispatched out en route.')}
                            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-[10px]"
                          >
                            Start Collection route
                          </button>
                        )}

                        <button
                          type="submit"
                          disabled={selectedCollection.status !== 'In Progress'}
                          className="px-6 py-2 bg-[#16A34A] hover:bg-[#15803d] disabled:bg-slate-350 text-white font-bold rounded-xl text-[10px] ml-auto"
                        >
                          Clear weight & Complete Collection
                        </button>
                      </div>

                    </form>

                  </div>
                ) : (
                  <div className="p-4 bg-slate-50 dark:bg-slate-850 border rounded-xl grid grid-cols-2 gap-4 text-[10px]">
                    <div>Actual weight: {selectedCollection.actualWeight} Kg</div>
                    <div>Signature collected: "{selectedCollection.signatureCaptured}"</div>
                    <div>Time completed: {selectedCollection.completedAt}</div>
                    <div>Remarks: {selectedCollection.deliveryRemarks || 'Collection swap complete.'}</div>
                  </div>
                )}

              </div>
            )}

            {/* PAYMENT TAB */}
            {activeDetailsTab === 'payment' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Incentive Payout calculation & green Wallet statements
                </span>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  <div className="md:col-span-2 space-y-4">
                    <span className="text-[9px] uppercase text-slate-400 block">Ledger statement breakdown</span>
                    
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-655 dark:text-slate-300">
                      <div className="flex justify-between py-2">
                        <span>Base Plastic Value (Rs. {selectedCollection.pricePerKg} / Kg * {(selectedCollection.actualWeight || selectedCollection.estimatedWeight).toFixed(1)} Kg)</span>
                        <span>Rs. {(selectedCollection.plasticValue || (selectedCollection.pricePerKg * (selectedCollection.actualWeight || selectedCollection.estimatedWeight))).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span>Clean segregation bonus bonus</span>
                        <span>Rs. {selectedCollection.bonusIncentive || 200}</span>
                      </div>
                      <div className="flex justify-between py-2.5 font-extrabold text-[12px] text-slate-850 dark:text-white border-t border-slate-200 dark:border-slate-800">
                        <span>Total Green Wallet Credit payout</span>
                        <span>Rs. {(selectedCollection.totalCost || ((selectedCollection.pricePerKg * (selectedCollection.actualWeight || selectedCollection.estimatedWeight)) + 200)).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
                    isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-150 bg-slate-50'
                  }`}>
                    <div>
                      <span className="text-slate-400 text-[9px] block">PAYMENT STATE</span>
                      <span className={`text-base font-black mt-1 block ${
                        selectedCollection.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-rose-600 animate-pulse'
                      }`}>
                        {selectedCollection.paymentStatus === 'Paid' ? 'Paid & Credited' : 'Awaiting scale verification'}
                      </span>
                    </div>

                    {selectedCollection.paymentStatus === 'Paid' ? (
                      <div className="mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-800 space-y-2 text-[10px]">
                        <div>Mode: {selectedCollection.paymentMethod}</div>
                        <div className="truncate font-mono">Gateway Ref: {selectedCollection.transactionReference}</div>
                        <div>Certificate: {selectedCollection.greenCertificateNumber}</div>
                        <div>Reward Points: +{selectedCollection.rewardPointsEarned} pts</div>
                      </div>
                    ) : (
                      <form onSubmit={handleRecordPayment} className="mt-4 space-y-2 text-[10px]">
                        <label className="text-slate-500">Record Payout reference *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. REF-UPI-992211"
                          value={payRefInput}
                          onChange={(e) => setPayRefInput(e.target.value)}
                          className={`w-full px-2 py-1.5 border rounded-lg focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                        <button
                          type="submit"
                          className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold"
                        >
                          Clear Payout
                        </button>
                      </form>
                    )}
                  </div>

                </div>

              </div>
            )}

            {/* RECYCLING FACILITIES TAB */}
            {activeDetailsTab === 'recycling' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Recycling facilities batch routing & processing stage
                </span>

                <form onSubmit={handleUpdateRecycling} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  
                  <div className="space-y-1.5">
                    <label className="text-slate-500">Recycling Batch ID *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. BATCH-PL-902"
                      value={recyclingBatchInput}
                      onChange={(e) => setRecyclingBatchInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Recycling Processing Center</label>
                    <input
                      type="text"
                      value={recyclingCenterInput}
                      onChange={(e) => setRecyclingCenterInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Processing Stage Status</label>
                    <select
                      value={recyclingStageInput}
                      onChange={(e) => setRecyclingStageInput(e.target.value as any)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                      }`}
                    >
                      <option value="Awaiting Sorting">Awaiting Sorting</option>
                      <option value="Sorted">Sorted</option>
                      <option value="Sent for Recycling">Sent for Recycling</option>
                      <option value="Recycled">Recycled</option>
                      <option value="Disposed">Disposed</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all"
                    >
                      Update Processing Stage
                    </button>
                  </div>

                </form>

                <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-400 block text-[9px]">BATCH ID</span>
                    <span className="text-[12px] font-bold font-mono">{selectedCollection.batchNumber || 'Unbatched'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px]">PROCESSING FACILITY</span>
                    <span className="text-[12px] font-bold">{selectedCollection.recyclingCenter || 'Unassigned'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px]">PROCESSING STAGE</span>
                    <span className="text-[12px] font-bold text-[#16A34A]">{selectedCollection.recyclingStage || 'Awaiting Batching'}</span>
                  </div>
                </div>

              </div>
            )}

            {/* TIMELINE TAB */}
            {activeDetailsTab === 'timeline' && (
              <div className="space-y-6">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Collection request operations timeline audit logs
                </span>

                <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-3.5 space-y-6 font-semibold">
                  {selectedCollection.timeline && selectedCollection.timeline.length > 0 ? (
                    selectedCollection.timeline.map((log, idx) => (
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
                            {log.remarks || 'Workflow stage logged.'}
                          </p>
                          <span className="text-[9px] text-[#16A34A] font-bold block mt-0.5">
                            Operator: {log.user}
                          </span>
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-slate-400">
                      No operational timelines logged.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* SIMULATED COMMUNICATIONS LOG */}
            {activeDetailsTab === 'communication' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                  WhatsApp notification dispatch history
                </span>

                <form onSubmit={handleAddCommLog} className="flex flex-col sm:flex-row items-end gap-3 text-xs">
                  <div className="flex-1 space-y-1.5">
                    <label className="text-slate-500">Communication Message *</label>
                    <input
                      type="text"
                      required
                      placeholder="Type simulated WhatsApp message update..."
                      value={commMsgInput}
                      onChange={(e) => setCommMsgInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Channel</label>
                    <select
                      value={commTypeInput}
                      onChange={(e) => setCommTypeInput(e.target.value as any)}
                      className={`px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                      }`}
                    >
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="SMS">SMS</option>
                      <option value="Email">Email</option>
                      <option value="Internal Note">Internal Note</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl"
                  >
                    Send message
                  </button>
                </form>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {selectedCollection.communicationLog && selectedCollection.communicationLog.length > 0 ? (
                    selectedCollection.communicationLog.map((log, idx) => (
                      <div 
                        key={idx}
                        className={`p-4 rounded-xl border ${
                          isDarkMode ? 'border-slate-850 bg-slate-850/50' : 'border-slate-100 bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-[#16A34A] font-extrabold">{log.type}</span>
                          <span className="text-[9px] text-slate-450">{log.date} at {log.time}</span>
                        </div>
                        <p className={`text-[10px] mt-2 leading-relaxed ${isDarkMode ? 'text-slate-350' : 'text-slate-655'}`}>
                          {log.message}
                        </p>
                        <span className="text-[9px] text-slate-400 block mt-1 font-bold">Author: {log.user}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-400">
                      No communications history logged.
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>

        </div>
      ) : (
        // ==========================================
        // MAIN TABLE DIRECTORIES OR STATS
        // ==========================================
        <div className="space-y-6">
          
          {currentViewTab === 'pickups' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* KPI TILES */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-8 gap-3.5">
                {[
                  { label: "TOTAL PICKUPS", val: stats.total, color: "text-slate-900 dark:text-white" },
                  { label: "PENDING CONFIRM", val: stats.pending, color: "text-blue-600 dark:text-blue-400" },
                  { label: "SCHEDULED collections", val: stats.scheduled, color: "text-indigo-600 dark:text-indigo-400" },
                  { label: "IN PROGRESS", val: stats.inProgress, color: "text-amber-600 dark:text-amber-400 animate-pulse-slow" },
                  { label: "COMPLETED", val: stats.completed, color: "text-emerald-600 dark:text-emerald-400" },
                  { label: "CANCELLED", val: stats.cancelled, color: "text-rose-600 dark:text-rose-400" },
                  { label: "PLASTIC COLLECTED", val: `${stats.totalWeight} Kg`, color: "text-teal-600 dark:text-teal-400" },
                  { label: "PAYOUT COST", val: `Rs. ${stats.totalPayout}`, color: "text-emerald-600 dark:text-emerald-400 font-extrabold" }
                ].map((t, idx) => (
                  <div key={idx} className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
                    isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <span className="text-slate-600 dark:text-slate-300 text-[9px] font-bold block">{t.label}</span>
                    <span className={`text-base font-black mt-1 block ${t.color}`}>{t.val}</span>
                  </div>
                ))}
              </div>

              {/* SEARCH & FILTERS BAR */}
              <div className={`p-4 rounded-2xl border shadow-sm ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="text-[10px] font-extrabold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-3">
                  Live Collection Search & Advanced filters board
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  <div className="relative group col-span-1 sm:col-span-2">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-450 group-focus-within:text-[#16A34A]">
                      <Search className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search ID, customer name, mobile..."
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
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="All">All Collection States</option>
                    <option value="Pending">Pending</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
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
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                    }`}
                  >
                    <option value="All">All Plastic Resin types</option>
                    <option value="PET Bottles">PET Bottles (#1)</option>
                    <option value="HDPE">HDPE (#2)</option>
                    <option value="LDPE">LDPE (#4)</option>
                    <option value="PVC">PVC (#3)</option>
                    <option value="PP">PP (#5)</option>
                    <option value="PS">PS (#6)</option>
                    <option value="Mixed Plastic">Mixed Clean Polymers</option>
                  </select>

                  <select
                    value={priorityFilter}
                    onChange={(e) => {
                      setPriorityFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                    }`}
                  >
                    <option value="All">All Priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Emergency">Emergency</option>
                  </select>
                </div>

                {/* Secondary Filters & Exports */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-800">
                  <div className="flex items-center gap-2 font-bold text-[10px]">
                    <span className="text-slate-400 font-bold">Client types:</span>
                    <select
                      value={typeFilter}
                      onChange={(e) => {
                        setTypeFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                      className={`px-2.5 py-1.5 border rounded-xl ${
                        isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-250 text-slate-750'
                      }`}
                    >
                      <option value="All">All Customers</option>
                      <option value="Domestic">Domestic</option>
                      <option value="Commercial">Commercial</option>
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
                      <span>XLS Export</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* DYNAMIC TRENDS CHART */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Weight Collected Line */}
                <div className={`p-4 rounded-2xl border shadow-sm lg:col-span-2 ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Monthly collection volumes (Kg)</span>
                  <div className="h-28 flex items-end">
                    <svg viewBox="0 0 400 100" className="w-full h-full overflow-visible">
                      <path d="M 10 90 L 90 60 L 170 70 L 250 30 L 330 20 L 390 10" fill="none" stroke="#16A34A" strokeWidth="3" />
                      <circle cx="250" cy="30" r="3.5" fill="#16A34A" />
                      <circle cx="390" cy="10" r="4.5" fill="#16A34A" />
                    </svg>
                  </div>
                  <div className="flex justify-between text-[8px] text-slate-400 font-mono mt-1">
                    <span>APR</span>
                    <span>MAY</span>
                    <span>JUN</span>
                    <span>JUL (TODAY)</span>
                  </div>
                </div>

                {/* Plastic Type bar distribution */}
                <div className={`p-4 rounded-2xl border shadow-sm ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Plastic Type Distribution</span>
                  <div className="h-28 flex flex-col justify-center gap-2 text-[9px] font-bold">
                    <div className="flex justify-between"><span>PET Bottles (#1)</span><span>45%</span></div>
                    <div className="flex justify-between text-indigo-650"><span>HDPE (#2)</span><span>35%</span></div>
                    <div className="flex justify-between text-slate-450"><span>Others</span><span>20%</span></div>
                  </div>
                </div>

                {/* CSAT summary */}
                <div className={`p-4 rounded-2xl border shadow-sm ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Operational yield</span>
                  <div className="h-28 flex flex-col justify-center text-center">
                    <span className="text-[8px] text-slate-400 block">TOTAL INCENTIVES DISTRIBUTED</span>
                    <span className="text-xl font-black text-emerald-600 block mt-1">Rs. {stats.totalPayout.toLocaleString()}</span>
                    <span className="text-[8px] text-[#16A34A] block mt-1 font-bold">+18% points earned</span>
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
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('id')}>Collection ID</th>
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('scheduledDate')}>Date scheduled</th>
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('customerName')}>Customer</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Est Weight</th>
                        <th className="px-6 py-4">Actual Weight</th>
                        <th className="px-6 py-4">Mobile</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Applied From</th>
                        <th className="px-6 py-4 text-right">Incentive</th>
                        <th className="px-6 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-[11px]">
                      {paginatedCollections.length > 0 ? (
                        paginatedCollections.map((p, idx) => (
                          <tr key={p.id} className={`hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors ${
                            isDarkMode ? 'text-slate-350' : 'text-slate-655'
                          }`}>
                            
                            <td className="px-6 py-3.5 font-mono font-bold text-slate-500">{formatCollectionId(p, (currentPage - 1) * itemsPerPage + idx)}</td>
                            <td className="px-6 py-3.5">{p.scheduledDate}</td>
                            
                            <td className="px-6 py-3.5">
                              <div>
                                <span className={`block font-extrabold text-[12px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                                  {p.customerName}
                                </span>
                                <span className="text-[9px] text-slate-400 font-bold block mt-0.5">{p.customerId}</span>
                              </div>
                            </td>

                            <td className="px-6 py-3.5 text-indigo-650">{p.plasticCategory || p.wasteCategory}</td>
                            <td className="px-6 py-3.5">{p.estimatedWeight} Kg</td>
                            <td className="px-6 py-3.5">{p.actualWeight ? `${p.actualWeight} Kg` : 'Unweighed'}</td>
                            <td className="px-6 py-3.5 font-mono text-[10px]">{p.mobileNumber}</td>
                            
                            <td className="px-6 py-3.5">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9px] font-bold ${
                                getStatusBadge(p.status)
                              }`}>
                                {p.status}
                              </span>
                            </td>

                            <td className="px-6 py-3.5">
                              <SourceBadge source={p.source} />
                            </td>

                            <td className="px-6 py-3.5 text-right font-extrabold text-slate-800 dark:text-slate-200">
                              Rs. {(p.totalCost || 0).toLocaleString()}
                            </td>

                            <td className="px-6 py-3.5">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => {
                                    setSelectedPickupId(p.id);
                                    setActiveDetailsTab('details');
                                  }}
                                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-[#16A34A] rounded-lg border border-transparent"
                                  title="View Details"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>

                                {p.status === 'Pending' && (
                                  <button
                                    onClick={() => {
                                      setSelectedPickupId(p.id);
                                      setShowScheduleModal(true);
                                    }}
                                    className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-[9px] shadow-sm animate-pulse-slow"
                                  >
                                    Schedule
                                  </button>
                                )}

                                {p.status === 'Scheduled' && (
                                  <button
                                    onClick={() => handleTransitionStatus(p, 'In Progress', 'Crew en route.')}
                                    className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded text-[9px] shadow-sm"
                                  >
                                    Start Route
                                  </button>
                                )}

                                {p.status === 'In Progress' && (
                                  <button
                                    onClick={() => {
                                      setSelectedPickupId(p.id);
                                      setShowVerifyModal(true);
                                    }}
                                    className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[9px] shadow-sm animate-bounce-slow"
                                  >
                                    Scale weigh
                                  </button>
                                )}

                                {p.status === 'Completed' ? (
                                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Archived</span>
                                ) : (
                                  <button
                                    onClick={() => handleCancelCollection(p)}
                                    className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-650 rounded-lg"
                                    title="Cancel request"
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
                              <AlertTriangle className="h-8 w-8 text-slate-305 animate-pulse" />
                              <span className="font-bold text-xs text-slate-450">
                                No collection requests found matching filters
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
                      Showing page {currentPage} of {totalPages} ({filteredAndSortedCollections.length} total)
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

          {/* OPERATIONAL REPORTS TAB */}
          {currentViewTab === 'reports' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-6 animate-fade-in ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Plastic Collection Operational Reports
                  </h3>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase">
                    On-demand report generation matrix
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 font-semibold">
                {[
                  { title: "Daily Collection Report", desc: "Today's plastic collections, weights, and payout invoices.", action: "Daily Report" },
                  { title: "Monthly Collection statements", desc: "Monthly polymer tonnage, distribution ratios, and customer segments.", action: "Monthly Report" },
                  { title: "Route & Executive Performance", desc: "Collection route speeds, fuel efficiencies, and executive ratings.", action: "Logistics Report" },
                  { title: "Recycling center Dispatch summary", desc: "Batches processed, sorting lines volume, and pelletization yield rates.", action: "Recycling Report" }
                ].map((rep, idx) => (
                  <div key={idx} className={`p-4 rounded-xl border flex flex-col justify-between ${
                    isDarkMode ? 'border-slate-805 bg-slate-850' : 'border-slate-150 bg-slate-50'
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
                        logAction("Plastic Collection", "GENERATE_REPORT", `Generated report sheet: ${rep.action}`);
                      }}
                      className="mt-6 w-full py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* RECYCLING CENTERS TAB */}
          {currentViewTab === 'recycling' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-6 animate-fade-in ${
              isDarkMode ? 'bg-[#151D30] border-[#1E293B]' : 'bg-white border-[#E2E8F0]'
            }`}>
              <div className="flex items-center justify-between border-[#E2E8F0] dark:border-[#1E293B] border-b pb-3">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Processing & Recycling Centers dispatch ledger
                  </h3>
                  <span className="text-[9px] text-[#94A3B8] font-bold block mt-0.5 uppercase">
                    Polymer batch logs
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 font-semibold">
                
                <div className={`p-5 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                  <span className="text-slate-400 text-[10px]">TOTAL BATCHES EN ROUTE</span>
                  <span className="text-xl font-black text-indigo-650 mt-1.5 block">14 batches</span>
                  <span className="text-[9px] text-slate-400 block mt-1">Dispatched to pelletization line</span>
                </div>

                <div className={`p-5 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                  <span className="text-slate-400 text-[10px]">TOTAL TONNAGE RECYCLED</span>
                  <span className="text-xl font-black text-emerald-600 mt-1.5 block">8,920 Tons</span>
                  <span className="text-[9px] text-slate-400 block mt-1">Recycled into reusable industrial pellets</span>
                </div>

                <div className={`p-5 rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                  <span className="text-slate-400 text-[10px]">FACILITIES ONLINE</span>
                  <span className="text-xl font-black text-slate-800 dark:text-white mt-1.5 block">3 Centers</span>
                  <span className="text-[9px] text-slate-400 block mt-1">Lekki Center, Abuja Hub, Kaduna Yard</span>
                </div>

              </div>

            </div>
          )}

          {/* REWARDS LEDGER TAB */}
          {currentViewTab === 'rewards' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-6 animate-fade-in ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Green Rewards & Loyalty program Program
                  </h3>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase">
                    Customer loyalty points dashboard
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-semibold">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-450 uppercase text-[9px]">
                      <th className="py-2.5">Customer Name</th>
                      <th className="py-2.5">Customer Type</th>
                      <th className="py-2.5">Loyalty Tier</th>
                      <th className="py-2.5 text-right">Points Balance</th>
                      <th className="py-2.5 text-right">Wallet Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {customers.map(c => (
                      <tr key={c.id}>
                        <td className="py-3 font-bold">{c.name}</td>
                        <td className="py-3">{c.customerType}</td>
                        <td className="py-3 text-indigo-650">Gold Level</td>
                        <td className="py-3 text-right text-amber-500 font-black">{c.rewardPoints || 0} pts</td>
                        <td className="py-3 text-right text-emerald-600 font-black">Rs. {(c.greenWalletBalance || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          )}

        </div>
      )}

      {/* SCHEDULE COLLECTION MODAL */}
      {showScheduleModal && selectedCollection && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-md rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Schedule Collection route
              </span>
              <button onClick={() => setShowScheduleModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleCollection} className="p-5 space-y-4 font-semibold text-xs">
              
              <div className="space-y-1.5">
                <label className="text-slate-500">Scheduled Date *</label>
                <input
                  type="date"
                  required
                  value={scheduleDateInput}
                  onChange={(e) => setScheduleDateInput(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Collection Time Slot</label>
                <select
                  value={scheduleSlotInput}
                  onChange={(e) => setScheduleSlotInput(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                  }`}
                >
                  <option value="08:00 AM - 11:00 AM">08:00 AM - 11:00 AM</option>
                  <option value="11:00 AM - 02:00 PM">11:00 AM - 02:05 PM</option>
                  <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Executive Assigned *</label>
                  <select
                    value={scheduleDriverId}
                    onChange={(e) => setScheduleDriverId(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                    }`}
                  >
                    {drivers.map(d => (
                      <option key={d.id} value={d.id}>{d.name} ({d.status})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Dispatch Fleet Vehicle *</label>
                  <select
                    value={scheduleVehicleId}
                    onChange={(e) => setScheduleVehicleId(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                    }`}
                  >
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.plateNumber} ({v.type})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Priority</label>
                <select
                  value={schedulePriority}
                  onChange={(e) => setSchedulePriority(e.target.value as any)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-905 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                  }`}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Emergency">Emergency (Express route)</option>
                </select>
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
                  Schedule Dispatch
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* WEIGHT VERIFY MODAL */}
      {showVerifyModal && selectedCollection && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-md rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Digital Scale weight Verification
              </span>
              <button onClick={() => setShowVerifyModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCompleteCollection} className="p-5 space-y-4 font-semibold text-xs">
              
              <div className="p-4 bg-slate-900 text-green-400 rounded-xl font-mono text-center relative border border-slate-800">
                <span className="text-[9px] text-green-500/50 absolute top-1 left-2">SCALE READY</span>
                <div className="text-2xl font-black">{scaleReading.toFixed(1)} Kg</div>
                <span className="text-[8px] text-green-500/30 block mt-1">
                  {scaleStabilized ? 'STABLE' : 'CALIBRATING'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setScaleReading(0)}
                  className="py-1.5 bg-slate-700 text-white rounded text-[8px] font-bold"
                >
                  Tare scale
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScaleStabilized(false);
                    setTimeout(() => {
                      setScaleReading(selectedCollection.estimatedWeight + (Math.random() * 5));
                      setScaleStabilized(true);
                    }, 1000);
                  }}
                  className="py-1.5 bg-slate-700 text-white rounded text-[8px] font-bold"
                >
                  Weigh bags
                </button>
                <button
                  type="button"
                  onClick={() => setVerifyActualWeight(scaleReading)}
                  className="py-1.5 bg-[#16A34A] text-white rounded text-[8px] font-bold"
                >
                  Lock weight
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Actual Weight Verified (Kg) *</label>
                <input
                  type="number"
                  required
                  min={0.1}
                  step={0.1}
                  value={verifyActualWeight}
                  onChange={(e) => setVerifyActualWeight(Number(e.target.value))}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Customer Signature verification *</label>
                <input
                  type="text"
                  required
                  placeholder="Customer signature full name..."
                  value={custSignatureInput}
                  onChange={(e) => setCustSignatureInput(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowVerifyModal(false)}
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
                  Complete Collection
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* CREATE COLLECTION REQUEST MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-xl rounded-2xl border shadow-xl overflow-hidden animate-scale-in max-h-[90vh] flex flex-col ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Create Collection Request
              </span>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCollection} className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                
                {formError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl flex items-start gap-2.5 font-semibold text-[10px]">
                    <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Customer Account Reference
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-semibold text-xs">
                    <div className="space-y-1.5">
                      <label className="text-slate-500">Customer ID Reference *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. CUST-9021"
                        value={formCustId}
                        onChange={(e) => setFormCustId(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Alternate Contact Mobile</label>
                      <input
                        type="text"
                        placeholder="e.g. +234 812 000 1122"
                        value={formAlternateMobile}
                        onChange={(e) => setFormAlternateMobile(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Plastic Wastes details
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-semibold text-xs">
                    <div className="space-y-1.5">
                      <label className="text-slate-500">Resin category type *</label>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value as any)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      >
                        <option value="PET Bottles">PET Bottles (#1)</option>
                        <option value="HDPE">HDPE (#2)</option>
                        <option value="LDPE">LDPE (#4)</option>
                        <option value="PVC">PVC (#3)</option>
                        <option value="PP">PP (#5)</option>
                        <option value="PS">PS (#6)</option>
                        <option value="Mixed Plastic">Mixed Clean Polymers</option>
                        <option value="Plastic Containers">Rigid Containers</option>
                        <option value="Plastic Packaging">Flexible Film</option>
                        <option value="Industrial Plastic Waste">Industrial Scrap</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Estimated Weight (Kg) *</label>
                      <input
                        type="number"
                        required
                        min={0.1}
                        step={0.1}
                        value={formEstWeight}
                        onChange={(e) => setFormEstWeight(Number(e.target.value))}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Number of bags *</label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={formBags}
                        onChange={(e) => setFormBags(Number(e.target.value))}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-semibold text-xs">
                    <div className="space-y-1.5">
                      <label className="text-slate-500">Collection Method</label>
                      <select
                        value={formMethod}
                        onChange={(e) => setFormMethod(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      >
                        <option value="Curbside">Curbside Pickup</option>
                        <option value="Scheduled Truck">Scheduled Logistics Truck</option>
                        <option value="Drop-off">Drop-off Center</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Plastic Condition</label>
                      <select
                        value={formCondition}
                        onChange={(e) => setFormCondition(e.target.value as any)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      >
                        <option value="Clean & Dry">Clean & Dry</option>
                        <option value="Slightly Contaminated">Slightly Contaminated</option>
                        <option value="Dirty / Wet">Dirty / Wet</option>
                      </select>
                    </div>

                    <div className="space-y-4">
                      <label className="text-slate-500 block">Segregation check</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="formSeg"
                          checked={formSegregated}
                          onChange={(e) => setFormSegregated(e.target.checked)}
                          className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                        />
                        <label htmlFor="formSeg" className="text-slate-700 dark:text-slate-300 font-bold">
                          Pre-segregated by customer
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 font-semibold text-xs">
                  <label className="text-slate-500">Refill Remarks & Special instructions</label>
                  <textarea
                    rows={3}
                    placeholder="Enter gate access codes, sorting details, or weight calibrations notes..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className={`w-full p-3 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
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
                  Submit Request
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
