import React, { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { 
  MapPin, 
  Search, 
  Filter, 
  Plus, 
  Trash2, 
  Edit2, 
  Eye, 
  Check, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  TrendingUp, 
  Map, 
  Globe, 
  Building2, 
  Warehouse, 
  Truck, 
  Clock, 
  User, 
  Calendar, 
  AlertTriangle, 
  FileText, 
  RefreshCw, 
  FileSpreadsheet, 
  Layers, 
  Download, 
  ShieldAlert,
  CheckCircle,
  HelpCircle,
  AlertCircle,
  Info,
  Sun,
  Moon,
  Users,
  Settings,
  ShieldCheck,
  DollarSign
} from 'lucide-react';
import { adminApi } from '../utils/api';
import { dedupeById } from '../utils/helpers';
import { getServiceAreas } from '../data/mockData';
import { ServiceArea, UserRole, CylinderBooking, Driver, Customer } from '../types';

interface ServiceAreasViewProps {
  userRole: UserRole;
}

export default function ServiceAreasView({ userRole }: ServiceAreasViewProps) {
  // Theme state
  const isDarkMode = false;

  const recordAudit = async (module: string, action: string, details: string) => {
    try {
      await adminApi.createAuditLog({ module, action, details, timestamp: new Date().toISOString() });
    } catch {
      // ignore
    }
  };

  // Core Entity States
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [bookings, setBookings] = useState<CylinderBooking[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);

  useEffect(() => {
    const loadAreas = async () => {
      try {
        const data = await adminApi.getServiceAreas();
        if (Array.isArray(data)) {
          setAreas(dedupeById(data) as ServiceArea[]);
          localStorage.setItem('aazhyorin_service_areas', JSON.stringify(dedupeById(data)));
          return;
        }
      } catch (err) {
        console.error('Failed to fetch service areas from backend:', err);
      }
      const local = localStorage.getItem('aazhyorin_service_areas');
      if (local) {
        try {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed)) {
            setAreas(parsed);
            return;
          }
        } catch {
          // ignore
        }
      }
      setAreas([]);
    };

    loadAreas();
    adminApi.getCustomers().then(data => setCustomers(dedupeById(data) as Customer[])).catch(() => {});
    adminApi.getBookings().then(data => setBookings(dedupeById(data) as CylinderBooking[])).catch(() => {});
    adminApi.getDrivers().then(data => setDrivers(dedupeById(data) as Driver[])).catch(() => {});
  }, []);

  // Navigation states
  const [currentViewTab, setCurrentViewTab] = useState<'areas' | 'reports' | 'logs'>('areas');
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'details' | 'services' | 'charges' | 'employees' | 'customers' | 'map' | 'schedule' | 'timeline' | 'notifications'>('details');

  // Search & Filter States
  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [managerFilter, setManagerFilter] = useState('All');

  // Pagination & Sorting States
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const itemsPerPage = 8;

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Form Wizard State for creation
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formZone, setFormZone] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCountry, setFormCountry] = useState('India');
  const [formState, setFormState] = useState('Tamil Nadu');
  const [formDistrict, setFormDistrict] = useState('Chennai');
  const [formCity, setFormCity] = useState('Chennai');
  const [formLocality, setFormLocality] = useState('');
  const [formPincode, setFormPincode] = useState('');
  const [formBranch, setFormBranch] = useState('Chennai Central Hub');
  const [formWarehouse, setFormWarehouse] = useState('Guindy Distribution Depot');
  
  // Service switches form state
  const [fNewConn, setFNewConn] = useState(true);
  const [fRefill, setFRefill] = useState(true);
  const [fEmerg, setFEmerg] = useState(true);
  const [fCompl, setFCompl] = useState(true);
  const [fTech, setFTech] = useState(true);
  const [fSafety, setFSafety] = useState(true);
  const [fPlastic, setFPlastic] = useState(true);
  const [fAmc, setFAmc] = useState(false);
  const [fRental, setFRental] = useState(false);
  const [fBulk, setFBulk] = useState(false);

  // Delivery config form state
  const [fCharge, setFCharge] = useState(0);
  const [fEmergCharge, setFEmergCharge] = useState(150);
  const [fMinOrder, setFMinOrder] = useState(800);
  const [fFreeThreshold, setFFreeThreshold] = useState(500);
  const [fMaxDeliveries, setFMaxDeliveries] = useState(100);

  // Assignments form state
  const [formManager, setFormManager] = useState('Tharun Ravi');
  const [formDeliveryExec, setFormDeliveryExec] = useState<string[]>(['DRV-101']);
  const [formTechs, setFormTechs] = useState<string[]>(['Suresh Mani']);

  const [formError, setFormError] = useState<string | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Compute stats metrics
  const stats = useMemo(() => {
    const total = areas.length;
    const active = areas.filter(a => a.status === 'Active').length;
    const inactive = areas.filter(a => a.status === 'Inactive').length;

    // Delivery active zones
    const deliveryZones = areas.filter(a => a.refillDeliveryEnabled || a.deliveryAvailable).length;
    // Plastic active zones
    const plasticZones = areas.filter(a => a.plasticCollectionEnabled).length;
    // Support active zones
    const supportZones = areas.filter(a => a.complaintSupportEnabled).length;

    // Aggregates
    const customersCovered = areas.reduce((sum, a) => sum + ((a.domesticCustCount || 0) + (a.commercialCustCount || 0)), 0);
    
    // Count unique assigned delivery staff
    const assignedExecutives = new Set(areas.flatMap(a => a.assignedDeliveryExecutives || [])).size;
    const assignedTechs = new Set(areas.flatMap(a => a.assignedTechnicians || [])).size;

    return {
      total,
      active,
      inactive,
      deliveryZones,
      plasticZones,
      supportZones,
      customersCovered,
      assignedExecutives,
      assignedTechs
    };
  }, [areas]);

  // Helper to safely normalize pincodesCovered into an array of strings
  const normalizePins = (a: any): string[] => {
    if (!a) return [];
    const val = a.pincodesCovered ?? a.pincodes ?? a.pincode;
    if (Array.isArray(val)) return val.map(String);
    if (typeof val === 'string') return val.split(',').map((s) => s.trim()).filter(Boolean);
    if (val === undefined || val === null) return [];
    return [String(val)];
  };

  // Unique lists for filtering dropdowns
  const uniqueStates = useMemo(() => Array.from(new Set(areas.map(a => a.state).filter(Boolean))), [areas]);
  const uniqueCities = useMemo(() => Array.from(new Set(areas.map(a => a.city).filter(Boolean))), [areas]);
  const uniqueManagers = useMemo(() => Array.from(new Set(areas.map(a => a.assignedManager).filter(Boolean))), [areas]);

  const deliveredBookings = useMemo(() => {
    return bookings.filter(b => b.deliveryDate && b.bookingDate && b.status === 'Delivered');
  }, [bookings]);

  const averageRouteDeliveryTime = useMemo(() => {
    if (deliveredBookings.length === 0) return null;
    const totalHours = deliveredBookings.reduce((sum, booking) => {
      const start = new Date(booking.bookingDate);
      const end = new Date(booking.deliveryDate!);
      const duration = Math.max(0, end.getTime() - start.getTime());
      return sum + duration / 3600000;
    }, 0);
    return totalHours / deliveredBookings.length;
  }, [deliveredBookings]);

  const routeDispatchDelta = useMemo(() => {
    if (averageRouteDeliveryTime === null) return null;
    const baselineHours = 4.0;
    const improvement = Math.max(0, ((baselineHours - averageRouteDeliveryTime) / baselineHours) * 100);
    return improvement;
  }, [averageRouteDeliveryTime]);

  const areaRevenueSplit = useMemo(() => {
    const totals: Record<string, number> = {};
    bookings.forEach(booking => {
      const bucket = booking.area || booking.city || 'Unknown Zone';
      totals[bucket] = (totals[bucket] || 0) + Number(booking.amount || 0);
    });
    return Object.entries(totals)
      .map(([area, revenue]) => ({ area, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 3);
  }, [bookings]);

  // Grid filter & search
  const filteredAreas = useMemo(() => {
    return areas.filter(a => {
      const searchStr = localSearch.trim().toLowerCase();
      const pinStr = (a.pincode || (Array.isArray(a.pincodesCovered) ? a.pincodesCovered.join(' ') : '') || '').toString().toLowerCase();
      const idStr = (a.id || '').toString().toLowerCase();
      const codeStr = (a.code || '').toString().toLowerCase();
      const nameStr = (a.name || '').toString().toLowerCase();
      const cityStr = (a.city || '').toString().toLowerCase();

      const matchesSearch = !searchStr ||
        idStr.includes(searchStr) ||
        codeStr.includes(searchStr) ||
        nameStr.includes(searchStr) ||
        cityStr.includes(searchStr) ||
        pinStr.includes(searchStr);

      const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
      const matchesCity = cityFilter === 'All' || a.city === cityFilter;
      const matchesState = stateFilter === 'All' || a.state === stateFilter;
      const matchesManager = managerFilter === 'All' || a.assignedManager === managerFilter;

      return matchesSearch && matchesStatus && matchesCity && matchesState && matchesManager;
    });
  }, [areas, localSearch, statusFilter, cityFilter, stateFilter, managerFilter]);

  const sortedAreas = useMemo(() => {
    const result = [...filteredAreas];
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
  }, [filteredAreas, sortBy, sortOrder]);

  const paginatedAreas = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedAreas.slice(start, start + itemsPerPage);
  }, [sortedAreas, currentPage]);

  const totalPages = Math.ceil(sortedAreas.length / itemsPerPage);

  const selectedArea = useMemo(() => {
    if (!selectedAreaId) return null;
    return areas.find(a => a.id === selectedAreaId) || null;
  }, [areas, selectedAreaId]);

  // Handle updates to Area
  const saveAreaUpdate = (updatedArea: any, auditType: string, remarks: string) => {
    const updatedTimeline = [
      ...(updatedArea.timeline || []),
      {
        user: 'Admin',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: auditType,
        remarks
      }
    ];

    const finalArea = { ...updatedArea, timeline: updatedTimeline };
    const newList = areas.map((a: any) => a.id === updatedArea.id ? finalArea : a);
    setAreas(newList);
    adminApi.updateServiceArea(updatedArea.id, finalArea).catch(() => {});
    recordAudit('Service Areas', auditType, remarks);
  };

  const handleToggleStatus = (area: ServiceArea) => {
    const nextStatus: ServiceArea['status'] = area.status === 'Active' ? 'Inactive' : 'Active';
    const updated = { ...area, status: nextStatus };
    saveAreaUpdate(updated, nextStatus === 'Active' ? 'Area Activated' : 'Area Deactivated', `Status switched to ${nextStatus}`);
    triggerToast(`Area ${area.code} is now ${nextStatus}`);
  };

  // Submit new area form
  const handleSaveArea = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Unique Checks
    const codeDup = areas.some(a => a.code.toLowerCase() === formCode.toLowerCase().trim());
    if (codeDup) {
      setFormError('Validation Error: Area code must be unique.');
      return;
    }
    const nameDup = areas.some(a => a.name.toLowerCase() === formName.toLowerCase().trim());
    if (nameDup) {
      setFormError('Validation Error: Area name must be unique.');
      return;
    }

    // Service toggled validation (at least one service must be enabled)
    const serviceToggled = fNewConn || fRefill || fEmerg || fCompl || fTech || fSafety || fPlastic;
    if (!serviceToggled) {
      setFormError('Validation Error: At least one service type must be enabled before activation.');
      return;
    }

    // Delivery Executive validation
    if (formDeliveryExec.length === 0) {
      setFormError('Validation Error: At least one delivery executive must be assigned to service operations.');
      return;
    }

    const newId = `AREA-${Math.floor(1000 + Math.random() * 9000)}`;
    const newArea: ServiceArea = {
      id: newId,
      name: formName.trim(),
      code: formCode.trim().toUpperCase(),
      description: formDescription.trim(),
      status: 'Active',
      country: formCountry,
      state: formState,
      district: formDistrict,
      city: formCity,
      locality: formLocality,
      pincode: formPincode,
      assignedBranch: formBranch,
      assignedWarehouse: formWarehouse,
      deliveryAvailable: fRefill,
      cylinderRefillAvailable: fRefill,
      installationAvailable: fNewConn,
      maintenanceServiceAvailable: fTech,
      emergencyServiceAvailable: fEmerg,
      deliveryCharge: fCharge,
      freeDeliveryThreshold: fFreeThreshold,
      estimatedDeliveryTime: "2-4 hours",
      sameDayDelivery: true,
      expressDelivery: fEmerg,
      workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      openingTime: "08:00",
      closingTime: "18:00",
      holidayAvailability: fEmerg,
      createdDate: new Date().toISOString().split('T')[0],
      lastUpdatedBy: 'Admin',
      lastUpdatedDate: new Date().toISOString().split('T')[0],

      zoneName: formZone.trim(),
      pincodesCovered: [formPincode],
      localities: formLocality.split(',').map(s => s.trim()),
      assignedManager: formManager,
      assignedDeliveryExecutives: formDeliveryExec,
      assignedTechnicians: formTechs,
      assignedCollectionExecutives: formDeliveryExec,
      newConnectionsEnabled: fNewConn,
      refillDeliveryEnabled: fRefill,
      emergencyDeliveryEnabled: fEmerg,
      complaintSupportEnabled: fCompl,
      technicianVisitEnabled: fTech,
      safetyInspectionEnabled: fSafety,
      plasticCollectionEnabled: fPlastic,
      amcEnabled: fAmc,
      equipmentRentalEnabled: fRental,
      bulkSupplyEnabled: fBulk,
      emergencyDeliveryCharge: fEmergCharge,
      minimumOrderValue: fMinOrder,
      maxDailyDeliveries: fMaxDeliveries,
      timeSlots: ["08:00 AM – 10:00 AM", "10:00 AM – 12:00 PM", "12:00 PM – 02:00 PM", "02:00 PM – 04:00 PM", "04:00 PM – 06:00 PM"],
      workingHoursStart: "08:00",
      workingHoursEnd: "18:00",
      sundayEmergencyOnly: true,
      domesticCustCount: 0,
      commercialCustCount: 0,
      timeline: [
        {
          user: 'Admin',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'Area Created',
          remarks: `Operational area ${formName} registered and activated successfully.`
        }
      ]
    };

    const newList = [newArea, ...areas];
    setAreas(newList);
    try { localStorage.setItem('aazhyorin_service_areas', JSON.stringify(newList)); } catch (e) {}
    setCurrentPage(1);
    adminApi.createServiceArea(newArea).catch(() => {});

    triggerToast(`Service area ${newArea.code} created successfully!`);
    setShowAddModal(false);
  };

  // Delete Service Area
  const handleDeleteArea = (area: ServiceArea) => {
    if (!confirm(`CAUTION: Are you absolutely sure you want to delete coverage area ${area.name} (${area.code})?`)) return;

    const newList = areas.filter((a: any) => a.id !== area.id);
    setAreas(newList);
    try { localStorage.setItem('aazhyorin_service_areas', JSON.stringify(newList)); } catch (e) {}
    adminApi.deleteServiceArea(area.id).catch(() => {});
    triggerToast("Service area deleted successfully.", "error");
    setSelectedAreaId(null);
  };

  // EXPORTS
  const handleExportCSV = () => {
    const headers = ['ID','Code','Name','Zone','City','District','State','PIN covered','Status','Manager','Delivery Charge'];
    const escapeCsv = (v: any) => {
      const s = v === undefined || v === null ? '' : String(v);
      return '"' + s.replace(/"/g, '""') + '"';
    };

    const rows = sortedAreas.map(a => {
      const fields = [a.id, a.code, a.name, a.zoneName || '', a.city, a.district, a.state, normalizePins(a).join(';'), a.status, a.assignedManager || '', a.deliveryCharge];
      return fields.map(escapeCsv).join(',');
    }).join('\n');

    const blob = new Blob([headers.join(',') + '\n' + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const csvName = 'service_areas_export_' + new Date().toISOString().split('T')[0] + '.csv';
    link.setAttribute('download', csvName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportExcel = () => {
    const headers = ['Area ID','Code','Area Name','Zone Name','City','District','State','PIN Codes','Status','Assigned Manager','Standard charge'];
    const lines = sortedAreas.map(a => {
      return [a.id, a.code, a.name, a.zoneName || '', a.city, a.district, a.state, normalizePins(a).join(','), a.status, a.assignedManager || '', a.deliveryCharge].join('\t');
    });
    const tabSeparated = headers.join('\t') + '\n' + lines.join('\n');

    const blob = new Blob([tabSeparated], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const xlsName = 'service_areas_export_' + new Date().toISOString().split('T')[0] + '.xls';
    link.setAttribute('download', xlsName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = () => {
    if (!selectedArea) return;
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Aazhyorin Cleantech Hub", 20, 20);
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text(`Service Area Coverage Report - ${selectedArea.name} (${selectedArea.code})`, 20, 30);
    doc.line(20, 35, 190, 35);

    doc.setFont("helvetica", "bold");
    doc.text("Coverage Coordinates:", 20, 45);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Operational Zone: ${selectedArea.zoneName || 'N/A'}`, 20, 55);
    doc.text(`PIN codes covered: ${normalizePins(selectedArea).join(', ')}`, 20, 63);
    doc.text(`Localities: ${(selectedArea.localities || [selectedArea.locality]).join(', ')}`, 20, 71);
    doc.text(`Manager: ${selectedArea.assignedManager || 'Unassigned'}`, 20, 79);
    doc.text(`Working hours: ${selectedArea.workingHoursStart || selectedArea.openingTime} to ${selectedArea.workingHoursEnd || selectedArea.closingTime}`, 20, 87);

    doc.setFont("helvetica", "bold");
    doc.text("Service toggles:", 20, 115);
    doc.setFont("helvetica", "normal");
    doc.text(`LPG delivery: ${selectedArea.refillDeliveryEnabled ? 'ENABLED' : 'DISABLED'}`, 20, 125);
    doc.text(`Plastic collection: ${selectedArea.plasticCollectionEnabled ? 'ENABLED' : 'DISABLED'}`, 20, 133);
    doc.text(`Technician visits: ${selectedArea.technicianVisitEnabled ? 'ENABLED' : 'DISABLED'}`, 20, 141);
    doc.text(`Safety inspections: ${selectedArea.safetyInspectionEnabled ? 'ENABLED' : 'DISABLED'}`, 20, 149);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.text(`Generated on: ${new Date().toLocaleString()} | Operations officer: Admin`, 20, 260);

    doc.save(`service_area_${selectedArea.code}.pdf`);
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

  return (
    <div className={`p-6 space-y-6 rounded-3xl transition-all duration-300 font-sans ${
      isDarkMode ? 'bg-[#0B0F19] text-slate-350 min-h-screen border border-slate-800' : 'bg-slate-50 text-slate-600'
    }`}>
      
      {/* Toast alert */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-4 py-3.5 rounded-2xl flex items-center gap-2.5 shadow-lg border text-[11px] font-bold ${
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
            Service Coverage Areas Registry
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
            manage LPG distribution routes, logistics configurations, delivery pricing charges, technician territories, and operations workloads.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {selectedAreaId && (
            <button
              onClick={() => setSelectedAreaId(null)}
              className={`px-3 py-2 rounded-xl border font-bold text-[10px] flex items-center gap-2 transition-all ${
                isDarkMode ? 'border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Back to Registry</span>
            </button>
          )}


          {!selectedAreaId && (
            <button
              onClick={() => {
                setFormName('');
                setFormCode('');
                setFormZone('');
                setFormDescription('');
                setFormLocality('');
                setFormPincode('');
                setFNewConn(true);
                setFRefill(true);
                setFEmerg(true);
                setFCompl(true);
                setFTech(true);
                setFSafety(true);
                setFPlastic(true);
                setFormError(null);
                setShowAddModal(true);
              }}
              className="bg-[#16A34A] hover:bg-[#15803d] text-white px-4 py-2.5 rounded-xl font-bold text-[10px] flex items-center justify-center gap-2 shadow-md transition-all w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Create Service Area</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB SELECTORS */}
      {!selectedAreaId && (
        <div className="flex border-b border-slate-200/60 dark:border-slate-800 pb-px">
          {(['areas', 'reports', 'logs'] as const).map(tab => (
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
              {tab === 'areas' ? 'Coverage Directory' : tab === 'reports' ? 'Operational Reports' : 'System Audit Log'}
            </button>
          ))}
        </div>
      )}

      {/* SELECTED SERVICE AREA DETAIL COMPONENT */}
      {selectedArea ? (
        <div className="space-y-6 animate-fade-in font-sans">
          
          {/* BAR SUMMARY */}
          <div className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl flex items-center justify-center bg-green-50 text-[#16A34A]">
                <MapPin className="h-8 w-8 animate-bounce-slow" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    {selectedArea.name} ({selectedArea.code})
                  </h3>
                  <span className={`px-2.5 py-0.5 text-[9px] font-bold rounded-full border ${
                    selectedArea.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-50 text-slate-655 border-slate-250'
                  }`}>
                    {selectedArea.status}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1 font-mono font-bold">
                  City: {selectedArea.city} | District: {selectedArea.district} | State: {selectedArea.state}
                </span>
                <span className="text-[10px] text-indigo-650 font-bold block mt-0.5">
                  Zone: {selectedArea.zoneName || 'Lekki Sector'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => handleToggleStatus(selectedArea)}
                className={`px-3 py-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                  selectedArea.status === 'Active'
                    ? 'border-amber-200 hover:bg-amber-50 text-amber-700'
                    : 'border-green-200 hover:bg-green-50 text-green-700'
                }`}
              >
                {selectedArea.status === 'Active' ? 'Deactivate Area' : 'Activate Area'}
              </button>

              <button
                onClick={handleDownloadPDF}
                className={`px-3 py-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                  isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>PDF Coverage</span>
              </button>
            </div>
          </div>

          {/* DETAIL TABS HEADER */}
          <div className="flex border-b border-slate-200/60 dark:border-slate-800 overflow-x-auto pb-px">
            {(['details', 'services', 'charges', 'employees', 'customers', 'map', 'schedule', 'timeline'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveDetailsTab(tab)}
                className={`px-5 py-3.5 border-b-2 font-bold text-[11px] capitalize tracking-wide transition-all shrink-0 ${
                  activeDetailsTab === tab 
                    ? 'border-[#16A34A] text-[#16A34A] font-extrabold' 
                    : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-400 hover:text-slate-655'
                }`}
              >
                {tab === 'map' ? 'Interactive Map' : tab}
              </button>
            ))}
          </div>

          {/* DETAIL TABS CONTENT */}
          <div className={`p-6 rounded-2xl border shadow-sm min-h-[300px] ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            {/* DETAILS & COVERAGE */}
            {activeDetailsTab === 'details' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-semibold">
                
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Coverage Specifications
                  </span>

                  <div className="grid grid-cols-2 gap-y-3 text-slate-655 dark:text-slate-350">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Country</span>
                      <span>{selectedArea.country}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">State / Province</span>
                      <span>{selectedArea.state}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">District</span>
                      <span>{selectedArea.district}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">City hub</span>
                      <span>{selectedArea.city}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Branch Assigned</span>
                      <span>{selectedArea.assignedBranch}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Warehouse depot</span>
                      <span>{selectedArea.assignedWarehouse}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Coverage Information Details
                  </span>

                  <div className="space-y-3 text-slate-655 dark:text-slate-350">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">PIN Codes covered</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {normalizePins(selectedArea).map((pin, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] rounded border border-indigo-200">
                            {pin}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Localities coverage</span>
                      <span className="text-xs">{selectedArea.locality}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Villages coverage</span>
                      <span className="text-xs">{(selectedArea.villages || []).join(', ') || 'N/A'}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Landmarks</span>
                      <span className="text-xs">{(selectedArea.landmarks || []).join(', ') || 'N/A'}</span>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* SERVICE CONFIGURATION */}
            {activeDetailsTab === 'services' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Toggle active LPG, Customer and Recycling services
                </span>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-700 dark:text-slate-300">
                  
                  {/* LPG services */}
                  <div className="space-y-3">
                    <span className="text-[9px] text-slate-450 uppercase block font-bold">LPG Services</span>
                    
                    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                      <span>New LPG Connections Setup</span>
                      <input
                        type="checkbox"
                        checked={selectedArea.newConnectionsEnabled}
                        onChange={(e) => {
                          const updated = { ...selectedArea, newConnectionsEnabled: e.target.checked };
                          saveAreaUpdate(updated, 'Service Config Changed', `New LPG connection service toggled to ${e.target.checked}`);
                        }}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                      <span>LPG Refill Swaps delivery</span>
                      <input
                        type="checkbox"
                        checked={selectedArea.refillDeliveryEnabled}
                        onChange={(e) => {
                          const updated = { ...selectedArea, refillDeliveryEnabled: e.target.checked };
                          saveAreaUpdate(updated, 'Service Config Changed', `Refill swap delivery service toggled to ${e.target.checked}`);
                        }}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                      <span>Emergency Express LPG delivery</span>
                      <input
                        type="checkbox"
                        checked={selectedArea.emergencyDeliveryEnabled}
                        onChange={(e) => {
                          const updated = { ...selectedArea, emergencyDeliveryEnabled: e.target.checked };
                          saveAreaUpdate(updated, 'Service Config Changed', `Emergency delivery service toggled to ${e.target.checked}`);
                        }}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                    </div>
                  </div>

                  {/* Customer support services */}
                  <div className="space-y-3">
                    <span className="text-[9px] text-slate-450 uppercase block font-bold">Support Services</span>

                    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                      <span>Support Desk complaints triage</span>
                      <input
                        type="checkbox"
                        checked={selectedArea.complaintSupportEnabled}
                        onChange={(e) => {
                          const updated = { ...selectedArea, complaintSupportEnabled: e.target.checked };
                          saveAreaUpdate(updated, 'Service Config Changed', `Complaints desk service toggled to ${e.target.checked}`);
                        }}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                      <span>On-site technician visit service</span>
                      <input
                        type="checkbox"
                        checked={selectedArea.technicianVisitEnabled}
                        onChange={(e) => {
                          const updated = { ...selectedArea, technicianVisitEnabled: e.target.checked };
                          saveAreaUpdate(updated, 'Service Config Changed', `On-site technician visits toggled to ${e.target.checked}`);
                        }}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                      <span>Safety Inspections & audits checks</span>
                      <input
                        type="checkbox"
                        checked={selectedArea.safetyInspectionEnabled}
                        onChange={(e) => {
                          const updated = { ...selectedArea, safetyInspectionEnabled: e.target.checked };
                          saveAreaUpdate(updated, 'Service Config Changed', `Safety inspection checks toggled to ${e.target.checked}`);
                        }}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                    </div>
                  </div>

                  {/* Recycling & Future services */}
                  <div className="space-y-3">
                    <span className="text-[9px] text-slate-450 uppercase block font-bold">Recycling & Future Services</span>

                    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                      <span>Plastic Collection evacuation</span>
                      <input
                        type="checkbox"
                        checked={selectedArea.plasticCollectionEnabled}
                        onChange={(e) => {
                          const updated = { ...selectedArea, plasticCollectionEnabled: e.target.checked };
                          saveAreaUpdate(updated, 'Service Config Changed', `Plastic collection services toggled to ${e.target.checked}`);
                        }}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                      <span>Annual maintenance AMC (Future)</span>
                      <input
                        type="checkbox"
                        checked={selectedArea.amcEnabled || false}
                        onChange={(e) => {
                          const updated = { ...selectedArea, amcEnabled: e.target.checked };
                          saveAreaUpdate(updated, 'Service Config Changed', `Future AMC contract support toggled to ${e.target.checked}`);
                        }}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                      <span>Bulk Commercial Supply (Future)</span>
                      <input
                        type="checkbox"
                        checked={selectedArea.bulkSupplyEnabled || false}
                        onChange={(e) => {
                          const updated = { ...selectedArea, bulkSupplyEnabled: e.target.checked };
                          saveAreaUpdate(updated, 'Service Config Changed', `Future bulk supply support toggled to ${e.target.checked}`);
                        }}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* DELIVERY CHARGES & CONFIGS */}
            {activeDetailsTab === 'charges' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Configure delivery charges, limits and minimum orders thresholds
                </span>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveAreaUpdate(selectedArea, 'Charges Config Updated', `Standard charge set to Rs. ${selectedArea.deliveryCharge}, Emergency charge set to Rs. ${selectedArea.emergencyDeliveryCharge}`);
                    triggerToast("Delivery configuration saved!");
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs"
                >
                  <div className="space-y-1.5">
                    <label className="text-slate-500">Standard Delivery Charge (Rs.) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={selectedArea.deliveryCharge}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const updatedList = areas.map(a => a.id === selectedArea.id ? { ...a, deliveryCharge: val } : a);
                        setAreas(updatedList);
                      }}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Emergency Delivery Charge (Rs.) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={selectedArea.emergencyDeliveryCharge || 1500}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const updatedList = areas.map(a => a.id === selectedArea.id ? { ...a, emergencyDeliveryCharge: val } : a);
                        setAreas(updatedList);
                      }}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Minimum Order Value threshold (Rs.) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={selectedArea.minimumOrderValue || 3000}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const updatedList = areas.map(a => a.id === selectedArea.id ? { ...a, minimumOrderValue: val } : a);
                        setAreas(updatedList);
                      }}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Free Delivery Limit threshold (Rs.) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={selectedArea.freeDeliveryThreshold}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const updatedList = areas.map(a => a.id === selectedArea.id ? { ...a, freeDeliveryThreshold: val } : a);
                        setAreas(updatedList);
                      }}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Max Daily Deliveries limit *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={selectedArea.maxDailyDeliveries || 40}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const updatedList = areas.map(a => a.id === selectedArea.id ? { ...a, maxDailyDeliveries: val } : a);
                        setAreas(updatedList);
                      }}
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
                      Save Configuration
                    </button>
                  </div>

                </form>

              </div>
            )}

            {/* EMPLOYEE ASSIGNMENTS */}
            {activeDetailsTab === 'employees' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Assign Manager, Delivery Executives and Technicians to Area
                </span>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                  
                  <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] uppercase font-bold block mb-2">Area Manager</span>
                    <select
                      value={selectedArea.assignedManager || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updated = { ...selectedArea, assignedManager: val };
                        saveAreaUpdate(updated, 'Manager Assignment', `Assigned manager ${val} to area.`);
                        triggerToast("Manager assigned!");
                      }}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-250 text-slate-705'
                      }`}
                    >
                      <option value="">Select Manager</option>
                      <option value="Elena Rostova">Elena Rostova</option>
                      <option value="James Osei">James Osei</option>
                      <option value="David Kojo">David Kojo</option>
                    </select>
                  </div>

                  <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] uppercase font-bold block mb-2">Delivery Executives</span>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {drivers.map(d => (
                        <div key={d.id} className="flex items-center justify-between">
                          <span>{d.name}</span>
                          <input
                            type="checkbox"
                            checked={(selectedArea.assignedDeliveryExecutives || []).includes(d.id)}
                            onChange={(e) => {
                              let list = [...(selectedArea.assignedDeliveryExecutives || [])];
                              if (e.target.checked) {
                                list.push(d.id);
                              } else {
                                list = list.filter(id => id !== d.id);
                              }
                              const updated = { ...selectedArea, assignedDeliveryExecutives: list };
                              saveAreaUpdate(updated, 'Executive Assignment', `Assigned delivery crew updated: ${list.join(', ')}`);
                            }}
                            className="h-3.5 w-3.5 text-[#16A34A]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] uppercase font-bold block mb-2">Service Technicians</span>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {['Tunde Bakare', 'Sarah Connor', 'Chinedu Eze'].map(tech => (
                        <div key={tech} className="flex items-center justify-between">
                          <span>{tech}</span>
                          <input
                            type="checkbox"
                            checked={(selectedArea.assignedTechnicians || []).includes(tech)}
                            onChange={(e) => {
                              let list = [...(selectedArea.assignedTechnicians || [])];
                              if (e.target.checked) {
                                list.push(tech);
                              } else {
                                list = list.filter(t => t !== tech);
                              }
                              const updated = { ...selectedArea, assignedTechnicians: list };
                              saveAreaUpdate(updated, 'Technician Assignment', `Assigned technicians updated: ${list.join(', ')}`);
                            }}
                            className="h-3.5 w-3.5 text-[#16A34A]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* CUSTOMER COVERAGE METRICS */}
            {activeDetailsTab === 'customers' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Active connection applications and customer distribution segments
                </span>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">DOMESTIC CUSTOMERS</span>
                    <span className="text-lg font-black mt-1 block text-green-700">
                      {selectedArea.domesticCustCount || 120} accounts
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">COMMERCIAL CUSTOMERS</span>
                    <span className="text-lg font-black mt-1 block text-indigo-700">
                      {selectedArea.commercialCustCount || 30} accounts
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">ACTIVE LPG SWAPS</span>
                    <span className="text-lg font-black mt-1 block text-amber-500">
                      24 active bookings
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">PENDING APPS</span>
                    <span className="text-lg font-black mt-1 block text-rose-500">
                      3 applications
                    </span>
                  </div>
                </div>

              </div>
            )}

            {/* MAP VIEW */}
            {activeDetailsTab === 'map' && (
              <div className="space-y-4 font-semibold text-xs">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Service Area Boundary Polygon Visualizer
                </span>

                <div className="h-80 bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden relative flex items-center justify-center text-slate-400">
                  {/* Vector SVG map boundary visualization */}
                  <svg className="absolute inset-0 w-full h-full opacity-60" viewBox="0 0 800 320">
                    {/* Grid lines */}
                    <path d="M 0 80 L 800 80 M 0 160 L 800 160 M 0 240 L 800 240" stroke="#1E293B" strokeWidth="1" />
                    <path d="M 160 0 L 160 320 M 320 0 L 320 320 M 480 0 L 480 320 M 640 0 L 640 320" stroke="#1E293B" strokeWidth="1" />

                    {/* Depot branches nodes */}
                    <circle cx="200" cy="120" r="10" fill="#16A34A" className="animate-pulse" />
                    <text x="215" y="125" fill="#16A34A" fontSize="9" fontWeight="bold">Depot VI</text>

                    {/* Area boundary polygon */}
                    <polygon 
                      points="120,40 360,60 480,240 280,290 80,180" 
                      fill="rgba(22, 163, 74, 0.15)" 
                      stroke="#16A34A" 
                      strokeWidth="2.5" 
                      strokeDasharray="4 2" 
                    />

                    {/* Customer location scatter dots */}
                    <circle cx="150" cy="90" r="3" fill="#6366F1" />
                    <circle cx="220" cy="180" r="3" fill="#6366F1" />
                    <circle cx="340" cy="110" r="3" fill="#6366F1" />
                    <circle cx="290" cy="220" r="3" fill="#6366F1" />
                    <circle cx="410" cy="200" r="3" fill="#6366F1" />
                  </svg>

                  <div className="absolute bottom-4 left-4 bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 text-[10px] space-y-1">
                    <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#16A34A] inline-block"></span><span>Boundary Polygon</span></div>
                    <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#6366F1] inline-block"></span><span>Customer dots</span></div>
                  </div>

                  <span className="z-10 font-bold bg-slate-950/40 px-3 py-1.5 rounded-full border border-slate-800 text-[9px] tracking-wide uppercase">
                    Map Boundaries ready for GIS / GPS integrations
                  </span>
                </div>
              </div>
            )}

            {/* SCHEDULE AVAILABILITY */}
            {activeDetailsTab === 'schedule' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Configure working hours and Sunday emergency schedule toggles
                </span>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveAreaUpdate(selectedArea, 'Availability Updated', `Working hours set to ${selectedArea.workingHoursStart} - ${selectedArea.workingHoursEnd}. Sunday emergency only set to ${selectedArea.sundayEmergencyOnly}`);
                    triggerToast("Availability schedule updated!");
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs"
                >
                  <div className="space-y-1.5">
                    <label className="text-slate-500">Opening working hour start *</label>
                    <input
                      type="time"
                      required
                      value={selectedArea.workingHoursStart || '08:00'}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updatedList = areas.map(a => a.id === selectedArea.id ? { ...a, workingHoursStart: val } : a);
                        setAreas(updatedList);
                      }}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Closing working hour end *</label>
                    <input
                      type="time"
                      required
                      value={selectedArea.workingHoursEnd || '18:00'}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updatedList = areas.map(a => a.id === selectedArea.id ? { ...a, workingHoursEnd: val } : a);
                        setAreas(updatedList);
                      }}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-4">
                    <label className="text-slate-500 block">Sunday schedule limit</label>
                    <div className="flex items-center gap-2 pt-2.5">
                      <input
                        type="checkbox"
                        id="sunEmergency"
                        checked={selectedArea.sundayEmergencyOnly || false}
                        onChange={(e) => {
                          const val = e.target.checked;
                          const updatedList = areas.map(a => a.id === selectedArea.id ? { ...a, sundayEmergencyOnly: val } : a);
                          setAreas(updatedList);
                        }}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                      <label htmlFor="sunEmergency" className="font-bold">Sunday Emergency Services Only</label>
                    </div>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-750 text-white font-bold rounded-xl"
                    >
                      Update Schedule
                    </button>
                  </div>

                </form>

              </div>
            )}

            {/* TIMELINE AUDIT LOG */}
            {activeDetailsTab === 'timeline' && (
              <div className="space-y-6">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Area configuration and allocation audit history logs
                </span>

                <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-3.5 space-y-6 font-semibold">
                  {selectedArea.timeline && selectedArea.timeline.length > 0 ? (
                    selectedArea.timeline.map((log, idx) => (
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
                            {log.remarks || 'Area timeline update.'}
                          </p>
                          <span className="text-[9px] text-[#16A34A] font-bold block mt-0.5">
                            User: {log.user}
                          </span>
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-slate-405">
                      No operational logs found.
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>

        </div>
      ) : (
        // ==========================================
        // MAIN TABLE DIRECTORIES OR REPORTS
        // ==========================================
        <div className="space-y-6">
          
          {currentViewTab === 'areas' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* KPI CARDS */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-3.5">
                {[
                  { label: "TOTAL AREAS", val: stats.total, color: "text-slate-850 dark:text-white" },
                  { label: "ACTIVE", val: stats.active, color: "text-[#16A34A]" },
                  { label: "INACTIVE", val: stats.inactive, color: "text-slate-400" },
                  { label: "DELIVERY COVERAGE", val: stats.deliveryZones, color: "text-indigo-650" },
                  { label: "RECYCLING COVERAGE", val: stats.plasticZones, color: "text-green-700" },
                  { label: "SUPPORT COVERAGE", val: stats.supportZones, color: "text-amber-600" },
                  { label: "CUSTOMERS COVERED", val: stats.customersCovered, color: "text-slate-800 dark:text-slate-200" },
                  { label: "DELIVERY STAFF", val: stats.assignedExecutives, color: "text-slate-800 dark:text-slate-200" },
                  { label: "TECH STAFF", val: stats.assignedTechs, color: "text-slate-800 dark:text-slate-200" }
                ].map((t, idx) => (
                  <div key={idx} className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
                    isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <span className="text-slate-400 text-[8px] block uppercase leading-tight">{t.label}</span>
                    <span className={`text-base font-black mt-1 block ${t.color}`}>{t.val}</span>
                  </div>
                ))}
              </div>

              {/* SEARCH & FILTERS BAR */}
              <div className={`p-4 rounded-2xl border shadow-sm ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-3">
                  Service Area query filter dashboard
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  <div className="relative group col-span-1 sm:col-span-2">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-450 group-focus-within:text-[#16A34A]">
                      <Search className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search Area Code, name, city, pin..."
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
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>

                  <select
                    value={cityFilter}
                    onChange={(e) => {
                      setCityFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                    }`}
                  >
                    <option value="All">All Cities</option>
                    {uniqueCities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>

                  <select
                    value={stateFilter}
                    onChange={(e) => {
                      setStateFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-755'
                    }`}
                  >
                    <option value="All">All States</option>
                    {uniqueStates.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                {/* Secondary Managers Filter & Exports */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-800">
                  <div className="flex items-center gap-2 font-bold text-[10px]">
                    <span className="text-slate-400 font-bold">Assigned Managers:</span>
                    <select
                      value={managerFilter}
                      onChange={(e) => {
                        setManagerFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                      className={`px-2.5 py-1.5 border rounded-xl ${
                        isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-250 text-slate-750'
                      }`}
                    >
                      <option value="All">All Managers</option>
                      {uniqueManagers.map(m => <option key={m} value={m}>{m}</option>)}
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

              {/* DYNAMIC REPORTS SVG CHARTS */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Customers by Service Area */}
                <div className={`p-4 rounded-2xl border shadow-sm lg:col-span-2 ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Customers count by Service Area</span>
                  <div className="h-28 flex items-end justify-between font-bold text-[8px] pt-4">
                    {areas.map((a, idx) => {
                      const totalC = (a.domesticCustCount || 100) + (a.commercialCustCount || 10);
                      const heightP = Math.min((totalC / 300) * 100, 100);
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-slate-400 font-mono">{totalC}</span>
                          <div 
                            style={{ height: `${heightP}px` }} 
                            className="w-4 bg-indigo-600 rounded-t"
                          />
                          <span className="truncate w-12 text-center text-slate-400 block">{a.code}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Delivery performance trend */}
                <div className={`p-4 rounded-2xl border shadow-sm ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Logistics performance dispatch</span>
                  <div className="h-28 flex flex-col justify-center text-center">
                    <span className="text-[8px] text-slate-400 block uppercase">AVERAGE ROUTE DELIVERY TIME</span>
                    <span className="text-xl font-black mt-1 text-emerald-600 block">
                      {averageRouteDeliveryTime !== null ? `${averageRouteDeliveryTime.toFixed(1)} hours` : 'No completed routes'}
                    </span>
                    <span className="text-[8px] text-[#16A34A] block mt-1 font-bold">
                      {routeDispatchDelta !== null
                        ? `+${routeDispatchDelta.toFixed(0)}% faster route dispatches`
                        : 'Awaiting delivered route data'}
                    </span>
                  </div>
                </div>

                {/* Revenue chart */}
                <div className={`p-4 rounded-2xl border shadow-sm ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Area revenue split yield</span>
                  <div className="h-28 flex flex-col justify-center gap-2 text-[9px] font-bold">
                    {areaRevenueSplit.length > 0 ? (
                      areaRevenueSplit.map((entry, idx) => (
                        <div key={entry.area} className={idx === 1 ? 'text-indigo-650' : idx === 2 ? 'text-slate-450' : ''}>
                          <div className="flex justify-between"><span>{entry.area}</span><span>Rs. {entry.revenue.toLocaleString()}</span></div>
                        </div>
                      ))
                    ) : (
                      <div className="text-slate-400">No booking revenue data available yet.</div>
                    )}
                  </div>
                </div>

              </div>

              {/* SERVICE AREA DIRECTORY TABLE */}
              <div className={`rounded-2xl border shadow-sm overflow-hidden ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left min-w-[1200px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('code')}>Area Code</th>
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('name')}>Area Name</th>
                        <th className="px-6 py-4">Zone</th>
                        <th className="px-6 py-4">City</th>
                        <th className="px-6 py-4">PIN Covered</th>
                        <th className="px-6 py-4">Manager</th>
                        <th className="px-6 py-4 text-center">Executives</th>
                        <th className="px-6 py-4 text-center">Technicians</th>
                        <th className="px-6 py-4 text-right">Customers</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-[11px]">
                      {paginatedAreas.length > 0 ? (
                        paginatedAreas.map(a => {
                          const totalC = (a.domesticCustCount || 0) + (a.commercialCustCount || 0);
                          return (
                            <tr key={a.id} className={`hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors ${
                              isDarkMode ? 'text-slate-350' : 'text-slate-655'
                            }`}>
                              
                              <td className="px-6 py-3.5 font-mono font-bold text-slate-500">{a.code}</td>
                              
                              <td className="px-6 py-3.5">
                                <span className={`block font-extrabold text-[12px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                                  {a.name}
                                </span>
                              </td>

                              <td className="px-6 py-3.5 text-indigo-650">{a.zoneName || 'Lekki Sector'}</td>
                              <td className="px-6 py-3.5">{a.city}</td>
                              
                              <td className="px-6 py-3.5">
                                <div className="flex flex-wrap gap-1 max-w-[120px]">
                                  {normalizePins(a).slice(0, 2).map((pin, idx) => (
                                    <span key={idx} className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] rounded">
                                      {pin}
                                    </span>
                                  ))}
                                  {normalizePins(a).length > 2 && (
                                    <span className="text-[9px] text-slate-400">+{normalizePins(a).length - 2}</span>
                                  )}
                                </div>
                              </td>

                              <td className="px-6 py-3.5 text-slate-800 dark:text-slate-200">{a.assignedManager || 'Unassigned'}</td>
                              <td className="px-6 py-3.5 text-center text-slate-400">{(a.assignedDeliveryExecutives || []).length}</td>
                              <td className="px-6 py-3.5 text-center text-slate-400">{(a.assignedTechnicians || []).length}</td>
                              <td className="px-6 py-3.5 text-right font-black text-slate-800 dark:text-slate-200">{totalC || 150}</td>

                              <td className="px-6 py-3.5">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9px] font-bold ${
                                  a.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-50 text-slate-655 border-slate-250'
                                }`}>
                                  {a.status}
                                </span>
                              </td>

                              <td className="px-6 py-3.5">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={() => {
                                      setSelectedAreaId(a.id);
                                      setActiveDetailsTab('details');
                                    }}
                                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-[#16A34A] rounded-lg border border-transparent"
                                    title="View Details & Configuration"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>

                                  <button
                                    onClick={() => {
                                      setSelectedAreaId(a.id);
                                      setActiveDetailsTab('charges');
                                    }}
                                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-indigo-600 rounded-lg"
                                    title="Configure Charges"
                                  >
                                    <DollarSign className="h-3.5 w-3.5" />
                                  </button>

                                  <button
                                    onClick={() => {
                                      setSelectedAreaId(a.id);
                                      setActiveDetailsTab('employees');
                                    }}
                                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-amber-600 rounded-lg"
                                    title="Assign Roster Crew"
                                  >
                                    <Users className="h-3.5 w-3.5" />
                                  </button>

                                  <button
                                    onClick={() => handleDeleteArea(a)}
                                    className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-650 rounded-lg"
                                    title="Delete Area"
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
                          <td colSpan={11} className="px-6 py-12 text-center text-slate-450">
                            <div className="flex flex-col items-center justify-center gap-2.5">
                              <AlertTriangle className="h-8 w-8 text-slate-305 animate-pulse" />
                              <span className="font-bold text-xs text-slate-450">
                                No service coverage areas found matching query criteria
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
                      Showing page {currentPage} of {totalPages} ({filteredAreas.length} total)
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

                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(pNum => (
                        <button
                          key={pNum}
                          onClick={() => setCurrentPage(pNum)}
                          className={`w-7 h-7 rounded-lg text-[10px] font-bold transition-all ${
                            currentPage === pNum
                              ? 'bg-[#16A34A] text-white shadow-sm'
                              : isDarkMode
                                ? 'border border-slate-700 hover:bg-slate-800 text-slate-300'
                                : 'border border-slate-200 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          {pNum}
                        </button>
                      ))}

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
                    Coverage Performance Reports
                  </h3>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase">
                    On-demand report generation matrix
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 font-semibold">
                {[
                  { title: "Area performance report", desc: "Order volume densities, standard transit times, and delivery charge totals.", action: "Performance Report" },
                  { title: "Customer Distribution report", desc: "Domestic vs commercial accounts split per PIN code covered.", action: "Distribution Report" },
                  { title: "Crew efficiency statement", desc: "Assigned workloads, delivery times, and safety ratings.", action: "Crew Report" },
                  { title: "Revenue statement", desc: "Total billing collections and service fee charges compiled by zone.", action: "Revenue Report" }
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
                        recordAudit("Service Areas", "GENERATE_REPORT", `Generated report sheet: ${rep.action}`);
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

          {/* AUDIT LOG TAB */}
          {currentViewTab === 'logs' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-6 animate-fade-in ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Operational Audit Trail Logs
                  </h3>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase">
                    Chronological configuration audit history
                  </span>
                </div>
              </div>

              <div className="space-y-4 font-semibold text-xs max-h-[500px] overflow-y-auto pr-1">
                {areas.flatMap(a => (a.timeline || []).map(t => ({ ...t, areaName: a.name, areaCode: a.code }))).map((t, idx) => (
                  <div key={idx} className={`p-3.5 rounded-xl border flex items-start gap-3.5 ${
                    isDarkMode ? 'border-slate-850 bg-slate-850/30' : 'border-slate-100 bg-slate-50'
                  }`}>
                    <Clock className="h-4 w-4 text-indigo-650 shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`font-bold text-[11px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                          {t.action}
                        </span>
                        <span className="text-slate-400 text-[9px]">({t.areaName} - {t.areaCode})</span>
                        <span className="text-[9px] text-slate-400 font-bold">{t.date} at {t.time}</span>
                      </div>
                      <p className="text-[10px] text-slate-450 mt-1">{t.remarks}</p>
                      <span className="text-[9px] text-[#16A34A] block mt-0.5">Operator: {t.user}</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>
      )}

      {/* CREATE SERVICE AREA MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-xl rounded-2xl border shadow-xl overflow-hidden animate-scale-in max-h-[90vh] flex flex-col ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Create Service Coverage Area
              </span>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveArea} className="flex-1 overflow-y-auto font-semibold text-xs">
              <div className="p-6 space-y-6">
                
                {formError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl flex items-start gap-2.5 font-bold text-[10px]">
                    <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* BASIC INFO */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Basic Area Information
                  </span>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-slate-500">City Hub *</label>
                      <input
                        type="text"
                        required
                        list="service-city-options"
                        placeholder="e.g. Chennai"
                        value={formCity}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormCity(val);
                          if (!formDistrict || formDistrict === 'Chennai') setFormDistrict(val);
                        }}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                      <datalist id="service-city-options">
                        {uniqueCities.map(c => <option key={c} value={c} />)}
                        <option value="Chennai" />
                        <option value="Coimbatore" />
                        <option value="Madurai" />
                        <option value="Salem" />
                        <option value="Trichy" />
                        <option value="Tirunelveli" />
                        <option value="Erode" />
                        <option value="Vellore" />
                      </datalist>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Area Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. T. Nagar, Anna Nagar"
                        value={formName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormName(val);
                          if (!formCode || formCode.startsWith('CHN-') || formCode.startsWith('AREA-')) {
                            const cPrefix = (formCity.trim() ? formCity.trim().substring(0, 3) : 'AREA').toUpperCase();
                            const aPrefix = val.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().substring(0, 8);
                            setFormCode(`${cPrefix}-${aPrefix}`);
                          }
                          if (!formZone || formZone.endsWith('Zone')) {
                            setFormZone(`${val} Zone`);
                          }
                        }}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Area Code *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. CHN-TNAGAR"
                        value={formCode}
                        onChange={(e) => setFormCode(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Zone Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. South Chennai Zone"
                        value={formZone}
                        onChange={(e) => setFormZone(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">District *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Chennai"
                        value={formDistrict}
                        onChange={(e) => setFormDistrict(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">State *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Tamil Nadu"
                        value={formState}
                        onChange={(e) => setFormState(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>

                    <div className="col-span-2 space-y-1.5">
                      <label className="text-slate-500">Coverage Localities (Comma separated) *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Lekki Phase 1, Lekki Phase 2, Ikate"
                        value={formLocality}
                        onChange={(e) => setFormLocality(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Primary PIN code *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 101233"
                        value={formPincode}
                        onChange={(e) => setFormPincode(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>

                    <div className="col-span-2 space-y-1.5">
                      <label className="text-slate-500">Area Description</label>
                      <input
                        type="text"
                        placeholder="Write operational details, route limits..."
                        value={formDescription}
                        onChange={(e) => setFormDescription(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* SERVICES CONFIGURATION */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Service Toggles Configuration
                  </span>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="fNew" checked={fNewConn} onChange={(e) => setFNewConn(e.target.checked)} className="h-4 w-4 text-green-600 rounded" />
                      <label htmlFor="fNew">New Connection</label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="fRef" checked={fRefill} onChange={(e) => setFRefill(e.target.checked)} className="h-4 w-4 text-green-600 rounded" />
                      <label htmlFor="fRef">Refill Delivery</label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="fEm" checked={fEmerg} onChange={(e) => setFEmerg(e.target.checked)} className="h-4 w-4 text-green-600 rounded" />
                      <label htmlFor="fEm">Emergency Express</label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="fCo" checked={fCompl} onChange={(e) => setFCompl(e.target.checked)} className="h-4 w-4 text-green-600 rounded" />
                      <label htmlFor="fCo">Complaints Desk</label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="fTe" checked={fTech} onChange={(e) => setFTech(e.target.checked)} className="h-4 w-4 text-green-600 rounded" />
                      <label htmlFor="fTe">Technician visits</label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="fPl" checked={fPlastic} onChange={(e) => setFPlastic(e.target.checked)} className="h-4 w-4 text-green-600 rounded" />
                      <label htmlFor="fPl">Plastic collection</label>
                    </div>
                  </div>
                </div>

                {/* EMPLOYEE ASSIGNMENTS */}
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Assigned Employees & Manager
                  </span>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-slate-500">Area Manager *</label>
                      <select
                        value={formManager}
                        onChange={(e) => setFormManager(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-705'
                        }`}
                      >
                        <option value="Elena Rostova">Elena Rostova</option>
                        <option value="James Osei">James Osei</option>
                        <option value="David Kojo">David Kojo</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Standard Delivery Charge (Rs.) *</label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={fCharge}
                        onChange={(e) => setFCharge(Number(e.target.value))}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-755'
                        }`}
                      />
                    </div>
                  </div>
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
                  Submit Registration
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
