import React, { useState, useEffect, useMemo } from 'react';
import { 
  Handshake, 
  Search, 
  Filter, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  X, 
  MapPin, 
  Phone, 
  Mail, 
  Building2, 
  FileText,
  RefreshCw,
  Globe,
  Smartphone,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  User,
  CreditCard,
  Truck,
  FileCheck,
  Image as ImageIcon
} from 'lucide-react';
import { adminApi } from '../utils/api';
import SourceBadge from './SourceBadge';
import { dedupeById } from '../utils/helpers';

const resolveDocUrl = (url?: string | null): string => {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `http://localhost:8082${trimmed}`;
  }
  return `http://localhost:8082/api/v1/upload/files/${trimmed}`;
};

export const getPartnerRoleInfo = (app: any) => {
  let raw = String(app?.partnershipType || '').toUpperCase().trim();
  if (!raw || raw === 'GENERAL PARTNER' || raw === 'PARTNER') {
    const businessStr = String(app?.businessDetails || '').toLowerCase();
    const vehicleStr = String(app?.vehicleNumber || '').toLowerCase();
    if (businessStr.includes('plastic') || businessStr.includes('collection') || businessStr.includes('payload')) {
      raw = 'COLLECTION_PARTNER';
    } else if (businessStr.includes('distributor') || vehicleStr.includes('lorry')) {
      raw = 'DISTRIBUTOR';
    } else {
      raw = 'CYLINDER_DELIVERY_PARTNER';
    }
  }

  if (raw.includes('DISTRIBUTOR')) {
    return {
      label: 'Distributor',
      code: 'AAZ-DIS',
      badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
      iconColor: 'text-purple-600',
    };
  }
  if (raw.includes('CYLINDER')) {
    return {
      label: 'Cylinder Delivery Partner',
      code: 'AAZ-CDP',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
      iconColor: 'text-blue-600',
    };
  }
  if (raw.includes('DELIVERY')) {
    return {
      label: 'Delivery Partner',
      code: 'AAZ-CDP',
      badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      iconColor: 'text-cyan-600',
    };
  }
  return {
    label: 'Collection Partner',
    code: 'AAZ-WPP',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconColor: 'text-emerald-600',
  };
};

export default function PartnersView() {
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'plastic' | 'lpg'>('lpg');

  // Document Image Preview Lightbox State
  const [previewDoc, setPreviewDoc] = useState<{
    url: string;
    title: string;
    type: string;
    applicantName?: string;
    appNumber?: string;
  } | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewDoc) {
          setPreviewDoc(null);
        } else if (selectedApp) {
          setSelectedApp(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewDoc, selectedApp]);

  const fetchApplications = () => {
    setIsLoading(true);
    adminApi.getPartnerApplications()
      .then(data => {
        setApplications(dedupeById(data || []));
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleUpdateStatus = (id: string, newStatus: string) => {
    adminApi.updatePartnerApplicationStatus(id, newStatus)
      .then(() => {
        fetchApplications();
        if (selectedApp && selectedApp.id === id) {
          setSelectedApp({ ...selectedApp, status: newStatus });
        }
      })
      .catch((err) => alert(err.message || 'Failed to update status'));
  };

  const handleUpdatePartnershipType = (id: string, newType: string) => {
    adminApi.updatePartnerApplication(id, { partnershipType: newType })
      .then(() => {
        setApplications(prev => prev.map(a => a.id === id ? { ...a, partnershipType: newType } : a));
        if (selectedApp && selectedApp.id === id) {
          setSelectedApp({ ...selectedApp, partnershipType: newType });
        }
      })
      .catch((err) => alert(err.message || 'Failed to update partnership type'));
  };

  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      // Search text match
      const query = searchTerm.toLowerCase();
      const name = (app.fullName || app.applicantName || '').toLowerCase();
      const phone = (app.mobileNumber || app.phone || '').toLowerCase();
      const email = (app.email || '').toLowerCase();
      const city = (app.city || '').toLowerCase();
      const appNum = (app.applicationNumber || app.id || '').toLowerCase();
      const matchesSearch = !query || name.includes(query) || phone.includes(query) || email.includes(query) || city.includes(query) || appNum.includes(query);

      // Status filter
      const matchesStatus = statusFilter === 'All' || (app.status || 'PENDING').toUpperCase() === statusFilter.toUpperCase();

      // Source filter
      const srcNorm = (app.source || '').toUpperCase();
      let matchesSource = true;
      if (sourceFilter === 'Website') {
        matchesSource = srcNorm === 'WEBSITE' || srcNorm === 'WEB';
      } else if (sourceFilter === 'Mobile App') {
        matchesSource = srcNorm === 'MOBILE_APP' || srcNorm === 'APP';
      }

      return matchesSearch && matchesStatus && matchesSource;
    });
  }, [applications, searchTerm, statusFilter, sourceFilter]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Handshake className="h-7 w-7 text-emerald-600" />
            Partner Applications
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage franchisee, distributor, dealer, and waste collection partnership requests.
          </p>
        </div>
        <button
          onClick={fetchApplications}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 shadow-xs"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, phone, email, city, ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          {/* Applied From / Source Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Applied From:</span>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Sources</option>
              <option value="Website">Website</option>
              <option value="Mobile App">Mobile App</option>
            </select>
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3.5 px-4">Applicant</th>
                <th className="py-3.5 px-4">Partnership Type</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Applied Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Applied From</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-emerald-600" />
                    Loading partner applications...
                  </td>
                </tr>
              ) : filteredApplications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500 font-medium">
                    No partner applications found.
                  </td>
                </tr>
              ) : (
                filteredApplications.map((app) => {
                  const status = (app.status || 'PENDING').toUpperCase();
                  return (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{app.fullName || app.applicantName || 'N/A'}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-3 mt-0.5">
                          <span>{app.mobileNumber || app.phone || 'No phone'}</span>
                          {app.email && <span>• {app.email}</span>}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {(() => {
                          const r = getPartnerRoleInfo(app);
                          return (
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${r.badgeClass}`}>
                              <Building2 className={`w-3.5 h-3.5 ${r.iconColor}`} />
                              {r.label}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {app.city ? `${app.city}${app.state ? `, ${app.state}` : ''}` : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 text-xs">
                        {app.createdAt ? new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : (app.appliedDate || 'N/A')}
                      </td>
                      <td className="py-3.5 px-4">
                        {status === 'APPROVED' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Approved
                          </span>
                        ) : status === 'REJECTED' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                            <XCircle className="w-3.5 h-3.5 text-rose-600" /> Rejected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock className="w-3.5 h-3.5 text-amber-600" /> Pending
                          </span>
                        )}
                      </td>
                      {/* Applied From Column */}
                      <td className="py-3.5 px-4">
                        <SourceBadge source={app.source} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedApp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 p-6 space-y-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Handshake className="w-6 h-6 text-emerald-600" />
                  Partner Application Details
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  ID: <span className="font-mono text-slate-700">{selectedApp.applicationNumber || selectedApp.id}</span>
                </p>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Applied From Header Banner */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500 font-medium">Applied From</div>
                <div className="mt-1">
                  <SourceBadge source={selectedApp.source} className="px-3 py-1 text-sm font-semibold" />
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 font-medium">Current Status</div>
                <div className="mt-1">
                  {(selectedApp.status || 'PENDING').toUpperCase() === 'APPROVED' ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle className="w-3.5 h-3.5" /> Approved
                    </span>
                  ) : (selectedApp.status || 'PENDING').toUpperCase() === 'REJECTED' ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      <XCircle className="w-3.5 h-3.5" /> Rejected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      <Clock className="w-3.5 h-3.5" /> Pending Review
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Applicant Name</div>
                <div className="font-semibold text-slate-800">{selectedApp.fullName || selectedApp.applicantName || 'N/A'}</div>
              </div>

              <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 space-y-1.5">
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wider flex items-center justify-between">
                  <span>Partnership Role</span>
                  <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">Editable</span>
                </div>
                <select
                  value={selectedApp.partnershipType || 'CYLINDER_DELIVERY_PARTNER'}
                  onChange={(e) => handleUpdatePartnershipType(selectedApp.id, e.target.value)}
                  className="w-full text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-lg p-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="CYLINDER_DELIVERY_PARTNER">Cylinder Delivery Partner</option>
                  <option value="DELIVERY_PARTNER">Delivery Partner</option>
                  <option value="COLLECTION_PARTNER">Collection Partner</option>
                  <option value="DISTRIBUTOR">Distributor</option>
                </select>
              </div>

              <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wider flex items-center gap-1">
                  <Phone className="w-3 h-3" /> Mobile Number
                </div>
                <div className="font-semibold text-slate-800">{selectedApp.mobileNumber || selectedApp.phone || 'N/A'}</div>
              </div>

              <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wider flex items-center gap-1">
                  <Mail className="w-3 h-3" /> Email Address
                </div>
                <div className="font-semibold text-slate-800">{selectedApp.email || 'N/A'}</div>
              </div>

              <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Location
                </div>
                <div className="font-semibold text-slate-800">
                  {selectedApp.city ? `${selectedApp.city}${selectedApp.state ? `, ${selectedApp.state}` : ''}` : 'N/A'}
                </div>
              </div>

              <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wider flex items-center gap-1">
                  <FileText className="w-3 h-3" /> Applied Date
                </div>
                <div className="font-semibold text-slate-800">
                  {selectedApp.createdAt ? new Date(selectedApp.createdAt).toLocaleString('en-IN') : (selectedApp.appliedDate || 'N/A')}
                </div>
              </div>
            </div>

            {/* Parsed Partner Application Details (Vehicle & Documents) */}
            {(() => {
              let parsed: any = null;
              if (selectedApp.businessDetails) {
                try {
                  parsed = JSON.parse(selectedApp.businessDetails);
                } catch (e) {}
              }
              if (!parsed) {
                return selectedApp.businessDetails ? (
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Business Details</div>
                    <div className="bg-slate-50 p-4 rounded-xl text-slate-700 text-sm border border-slate-200">
                      {selectedApp.businessDetails}
                    </div>
                  </div>
                ) : null;
              }

              return (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    Collection Partner Application Details
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                    <div>
                      <div className="text-slate-500 font-medium">Vehicle Type</div>
                      <div className="font-bold text-slate-800 text-sm mt-0.5">{parsed.vehicleType || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-slate-500 font-medium">Vehicle Number</div>
                      <div className="font-bold text-slate-800 text-sm mt-0.5">{parsed.vehicleNumber || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-slate-500 font-medium">Make & Model</div>
                      <div className="font-bold text-slate-800 mt-0.5">{parsed.vehicleModel || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-slate-500 font-medium">Payload Capacity</div>
                      <div className="font-bold text-slate-800 mt-0.5">{parsed.payloadCapacity || 'N/A'}</div>
                    </div>
                    <div className="pt-2 border-t border-emerald-100 col-span-1 sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <div className="text-slate-500 font-medium">Aadhaar Number</div>
                        <div className="font-bold text-slate-800 font-mono mt-0.5">{parsed.aadhaarNumber || 'N/A'}</div>
                      </div>
                      <div>
                        <div className="text-slate-500 font-medium">Driving Licence</div>
                        <div className="font-bold text-slate-800 font-mono mt-0.5">{parsed.licenseNumber || 'N/A'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Uploaded Verification Documents Section */}
            {(() => {
              let parsed: any = {};
              if (selectedApp.businessDetails) {
                try {
                  parsed = JSON.parse(selectedApp.businessDetails);
                } catch (_) {}
              }

              const docItems = [
                {
                  id: 'photo',
                  title: 'Driver Profile Photo',
                  subtitle: selectedApp.fullName || selectedApp.applicantName || 'Applicant Photo',
                  url: selectedApp.photoUrl || parsed.photoUrl || '',
                  icon: User,
                  badge: 'Identity Proof',
                },
                {
                  id: 'aadhaar',
                  title: 'Aadhaar / Government ID',
                  subtitle: selectedApp.aadhaarNumber ? `No: ${selectedApp.aadhaarNumber}` : (parsed.aadhaarNumber ? `No: ${parsed.aadhaarNumber}` : 'Government ID Proof'),
                  url: selectedApp.aadhaarUrl || parsed.aadhaarUrl || '',
                  icon: CreditCard,
                  badge: 'Govt ID',
                },
                {
                  id: 'license',
                  title: 'Driving Licence',
                  subtitle: selectedApp.licenseNumber ? `No: ${selectedApp.licenseNumber}` : (parsed.licenseNumber ? `No: ${parsed.licenseNumber}` : 'Commercial / Transport DL'),
                  url: selectedApp.licenseUrl || parsed.licenseUrl || '',
                  icon: FileText,
                  badge: 'DL Proof',
                },
                {
                  id: 'rc',
                  title: 'Vehicle RC Certificate',
                  subtitle: selectedApp.vehicleNumber ? `Plate: ${selectedApp.vehicleNumber}` : (parsed.vehicleNumber ? `Plate: ${parsed.vehicleNumber}` : 'Vehicle Registration'),
                  url: selectedApp.rcUrl || parsed.rcUrl || '',
                  icon: Truck,
                  badge: 'RC Proof',
                },
              ];

              return (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-emerald-600" />
                      Uploaded Verification Documents
                    </div>
                    <span className="text-[11px] text-slate-400">Click any document to inspect full-size</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {docItems.map((doc) => {
                      const IconComp = doc.icon;
                      const hasDoc = Boolean(doc.url && doc.url.trim().length > 0);
                      const resolvedUrl = hasDoc ? resolveDocUrl(doc.url) : '';

                      return (
                        <div
                          key={doc.id}
                          className={`rounded-xl border p-3 flex flex-col justify-between transition-all ${
                            hasDoc 
                              ? 'bg-emerald-50/20 border-emerald-200 hover:border-emerald-400 hover:shadow-xs' 
                              : 'bg-slate-50/60 border-slate-200/80 border-dashed'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  hasDoc ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'
                                }`}>
                                  <IconComp className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-800 text-xs truncate">{doc.title}</div>
                                  <div className="text-[11px] text-slate-500 truncate">{doc.subtitle}</div>
                                </div>
                              </div>
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                                hasDoc ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200/70 text-slate-500'
                              }`}>
                                {hasDoc ? 'Uploaded ✓' : 'Not Uploaded'}
                              </span>
                            </div>

                            {/* Document Preview Box */}
                            {hasDoc ? (
                              <div 
                                onClick={() => {
                                  setPreviewDoc({
                                    url: resolvedUrl,
                                    title: `${doc.title} - ${selectedApp.applicationNumber || selectedApp.id}`,
                                    type: doc.title,
                                    applicantName: selectedApp.fullName || selectedApp.applicantName || 'Partner',
                                    appNumber: selectedApp.applicationNumber || selectedApp.id,
                                  });
                                  setZoomLevel(1);
                                }}
                                className="relative group cursor-pointer overflow-hidden rounded-lg border border-slate-200 bg-slate-900/5 aspect-video w-full flex items-center justify-center my-2"
                              >
                                <img
                                  src={resolvedUrl}
                                  alt={doc.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  onError={(e) => {
                                    const target = e.currentTarget;
                                    target.style.display = 'none';
                                    const parent = target.parentElement;
                                    if (parent) {
                                      parent.classList.add('bg-slate-100');
                                    }
                                  }}
                                />
                                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-semibold gap-1 backdrop-blur-2xs">
                                  <Eye className="w-5 h-5 text-white drop-shadow" />
                                  <span>Click to View</span>
                                </div>
                              </div>
                            ) : (
                              <div className="aspect-video w-full rounded-lg border border-dashed border-slate-200 bg-slate-100/50 flex flex-col items-center justify-center text-slate-400 text-xs my-2 gap-1">
                                <ImageIcon className="w-5 h-5 text-slate-300" />
                                <span className="text-[11px]">No file attached</span>
                              </div>
                            )}
                          </div>

                          {/* Action Button */}
                          {hasDoc && (
                            <button
                              type="button"
                              onClick={() => {
                                setPreviewDoc({
                                  url: resolvedUrl,
                                  title: `${doc.title} - ${selectedApp.applicationNumber || selectedApp.id}`,
                                  type: doc.title,
                                  applicantName: selectedApp.fullName || selectedApp.applicantName || 'Partner',
                                  appNumber: selectedApp.applicationNumber || selectedApp.id,
                                });
                                setZoomLevel(1);
                              }}
                              className="mt-1 w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 bg-white hover:bg-emerald-50 text-emerald-700 hover:text-emerald-800 border border-emerald-300/80 rounded-lg text-xs font-semibold shadow-2xs transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View Document Image
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Action Buttons */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors"
              >
                Close
              </button>

              {(selectedApp.status || 'PENDING').toUpperCase() !== 'APPROVED' && (
                <button
                  onClick={() => handleUpdateStatus(selectedApp.id, 'APPROVED')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold transition-colors shadow-xs"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve Application
                </button>
              )}

              {(selectedApp.status || 'PENDING').toUpperCase() !== 'REJECTED' && (
                <button
                  onClick={() => handleUpdateStatus(selectedApp.id, 'REJECTED')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-semibold transition-colors shadow-xs"
                >
                  <XCircle className="w-4 h-4" />
                  Reject Application
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Document Image Lightbox Viewer Modal */}
      {previewDoc && (
        <div 
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-60 animate-in fade-in duration-200"
          onClick={() => setPreviewDoc(null)}
        >
          <div 
            className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-slate-800/90 border-b border-slate-700/80">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    {previewDoc.type}
                    {previewDoc.appNumber && (
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                        {previewDoc.appNumber}
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Applicant: <span className="text-slate-200 font-medium">{previewDoc.applicantName}</span>
                  </p>
                </div>
              </div>

              {/* Toolbar Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  title="Zoom Out"
                  onClick={() => setZoomLevel((z) => Math.max(0.5, Math.round((z - 0.25) * 100) / 100))}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-slate-300 px-1.5 min-w-[3rem] text-center">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  title="Zoom In"
                  onClick={() => setZoomLevel((z) => Math.min(3, Math.round((z + 0.25) * 100) / 100))}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Reset Zoom"
                  onClick={() => setZoomLevel(1)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <div className="h-4 w-px bg-slate-700 mx-1" />
                <a
                  href={previewDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open image in new tab"
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  title="Close viewer (ESC)"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-rose-500/20 hover:text-rose-400 rounded-lg transition-colors ml-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Lightbox Body (Image viewport) */}
            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-950/60 min-h-[50vh] max-h-[72vh]">
              <div 
                className="transition-transform duration-150 ease-out origin-center flex items-center justify-center"
                style={{ transform: `scale(${zoomLevel})` }}
              >
                <img
                  src={previewDoc.url}
                  alt={previewDoc.title}
                  className="max-h-[66vh] max-w-full rounded-lg shadow-2xl object-contain border border-slate-800"
                  onError={(e) => {
                    const img = e.currentTarget;
                    img.style.display = 'none';
                    const parent = img.parentElement;
                    if (parent && !parent.querySelector('.doc-fallback')) {
                      const div = document.createElement('div');
                      div.className = 'doc-fallback p-8 text-center text-slate-400 bg-slate-800/80 rounded-xl border border-slate-700 max-w-md';
                      div.innerHTML = `<div class="font-bold text-slate-200 mb-1">Image Preview Unavailable</div><div class="text-xs text-slate-400 mb-3">The document file could not be displayed directly.</div><a href="${previewDoc.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold">Open Raw File Link</a>`;
                      parent.appendChild(div);
                    }
                  }}
                />
              </div>
            </div>

            {/* Lightbox Footer */}
            <div className="px-5 py-2.5 bg-slate-800/90 border-t border-slate-700/80 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                Verified Document Proof • {previewDoc.title}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-slate-500">Press ESC or click backdrop to close</span>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-md text-xs font-medium transition-colors cursor-pointer"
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
