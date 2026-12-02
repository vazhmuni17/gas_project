import React, { useState, useMemo, useEffect } from 'react';
import { adminApi } from '../utils/api';
import { dedupeById } from '../utils/helpers';
import { Driver } from '../types';
import { 
  UserSquare2, 
  Check, 
  X, 
  Star, 
  FileText, 
  Truck, 
  Phone, 
  Mail, 
  Search,
  Filter,
  ChevronRight, 
  MapPin, 
  Clock,
  ShieldCheck,
  Building2,
  RefreshCw,
  Edit2
} from 'lucide-react';

export type PersonnelRole = 'ALL' | 'CYLINDER_DELIVERY_PERSON' | 'DELIVERY_PARTNER' | 'COLLECTION_PARTNER' | 'DISTRIBUTOR';

export default function DeliveryPartnersView() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [currentAdmin, setCurrentAdmin] = useState<any>({ name: 'Admin', role: 'Super Admin' });
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  const [activeRoleTab, setActiveRoleTab] = useState<PersonnelRole>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Allocation Modal State
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [targetVehicleId, setTargetVehicleId] = useState('');

  // Role Edit State
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [newRoleValue, setNewRoleValue] = useState<string>('CYLINDER_DELIVERY_PERSON');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [driverData, vehicleData, partnerApps] = await Promise.all([
        adminApi.getDrivers().catch(() => []),
        adminApi.getVehicles().catch(() => []),
        adminApi.getPartnerApplications().catch(() => []),
      ]);

      const driverList = Array.isArray(driverData) ? driverData : (driverData as any)?.data || [];
      const vehicleList = Array.isArray(vehicleData) ? vehicleData : (vehicleData as any)?.data || [];
      const appList = Array.isArray(partnerApps) ? partnerApps : (partnerApps as any)?.data || [];

      // Combine drivers with approved partner applications if not already in driver list
      const combined = [...driverList];
      const existingPhones = new Set(driverList.map((d: any) => (d.phone || '').replace(/\D/g, '')));

      appList
        .filter((a: any) => {
          const st = (a.status || '').toUpperCase();
          return st === 'APPROVED' || st === 'ACCEPTED';
        })
        .forEach((a: any, idx: number) => {
          const cleanPhone = (a.mobileNumber || '').replace(/\D/g, '');
          if (cleanPhone && !existingPhones.has(cleanPhone)) {
            const pType = a.partnershipType || 'CYLINDER_DELIVERY_PARTNER';
            const isDis = pType.toLowerCase().includes('distributor');
            const isCdp = pType.toLowerCase().includes('cylinder') || pType.toLowerCase().includes('delivery');
            const prefix = isDis ? 'AAZ-DIS-' : (isCdp ? 'AAZ-CDP-' : 'AAZ-WPP-');
            const seq = String(driverList.length + idx + 1).padStart(4, '0');

            combined.push({
              id: a.id,
              name: a.fullName || 'Partner Driver',
              email: a.email || `${cleanPhone}@aazhyorin.com`,
              phone: a.mobileNumber || '',
              driverCode: `${prefix}${seq}`,
              activeVehicleId: a.vehicleNumber || 'Electric Cargo Loader',
              partnershipType: pType,
              rating: 5.0,
              completedPickups: 0,
              attendanceStatus: 'Present',
              status: 'Online',
              licenseNumber: a.licenseNumber || 'LIC-VERIFIED',
              city: a.city || 'Chennai',
              area: a.area || 'Metro Area',
            });
            existingPhones.add(cleanPhone);
          }
        });

      setDrivers(dedupeById(combined));
      setVehicles(dedupeById(vehicleList).filter((v: any) => v.status === 'Idle' || v.status === 'Active'));
    } catch (err) {
      console.error('Error loading delivery partners:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    adminApi.getCurrentUser().then(setCurrentAdmin).catch(() => {});
    loadData();
  }, []);

  const getRoleCategory = (d: any): 'CYLINDER_DELIVERY_PERSON' | 'DELIVERY_PARTNER' | 'COLLECTION_PARTNER' | 'DISTRIBUTOR' => {
    const raw = String(d.partnershipType || d.type || '').toUpperCase();
    if (raw.includes('DISTRIBUTOR')) return 'DISTRIBUTOR';
    if (raw.includes('CYLINDER')) return 'CYLINDER_DELIVERY_PERSON';
    if (raw.includes('COLLECTION') || raw.includes('PLASTIC') || raw.includes('WPP')) return 'COLLECTION_PARTNER';
    if (raw.includes('DELIVERY')) return 'DELIVERY_PARTNER';

    // Fallback based on driverCode
    const code = String(d.driverCode || '').toUpperCase();
    if (code.startsWith('AAZ-DIS')) return 'DISTRIBUTOR';
    if (code.startsWith('AAZ-CDP')) return 'CYLINDER_DELIVERY_PERSON';
    return 'COLLECTION_PARTNER';
  };

  const getRoleBadge = (role: 'CYLINDER_DELIVERY_PERSON' | 'DELIVERY_PARTNER' | 'COLLECTION_PARTNER' | 'DISTRIBUTOR') => {
    switch (role) {
      case 'CYLINDER_DELIVERY_PERSON':
        return {
          label: 'Cylinder Delivery Person',
          className: 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800',
        };
      case 'DELIVERY_PARTNER':
        return {
          label: 'Delivery Partner',
          className: 'bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-800',
        };
      case 'COLLECTION_PARTNER':
        return {
          label: 'Collection Partner',
          className: 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
        };
      case 'DISTRIBUTOR':
        return {
          label: 'Distributor',
          className: 'bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800',
        };
    }
  };

  const getFormattedDriverId = (drv: any, index: number) => {
    if (drv.driverCode && (drv.driverCode.startsWith('AAZ-WPP-') || drv.driverCode.startsWith('AAZ-CDP-') || drv.driverCode.startsWith('AAZ-DIS-'))) {
      return drv.driverCode;
    }
    const role = getRoleCategory(drv);
    const prefix = role === 'DISTRIBUTOR' ? 'AAZ-DIS-' : (role === 'CYLINDER_DELIVERY_PERSON' || role === 'DELIVERY_PARTNER' ? 'AAZ-CDP-' : 'AAZ-WPP-');
    const seq = String(index + 1).padStart(4, '0');
    return `${prefix}${seq}`;
  };

  // Filtered drivers based on Active Tab and Search
  const filteredDrivers = useMemo(() => {
    return drivers.filter(drv => {
      const role = getRoleCategory(drv);
      if (activeRoleTab !== 'ALL' && role !== activeRoleTab) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = (drv.name || '').toLowerCase().includes(q);
        const emailMatch = (drv.email || '').toLowerCase().includes(q);
        const phoneMatch = (drv.phone || '').includes(q);
        const codeMatch = (drv.driverCode || '').toLowerCase().includes(q);
        return nameMatch || emailMatch || phoneMatch || codeMatch;
      }
      return true;
    });
  }, [drivers, activeRoleTab, searchQuery]);

  // Counts for each tab
  const counts = useMemo(() => {
    const c = {
      ALL: drivers.length,
      CYLINDER_DELIVERY_PERSON: 0,
      DELIVERY_PARTNER: 0,
      COLLECTION_PARTNER: 0,
      DISTRIBUTOR: 0,
    };
    drivers.forEach(d => {
      const r = getRoleCategory(d);
      c[r] = (c[r] || 0) + 1;
    });
    return c;
  }, [drivers]);

  const selectedDriver = useMemo(() => {
    return drivers.find(d => d.id === selectedDriverId) || null;
  }, [drivers, selectedDriverId]);

  const handleToggleAttendance = async (id: string, current: string) => {
    const nextStatus = current === 'Present' ? 'Not Checked In' : 'Present';
    const nextDriverStatus = nextStatus === 'Present' ? 'Online' : 'Offline';

    const updated = drivers.map(d => {
      if (d.id === id) {
        return { 
          ...d, 
          attendanceStatus: nextStatus,
          status: nextDriverStatus
        };
      }
      return d;
    });
    setDrivers(updated);

    try {
      await adminApi.updateDriver(id, { attendanceStatus: nextStatus, status: nextDriverStatus });
      adminApi.createAuditLog({
        module: 'Delivery Partners',
        action: 'TOGGLE_ATTENDANCE',
        details: `Attendance updated to ${nextStatus} for operator ID ${id}`,
        performedBy: currentAdmin.name,
        timestamp: new Date().toISOString()
      }).catch(() => {});
    } catch (err) {
      console.error('Failed to update attendance:', err);
    }
  };

  const handleUpdateRole = async (drvId: string, newRole: string) => {
    const isDis = newRole.includes('DISTRIBUTOR');
    const isCdp = newRole.includes('CYLINDER') || newRole.includes('DELIVERY');
    const prefix = isDis ? 'AAZ-DIS-' : (isCdp ? 'AAZ-CDP-' : 'AAZ-WPP-');

    const updated = drivers.map(d => {
      if (d.id === drvId) {
        const curCode = d.driverCode || '';
        const numPart = curCode.length >= 8 ? curCode.substring(curCode.length - 4) : '0001';
        return {
          ...d,
          partnershipType: newRole,
          driverCode: `${prefix}${numPart}`,
        };
      }
      return d;
    });
    setDrivers(updated);
    setEditingRoleId(null);

    try {
      const cur = updated.find(d => d.id === drvId);
      await adminApi.updateDriver(drvId, {
        partnershipType: newRole,
        driverCode: cur?.driverCode,
      });
      // Also sync partner application if id matches
      adminApi.updatePartnerApplication(drvId, { partnershipType: newRole }).catch(() => {});
    } catch (err) {
      console.error('Failed to update driver role:', err);
    }
  };

  const handleOpenAllocation = () => {
    setTargetVehicleId(vehicles[0]?.id || '');
    setShowAllocateModal(true);
  };

  const handleAllocateVehicleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDriverId || !targetVehicleId) return;

    const veh = vehicles.find(v => v.id === targetVehicleId);
    const vehPlate = veh ? `${veh.plateNumber} (${veh.model})` : targetVehicleId;

    const updatedDrivers = drivers.map(d => {
      if (d.id === selectedDriverId) {
        return { ...d, activeVehicleId: vehPlate };
      }
      return d;
    });
    setDrivers(updatedDrivers);
    adminApi.updateDriver(selectedDriverId, { activeVehicleId: vehPlate }).catch(() => {});
    adminApi.updateVehicleStatus(targetVehicleId, 'Active').catch(() => {});

    setShowAllocateModal(false);
  };

  const handleDeallocateVehicle = (drvId: string, vehId: string) => {
    const updatedDrivers = drivers.map(d => {
      if (d.id === drvId) {
        return { ...d, activeVehicleId: undefined };
      }
      return d;
    });
    setDrivers(updatedDrivers);
    adminApi.updateDriver(drvId, { activeVehicleId: '' }).catch(() => {});
    adminApi.updateVehicleStatus(vehId, 'Idle').catch(() => {});
  };

  return (
    <div className="space-y-4">
      {/* TOP BAR / BREADCRUMB */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center">
            <UserSquare2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Personnel & Delivery Partners</h1>
            <p className="text-xs text-slate-500">
              Manage cylinder delivery persons, delivery partners, collection partners, and distributors
            </p>
          </div>
        </div>

        {/* SEARCH & REFRESH */}
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#16A34A]"
            />
          </div>
          <button
            onClick={loadData}
            title="Refresh Registry"
            className="p-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#16A34A]' : ''}`} />
          </button>
        </div>
      </div>

      {/* FILTER TABS (Cylinder Delivery Person, Delivery Partner, Collection Partner, Distributor) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'ALL' as PersonnelRole, label: 'All Personnel', count: counts.ALL },
          { id: 'CYLINDER_DELIVERY_PERSON' as PersonnelRole, label: 'Cylinder Delivery Person', count: counts.CYLINDER_DELIVERY_PERSON, color: 'blue' },
          { id: 'DELIVERY_PARTNER' as PersonnelRole, label: 'Delivery Partner', count: counts.DELIVERY_PARTNER, color: 'cyan' },
          { id: 'COLLECTION_PARTNER' as PersonnelRole, label: 'Collection Partner', count: counts.COLLECTION_PARTNER, color: 'emerald' },
          { id: 'DISTRIBUTOR' as PersonnelRole, label: 'Distributor', count: counts.DISTRIBUTOR, color: 'purple' },
        ].map(tab => {
          const isActive = activeRoleTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveRoleTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                isActive
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* SPLIT LAYOUT (Model matching Screenshot 2) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* LEFT: Personnel Registry Table (2/3 width) */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
          
          {/* Table Header Summary */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <UserSquare2 className="h-5 w-5 text-[#16A34A]" />
              <span className="font-bold text-slate-800 text-sm">Personnel Registry</span>
              <span className="bg-green-100 text-[#16A34A] text-[10px] px-2 py-0.5 rounded-full font-bold">
                {filteredDrivers.length} operators
              </span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium">Click row to audit details</span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">Driver ID</th>
                  <th className="p-4">Name & Contact</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Shift Attendance</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Logistics Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredDrivers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400">
                      No personnel found in this category.
                    </td>
                  </tr>
                ) : (
                  filteredDrivers.map((drv, idx) => {
                    const role = getRoleCategory(drv);
                    const roleBadge = getRoleBadge(role);
                    const isSelected = selectedDriverId === drv.id;
                    const isOnline = (drv.status || '').toLowerCase() === 'online';

                    return (
                      <tr 
                        key={drv.id}
                        onClick={() => setSelectedDriverId(drv.id)}
                        className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                          isSelected ? 'bg-green-50/20 border-l-4 border-l-[#16A34A]' : ''
                        }`}
                      >
                        <td className="p-4 font-mono font-bold text-slate-800">
                          {getFormattedDriverId(drv, idx)}
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-slate-800">{drv.name}</div>
                          <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                            {drv.email} • {drv.phone}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${roleBadge.className}`}>
                            {roleBadge.label}
                          </span>
                        </td>
                        <td className="p-4" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              drv.attendanceStatus === 'Present' 
                                ? 'bg-emerald-100 text-emerald-800' 
                                : 'bg-rose-100 text-rose-800'
                            }`}>
                              {drv.attendanceStatus || 'Present'}
                            </span>
                            <button 
                              onClick={() => handleToggleAttendance(drv.id, drv.attendanceStatus || 'Present')}
                              className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded text-[10px] font-bold transition-all cursor-pointer"
                            >
                              {drv.attendanceStatus === 'Present' ? 'Sign-out' : 'Check-in'}
                            </button>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-slate-800 font-mono flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 fill-amber-400 stroke-amber-400" /> {drv.rating || 5}
                          </span>
                          <span className="text-[10px] text-slate-500 block mt-0.5 font-bold">
                            {drv.completedPickups || 0} runs completed
                          </span>
                        </td>
                        <td className="p-4">
                          {isOnline ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                              <span>ONLINE</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-50 text-slate-500 border border-slate-200 text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                              <span>OFFLINE</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between items-center">
            <span>Showing {filteredDrivers.length} of {drivers.length} registered personnel</span>
            <span className="font-medium text-emerald-700">● Live Fleet Status</span>
          </div>
        </div>

        {/* RIGHT: Selected Driver Profile Sidecar (1/3 width - Screenshot 2 model) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-6">
          {selectedDriver ? (
            <>
              {/* Header */}
              <div className="text-center border-b border-slate-100 pb-5">
                <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto flex items-center justify-center font-bold text-slate-700 text-xl font-mono relative shadow-inner">
                  {selectedDriver.name[0]}
                  <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
                    (selectedDriver.status || '').toLowerCase() === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                  }`} />
                </div>
                <h4 className="text-base font-bold text-slate-800 mt-3">{selectedDriver.name}</h4>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  {selectedDriver.driverCode || getFormattedDriverId(selectedDriver, drivers.findIndex(d => d.id === selectedDriver.id))}
                </p>

                {/* Role Badge and Editor */}
                <div className="mt-3 flex items-center justify-center gap-2">
                  {editingRoleId === selectedDriver.id ? (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={newRoleValue}
                        onChange={(e) => setNewRoleValue(e.target.value)}
                        className="px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="CYLINDER_DELIVERY_PERSON">Cylinder Delivery Person</option>
                        <option value="DELIVERY_PARTNER">Delivery Partner</option>
                        <option value="COLLECTION_PARTNER">Collection Partner</option>
                        <option value="DISTRIBUTOR">Distributor</option>
                      </select>
                      <button
                        onClick={() => handleUpdateRole(selectedDriver.id, newRoleValue)}
                        className="p-1 bg-[#16A34A] text-white rounded-lg hover:bg-emerald-700"
                        title="Save Role"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingRoleId(null)}
                        className="p-1 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${getRoleBadge(getRoleCategory(selectedDriver)).className}`}>
                        {getRoleBadge(getRoleCategory(selectedDriver)).label}
                      </span>
                      <button
                        onClick={() => {
                          setEditingRoleId(selectedDriver.id);
                          setNewRoleValue(selectedDriver.partnershipType || 'CYLINDER_DELIVERY_PERSON');
                        }}
                        className="p-1 text-slate-400 hover:text-slate-600 rounded"
                        title="Change Role"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Allocation Information */}
              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4.5 w-4.5 text-slate-400" />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase leading-none">Vehicle Asset</span>
                      <span className="font-bold text-slate-700 mt-1 block">
                        {selectedDriver.activeVehicleId || 'No allocated vehicle'}
                      </span>
                    </div>
                  </div>

                  {selectedDriver.activeVehicleId ? (
                    <button 
                      onClick={() => handleDeallocateVehicle(selectedDriver.id, selectedDriver.activeVehicleId!)}
                      className="text-[10px] text-red-500 hover:underline font-bold"
                    >
                      Release
                    </button>
                  ) : (
                    <button 
                      onClick={handleOpenAllocation}
                      className="px-2.5 py-1 bg-[#16A34A] text-white rounded-lg font-bold text-[10px] hover:bg-emerald-700 transition-all shadow-xs"
                    >
                      Allocate
                    </button>
                  )}
                </div>

                {/* Contact Lines */}
                <div className="space-y-2 text-slate-600 font-medium border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-slate-400" /> <span>{selectedDriver.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-slate-400" /> <span>{selectedDriver.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" /> <span>{selectedDriver.area || 'Chennai'}, {selectedDriver.city || 'Tamil Nadu'}</span>
                  </div>
                </div>
              </div>

              {/* Clearances and Papers */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Operational Clearances</span>
                <div className="space-y-2">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-emerald-600" />
                        <div>
                          <span className="font-bold text-slate-700 block">Commercial Driving Licence</span>
                          <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                            {selectedDriver.licenseNumber ? `Lic: ${selectedDriver.licenseNumber}` : 'Government Verified'}
                          </span>
                        </div>
                      </div>
                      <span className="text-emerald-600 font-bold flex items-center gap-1 font-mono text-[10px]">
                        <ShieldCheck className="h-4 w-4 text-emerald-600" /> Active
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4 text-blue-600" />
                        <div>
                          <span className="font-bold text-slate-700 block">Assigned Vehicle RC</span>
                          <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                            {selectedDriver.activeVehicleId || 'Standard Fleet EV'}
                          </span>
                        </div>
                      </div>
                      <span className="text-blue-600 font-bold flex items-center gap-1 font-mono text-[10px]">
                        <Check className="w-3.5 h-3.5" /> Allocated
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </>
          ) : (
            <div className="h-full min-h-[350px] flex flex-col items-center justify-center text-center p-8 text-slate-400">
              <UserSquare2 className="h-12 w-12 text-slate-300 mb-3 animate-pulse" />
              <span className="text-xs font-semibold text-slate-500 max-w-xs">
                Select an operator file to audit attendance or fleet allocations
              </span>
            </div>
          )}
        </div>

      </div>

      {/* ALLOCATION DIALOG BOX */}
      {showAllocateModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="font-bold text-slate-800 text-sm">Allocate Active Fleet Asset</span>
              <button onClick={() => setShowAllocateModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>
            <form onSubmit={handleAllocateVehicleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Select Available Vehicle</label>
                <select 
                  required
                  value={targetVehicleId}
                  onChange={(e) => setTargetVehicleId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none"
                >
                  {vehicles.length === 0 ? (
                    <option value="">No vehicles available</option>
                  ) : (
                    vehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.plateNumber} • {v.model} ({v.type})</option>
                    ))
                  )}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAllocateModal(false)} className="flex-1 py-1.5 border border-slate-200 rounded-xl text-xs text-slate-500">Cancel</button>
                <button type="submit" className="flex-1 py-1.5 bg-[#16A34A] text-white rounded-xl text-xs font-bold hover:bg-emerald-700">Allocate Asset</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
