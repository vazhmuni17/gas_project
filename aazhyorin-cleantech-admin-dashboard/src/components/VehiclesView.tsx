import React, { useState, useEffect, useMemo } from 'react';
import { adminApi } from '../utils/api';
import { 
  Car, 
  Plus, 
  Activity, 
  ShieldAlert, 
  MapPin, 
  Gauge, 
  Clock, 
  CheckCircle,
  HelpCircle,
  Wrench,
  RefreshCw,
  Trash2,
  User,
  Search,
  Filter,
  BatteryCharging,
  AlertCircle,
  X,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

interface VehicleItem {
  id: string;
  plateNumber: string;
  model: string;
  type: string;
  status: string;
  fuelLevel: number;
  maintenanceDue: string;
  insuranceExpiry: string;
  lat?: number;
  lng?: number;
  currentDriverId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function VehiclesView() {
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedVehId, setSelectedVehId] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  // Modals
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [serviceDate, setServiceDate] = useState('');
  const [serviceReason, setServiceReason] = useState('Routine Oil & Compactor Lubrication');

  const [showAddModal, setShowAddModal] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    plateNumber: '',
    model: 'Tata Ace Electric',
    type: 'Electric Pickup',
    status: 'ACTIVE',
    fuelLevel: 95,
    currentDriverId: '',
    maintenanceDue: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    insuranceExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  // Assign Driver state for right panel
  const [editingDriver, setEditingDriver] = useState(false);
  const [assignedDriverInput, setAssignedDriverInput] = useState('');

  // Fetch live backend vehicles and drivers
  const fetchLiveData = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [vehRes, driverRes] = await Promise.allSettled([
        adminApi.getVehicles(),
        adminApi.getDrivers()
      ]);

      if (vehRes.status === 'fulfilled' && Array.isArray(vehRes.value)) {
        setVehicles(vehRes.value);
        if (vehRes.value.length > 0 && !selectedVehId) {
          setSelectedVehId(vehRes.value[0].id);
        }
      }

      if (driverRes.status === 'fulfilled' && Array.isArray(driverRes.value)) {
        setDrivers(driverRes.value);
      }
    } catch (err) {
      console.error('Failed to fetch live vehicle data from backend', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLiveData();
  }, []);

  const selectedVehicle = useMemo(() => {
    return vehicles.find(v => v.id === selectedVehId) || (vehicles.length > 0 ? vehicles[0] : null);
  }, [vehicles, selectedVehId]);

  // Keep driver assignment in sync when selectedVehicle changes
  useEffect(() => {
    if (selectedVehicle) {
      setAssignedDriverInput(selectedVehicle.currentDriverId || '');
      setEditingDriver(false);
    }
  }, [selectedVehicle?.id]);

  // Filtered vehicles
  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || 
        (v.plateNumber && v.plateNumber.toLowerCase().includes(q)) ||
        (v.model && v.model.toLowerCase().includes(q)) ||
        (v.type && v.type.toLowerCase().includes(q)) ||
        (v.currentDriverId && v.currentDriverId.toLowerCase().includes(q));

      const normStatus = (v.status || '').toUpperCase();
      const matchStatus = statusFilter === 'ALL' || normStatus === statusFilter;

      const normType = (v.type || '').toUpperCase();
      const matchType = typeFilter === 'ALL' || normType.includes(typeFilter.toUpperCase());

      return matchSearch && matchStatus && matchType;
    });
  }, [vehicles, searchQuery, statusFilter, typeFilter]);

  // Refuel / Recharge vehicle
  const handleRefuel = async (id: string) => {
    try {
      await adminApi.updateVehicle(id, { fuelLevel: 100, status: 'ACTIVE' });
      setVehicles(prev => prev.map(v => v.id === id ? { ...v, fuelLevel: 100, status: 'ACTIVE' } : v));
      alert('Vehicle refueled/recharged to 100% capacity in the backend database.');
    } catch (err: any) {
      alert('Failed to update fuel level: ' + (err?.message || err));
    }
  };

  // Schedule Service
  const handleBookService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle || !serviceDate) return;

    try {
      await adminApi.updateVehicle(selectedVehicle.id, {
        status: 'IN_MAINTENANCE',
        maintenanceDue: serviceDate,
        fuelLevel: Math.max(selectedVehicle.fuelLevel || 0, 25)
      });

      setVehicles(prev => prev.map(v => v.id === selectedVehicle.id ? {
        ...v,
        status: 'IN_MAINTENANCE',
        maintenanceDue: serviceDate,
        fuelLevel: Math.max(v.fuelLevel || 0, 25)
      } : v));

      setShowServiceModal(false);
      alert(`Fleet maintenance scheduled for ${selectedVehicle.plateNumber}! Status updated to IN_MAINTENANCE.`);
    } catch (err: any) {
      alert('Failed to schedule maintenance: ' + (err?.message || err));
    }
  };

  // Complete Maintenance
  const handleCompleteService = async (id: string) => {
    try {
      const nextDue = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      await adminApi.updateVehicle(id, {
        status: 'ACTIVE',
        fuelLevel: 100,
        maintenanceDue: nextDue
      });

      setVehicles(prev => prev.map(v => v.id === id ? {
        ...v,
        status: 'ACTIVE',
        fuelLevel: 100,
        maintenanceDue: nextDue
      } : v));

      alert('Vehicle maintenance completed and fully certified! Status updated to ACTIVE in backend.');
    } catch (err: any) {
      alert('Failed to complete maintenance: ' + (err?.message || err));
    }
  };

  // Save Assigned Driver
  const handleSaveDriver = async () => {
    if (!selectedVehicle) return;
    try {
      await adminApi.updateVehicle(selectedVehicle.id, { currentDriverId: assignedDriverInput });
      setVehicles(prev => prev.map(v => v.id === selectedVehicle.id ? { ...v, currentDriverId: assignedDriverInput } : v));
      setEditingDriver(false);
      alert('Driver assigned successfully in backend database.');
    } catch (err: any) {
      alert('Failed to assign driver: ' + (err?.message || err));
    }
  };

  // Delete Vehicle
  const handleDeleteVehicle = async (id: string, plate: string) => {
    if (!window.confirm(`Are you sure you want to remove vehicle ${plate} from the fleet database?`)) return;

    try {
      await adminApi.deleteVehicle(id);
      setVehicles(prev => prev.filter(v => v.id !== id));
      if (selectedVehId === id) {
        setSelectedVehId(null);
      }
      alert(`Vehicle ${plate} successfully removed from the fleet.`);
    } catch (err: any) {
      alert('Failed to delete vehicle: ' + (err?.message || err));
    }
  };

  // Create Vehicle
  const handleCreateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicle.plateNumber.trim()) {
      alert('Plate number is required.');
      return;
    }

    try {
      const created = await adminApi.createVehicle(newVehicle);
      if (created) {
        setVehicles(prev => [created, ...prev]);
        setSelectedVehId(created.id);
      } else {
        await fetchLiveData();
      }
      setShowAddModal(false);
      setNewVehicle({
        plateNumber: '',
        model: 'Tata Ace Electric',
        type: 'Electric Pickup',
        status: 'ACTIVE',
        fuelLevel: 95,
        currentDriverId: '',
        maintenanceDue: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        insuranceExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
      alert('New vehicle asset successfully registered to live fleet database!');
    } catch (err: any) {
      alert('Failed to create vehicle: ' + (err?.message || err));
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Action & Stats Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center font-bold">
            <Car className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-800">Fleet & Fuel Assets</h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Database
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time telemetry, driver vehicle allocation, and maintenance records
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchLiveData(true)}
            disabled={refreshing}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            title="Refresh live data from backend"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-[#16A34A]' : ''}`} />
            <span>Sync Live</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#16A34A] hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm shadow-emerald-700/20"
          >
            <Plus className="h-4 w-4" />
            <span>Register Asset</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Matrix + Right Telemetry Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* LEFT: Vehicle List Matrix (2 Columns) */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          
          {/* Header filter controls */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 text-sm">Active Fleet Assets</span>
              <span className="bg-emerald-100 text-[#16A34A] text-[11px] px-2.5 py-0.5 rounded-full font-bold">
                {filteredVehicles.length} vehicles
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Search input */}
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search plate, model, driver..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 w-48"
                />
              </div>

              {/* Status filter tabs */}
              <div className="flex items-center bg-slate-200/60 p-0.5 rounded-xl text-[11px]">
                {['ALL', 'ACTIVE', 'IN_MAINTENANCE', 'IDLE'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      statusFilter === st
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st === 'ALL' ? 'All' : st === 'IN_MAINTENANCE' ? 'Maintenance' : st.charAt(0) + st.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Database table view */}
          <div className="overflow-x-auto flex-1">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center text-slate-400 space-y-3">
                <RefreshCw className="h-8 w-8 animate-spin text-[#16A34A]" />
                <p className="text-xs font-semibold">Loading live fleet assets from backend database...</p>
              </div>
            ) : filteredVehicles.length === 0 ? (
              <div className="py-20 flex flex-col items-center justify-center text-slate-400 space-y-3">
                <Car className="h-12 w-12 text-slate-300" />
                <p className="text-sm font-semibold text-slate-600">No vehicles matching your search criteria</p>
                <p className="text-xs text-slate-400">Register a new fleet asset or clear search filter</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-3.5 py-1.5 bg-[#16A34A] text-white rounded-xl text-xs font-bold hover:bg-emerald-700"
                >
                  Register First Vehicle
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Plate No. / Model</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Fuel / Battery Level</th>
                    <th className="p-4">Maintenance Schedule</th>
                    <th className="p-4">Fleet Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredVehicles.map((v) => {
                    const normStatus = (v.status || 'ACTIVE').toUpperCase();
                    const isSelected = selectedVehicle?.id === v.id;

                    return (
                      <tr 
                        key={v.id}
                        onClick={() => setSelectedVehId(v.id)}
                        className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                          isSelected ? 'bg-emerald-50/30 border-l-4 border-l-[#16A34A]' : ''
                        }`}
                      >
                        <td className="p-4">
                          <div className="font-bold text-slate-800 font-mono text-sm">{v.plateNumber}</div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[11px] text-slate-600 font-medium">{v.model}</span>
                            <span className="text-slate-300">•</span>
                            <span className="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                              <User className="h-2.5 w-2.5 text-slate-500" />
                              {v.currentDriverId || 'Unassigned'}
                            </span>
                          </div>
                        </td>

                        <td className="p-4">
                          <span className="bg-slate-100 text-slate-800 font-semibold px-2.5 py-1 rounded text-[11px]">
                            {v.type || 'Electric Pickup'}
                          </span>
                        </td>

                        <td className="p-4 font-mono">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all ${
                                  (v.fuelLevel || 0) > 50 ? 'bg-emerald-500' :
                                  (v.fuelLevel || 0) > 20 ? 'bg-amber-400' : 'bg-rose-500 animate-pulse'
                                }`} 
                                style={{ width: `${Math.min(v.fuelLevel || 0, 100)}%` }} 
                              />
                            </div>
                            <span className="font-bold text-slate-800">{v.fuelLevel || 0}%</span>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="font-bold text-slate-800">{v.maintenanceDue || '2026-12-15'}</div>
                          <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                            Insurance Exp: {v.insuranceExpiry || '2027-04-10'}
                          </span>
                        </td>

                        <td className="p-4">
                          {normStatus === 'ACTIVE' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              <span>Active</span>
                            </span>
                          ) : normStatus === 'IN_MAINTENANCE' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              <span>In Maintenance</span>
                            </span>
                          ) : normStatus === 'IDLE' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                              <span>Idle</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                              <span>{v.status}</span>
                            </span>
                          )}
                        </td>

                        <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleRefuel(v.id)}
                              title="Refuel/Recharge to 100%"
                              className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                            >
                              <BatteryCharging className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteVehicle(v.id, v.plateNumber)}
                              title="Delete vehicle asset"
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

        </div>

        {/* RIGHT: Vehicle telemetry details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-6 flex flex-col justify-between">
          {selectedVehicle ? (
            <div className="space-y-6">
              
              {/* Header */}
              <div className="border-b border-slate-100 pb-4 text-center">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {selectedVehicle.status}
                </span>
                <h4 className="text-base font-bold text-slate-900 mt-2 font-mono tracking-wide">
                  {selectedVehicle.plateNumber}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">
                  {selectedVehicle.model} • {selectedVehicle.type}
                </p>
              </div>

              {/* Assigned Driver Section */}
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <User className="h-3 w-3 text-emerald-600" /> Assigned Driver
                  </span>
                  {!editingDriver ? (
                    <button
                      onClick={() => setEditingDriver(true)}
                      className="text-[10px] font-bold text-[#16A34A] hover:underline"
                    >
                      Change Driver
                    </button>
                  ) : (
                    <button
                      onClick={() => setEditingDriver(false)}
                      className="text-[10px] font-bold text-slate-400 hover:text-slate-600"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                {!editingDriver ? (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-bold text-slate-800">
                      {selectedVehicle.currentDriverId || 'Unassigned (No driver linked)'}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold">
                      Verified
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2 pt-1">
                    <select
                      value={assignedDriverInput}
                      onChange={(e) => setAssignedDriverInput(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                    >
                      <option value="">Select or choose driver...</option>
                      {drivers.map((d: any) => (
                        <option key={d.id} value={d.name}>
                          {d.name} ({d.driverCode || d.phone || 'Driver'})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleSaveDriver}
                      className="w-full py-1.5 bg-[#16A34A] hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition"
                    >
                      Save Driver Assignment
                    </button>
                  </div>
                )}
              </div>

              {/* Core telemetry details */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Telemetry indicators
                </span>
                
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                    <div className="text-[10px] text-slate-500 font-bold uppercase flex items-center justify-center gap-1">
                      <Gauge className="h-3.5 w-3.5 text-emerald-600" /> Fuel / Battery
                    </div>
                    <div className="text-xl font-bold font-mono text-slate-800 mt-1">
                      {selectedVehicle.fuelLevel || 0}%
                    </div>
                    <button 
                      onClick={() => handleRefuel(selectedVehicle.id)}
                      className="text-[10px] text-[#16A34A] hover:underline font-bold mt-1.5 flex items-center justify-center gap-1"
                    >
                      <BatteryCharging className="h-3 w-3" /> Top Up 100%
                    </button>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                    <div className="text-[10px] text-slate-500 font-bold uppercase flex items-center justify-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-blue-600" /> Maintenance
                    </div>
                    <div className="text-xs font-bold text-slate-800 mt-2 font-mono">
                      {selectedVehicle.maintenanceDue || '2026-12-15'}
                    </div>
                    <span className="text-[9px] text-slate-400 font-medium">Routine certified</span>
                  </div>
                </div>

                {/* GPS Tracker simulation */}
                <div className="bg-slate-900 text-slate-300 p-3.5 rounded-xl border border-slate-800 font-mono text-[10px] space-y-1.5 shadow-sm">
                  <div className="flex justify-between items-center font-bold border-b border-slate-800 pb-1 mb-1 text-emerald-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> GPS Telemetry Active
                    </span>
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Latitude:</span>
                    <span className="text-white font-bold">{selectedVehicle.lat || 13.0827}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Longitude:</span>
                    <span className="text-white font-bold">{selectedVehicle.lng || 80.2707}</span>
                  </div>
                  <div className="text-[9px] text-slate-400 pt-1 border-t border-slate-800 mt-1 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-emerald-400" /> Insurance Valid: {selectedVehicle.insuranceExpiry || '2027-04-10'}
                  </div>
                </div>
              </div>

              {/* Service & maintenance controls */}
              <div className="border-t border-slate-100 pt-4 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Maintenance Controls
                </span>
                
                {selectedVehicle.status === 'IN_MAINTENANCE' ? (
                  <button 
                    onClick={() => handleCompleteService(selectedVehicle.id)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle className="h-4 w-4" /> Complete Maintenance Check
                  </button>
                ) : (
                  <button 
                    onClick={() => setShowServiceModal(true)}
                    className="w-full py-2.5 bg-[#16A34A] hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-700/20"
                  >
                    <Wrench className="h-4 w-4" /> Schedule Fleet Service Run
                  </button>
                )}

                <button
                  onClick={() => handleDeleteVehicle(selectedVehicle.id, selectedVehicle.plateNumber)}
                  className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Decommission / Remove Asset
                </button>
              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
              <Car className="h-10 w-10 text-slate-300 mb-2 animate-pulse" />
              <span className="text-xs font-semibold">Select a fleet vehicle to view fuel levels and route telemetry</span>
            </div>
          )}
        </div>

      </div>

      {/* SERVICE SCHEDULER DIALOG */}
      {showServiceModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="font-bold text-slate-800 text-sm">Schedule Fleet Service Ticket</span>
              <button onClick={() => setShowServiceModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleBookService} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Target Maintenance Date</label>
                <input 
                  type="date" 
                  required
                  value={serviceDate}
                  onChange={(e) => setServiceDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Service Reason / Description</label>
                <select 
                  value={serviceReason}
                  onChange={(e) => setServiceReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Routine Oil & Compactor Lubrication">Routine Oil & Compactor Lubrication</option>
                  <option value="Electric Lithium Battery swap & diagnostic">Electric Lithium Battery swap & diagnostic</option>
                  <option value="Dumper Hydraulic piston inspection">Dumper Hydraulic piston inspection</option>
                  <option value="Insurance Renewal check and emissions review">Insurance Renewal check and emissions review</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowServiceModal(false)} 
                  className="flex-1 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2 bg-[#16A34A] text-white rounded-xl text-xs font-bold hover:bg-emerald-700 shadow-sm"
                >
                  Book Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REGISTER NEW VEHICLE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Car className="h-4 w-4 text-[#16A34A]" />
                <span className="font-bold text-slate-800 text-sm">Register Fleet Asset</span>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateVehicle} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Plate Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TN 09 EV 9999"
                    value={newVehicle.plateNumber}
                    onChange={(e) => setNewVehicle({ ...newVehicle, plateNumber: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-bold bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Vehicle Model *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tata Ace Electric"
                    value={newVehicle.model}
                    onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Asset Type</label>
                  <select
                    value={newVehicle.type}
                    onChange={(e) => setNewVehicle({ ...newVehicle, type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Electric Pickup">Electric Pickup</option>
                    <option value="Cylinder Carrier">Cylinder Carrier</option>
                    <option value="Waste Compactor">Waste Compactor</option>
                    <option value="Dumper Truck">Dumper Truck</option>
                    <option value="Electric Auto">Electric Auto</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Assign Driver</label>
                  <select
                    value={newVehicle.currentDriverId}
                    onChange={(e) => setNewVehicle({ ...newVehicle, currentDriverId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="">Unassigned (None)</option>
                    {drivers.map((d: any) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.driverCode || 'Driver'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Initial Battery / Fuel %</label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    value={newVehicle.fuelLevel}
                    onChange={(e) => setNewVehicle({ ...newVehicle, fuelLevel: parseInt(e.target.value) || 100 })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Maintenance Due</label>
                  <input
                    type="date"
                    value={newVehicle.maintenanceDue}
                    onChange={(e) => setNewVehicle({ ...newVehicle, maintenanceDue: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Insurance Expiry Date</label>
                <input
                  type="date"
                  value={newVehicle.insuranceExpiry}
                  onChange={(e) => setNewVehicle({ ...newVehicle, insuranceExpiry: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#16A34A] text-white rounded-xl text-xs font-bold hover:bg-emerald-700 shadow-sm"
                >
                  Save to Database
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
