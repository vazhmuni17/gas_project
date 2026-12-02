import React, { useState, useMemo, useEffect } from 'react';
import { adminApi } from '../utils/api';
import { dedupeById } from '../utils/helpers';
import { saveSupportTickets } from '../data/mockData';
import { SupportTicket } from '../types';
import SourceBadge from './SourceBadge';

import { 
  AlertTriangle,
  Search, 
  Filter, 
  Plus, 
  Clock, 
  CheckCircle, 
  XCircle, 
  User, 
  Phone, 
  Mail, 
  Check, 
  X, 
  ChevronRight, 
  ShieldAlert, 
  HelpCircle, 
  ArrowRight,
  FileText,
  Download,
  Send,
  MessageSquare,
  Eye,
  UserCheck
} from 'lucide-react';

export default function ComplaintsView() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  // SLA ticker
  const [timeTicker, setTimeTicker] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTimeTicker(prev => prev + 1), 15000);
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    adminApi.getSupportTickets().then(data => {
      const normalized = (data || []).map((t: any) => {
        let st = t.status || 'Open';
        const stUp = String(st).toUpperCase().replace(/ /g, '_');
        if (stUp === 'RESOLVED') st = 'Resolved';
        else if (stUp === 'IN_PROGRESS' || stUp === 'INPROGRESS') st = 'In Progress';
        else if (stUp === 'OPEN') st = 'Open';
        else if (stUp === 'CLOSED') st = 'Closed';
        return {
          ...t,
          status: st,
          customerName: t.customerName || t.name || 'Customer',
          customerPhone: t.customerPhone || t.phone || t.mobileNumber || ''
        };
      });
      setTickets(dedupeById(normalized));
    }).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter complaints
  const filteredComplaints = useMemo(() => {
    return tickets.filter(t => {
      const catUpper = String(t.category || '').toUpperCase();
      const titleUpper = String(t.title || t.subject || '').toUpperCase();
      const isComplaint = 
        catUpper === 'COMPLAINT' || 
        catUpper.includes('COMPLAINT') ||
        titleUpper.includes('COMPLAINT') ||
        catUpper.includes('LEAK') ||
        catUpper.includes('BILLING') ||
        catUpper.includes('MISSED') ||
        catUpper.includes('DELAY') ||
        t.priority === 'High' ||
        t.priority === 'HIGH';

      if (!isComplaint) return false;

      if (statusFilter !== 'All' && String(t.status || '').toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }
      if (priorityFilter !== 'All' && String(t.priority || '').toLowerCase() !== priorityFilter.toLowerCase()) {
        return false;
      }

      if (localSearch.trim()) {
        const query = localSearch.toLowerCase();
        const matchId = t.id?.toLowerCase().includes(query);
        const matchCust = t.customerName?.toLowerCase().includes(query);
        const matchPhone = (t.customerPhone || t.phone || '').toLowerCase().includes(query);
        const matchTitle = (t.title || t.subject || '').toLowerCase().includes(query);
        if (!matchId && !matchCust && !matchPhone && !matchTitle) return false;
      }

      return true;
    });
  }, [tickets, statusFilter, priorityFilter, localSearch, timeTicker]);

  // Selected complaint ticket
  const selectedTicket = useMemo(() => {
    return tickets.find(t => t.id === selectedTicketId) || null;
  }, [tickets, selectedTicketId]);

  // Action state
  const [resolutionText, setResolutionText] = useState('');
  const [assignExec, setAssignExec] = useState('Sarah Jenkins');

  const handleUpdateStatus = (id: string, newStatus: string) => {
    const updated = tickets.map(t => {
      if (t.id === id) {
        return {
          ...t,
          status: newStatus,
          resolutionSummary: newStatus === 'Resolved' ? (resolutionText || 'Resolved by admin executive.') : t.resolutionSummary
        };
      }
      return t;
    });
    setTickets(updated);
    saveSupportTickets(updated);

    const backendStatus = newStatus === 'Resolved' ? 'RESOLVED' : newStatus === 'In Progress' ? 'IN_PROGRESS' : newStatus.toUpperCase();
    adminApi.updateSupportTicket(id, {
      status: backendStatus,
      resolutionNotes: resolutionText || 'Resolved by admin executive.',
      resolutionSummary: resolutionText || 'Resolved by admin executive.'
    }).catch(() => {});
  };

  const handleAssign = (id: string) => {
    const updated = tickets.map(t => {
      if (t.id === id) {
        return { ...t, assignedExecutive: assignExec, status: 'In Progress' };
      }
      return t;
    });
    setTickets(updated);
    saveSupportTickets(updated);

    adminApi.updateSupportTicket(id, {
      assignedTo: assignExec,
      assignedExecutive: assignExec,
      status: 'IN_PROGRESS'
    }).catch(() => {});
  };

  const getSlaBadge = (ticket: any) => {
    if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
      return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-700">Resolved</span>;
    }
    const isBreached = ticket.slaBreached || (ticket.slaDeadline && new Date(ticket.slaDeadline).getTime() < Date.now());
    if (isBreached) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-700 animate-pulse flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> SLA Breached</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-700 flex items-center gap-1"><Clock className="w-3 h-3" /> Active SLA</span>;
  };

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-rose-600 font-bold text-xs uppercase tracking-wider mb-1">
            <AlertTriangle className="w-4 h-4" />
            <span>Complaints Management</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Customer Complaints Portal</h1>
          <p className="text-xs text-slate-500 mt-1">Track high-priority customer complaints, SLA timelines, executive assignments, and resolution notes.</p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Total Complaints</div>
          <div className="text-2xl font-black text-slate-900 mt-2">{filteredComplaints.length}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-sm bg-rose-50/20">
          <div className="text-xs font-bold text-rose-600 uppercase flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> Open Complaints
          </div>
          <div className="text-2xl font-black text-rose-700 mt-2">
            {filteredComplaints.filter(t => t.status === 'Open').length}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-amber-100 shadow-sm bg-amber-50/20">
          <div className="text-xs font-bold text-amber-600 uppercase flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> In Progress
          </div>
          <div className="text-2xl font-black text-amber-700 mt-2">
            {filteredComplaints.filter(t => t.status === 'In Progress').length}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm bg-emerald-50/20">
          <div className="text-xs font-bold text-emerald-600 uppercase flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4" /> Resolved
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-2">
            {filteredComplaints.filter(t => t.status === 'Resolved' || t.status === 'Closed').length}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search complaint ID, customer, phone..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-rose-500"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3.5 px-4">Ticket ID</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Subject</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Assigned To</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">SLA</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No complaints registered.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{t.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{t.customerName || 'Guest User'}</div>
                      <div className="text-[10px] text-slate-400">{t.customerPhone || t.email || 'N/A'}</div>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate font-medium text-slate-700">
                      {t.title || t.subject || t.description || 'Complaint'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        t.priority === 'High' || t.priority === 'HIGH' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {t.priority || 'High'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {t.assignedExecutive || 'Unassigned'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                        t.status === 'Open' ? 'bg-blue-100 text-blue-700' : t.status === 'In Progress' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">{getSlaBadge(t)}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedTicketId(t.id)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-rose-600 hover:text-white rounded-lg font-bold text-[11px] transition-colors inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Manage</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold text-rose-600 uppercase">Complaint Ticket</span>
                <h3 className="text-lg font-black text-slate-900">{selectedTicket.id}</h3>
              </div>
              <button
                onClick={() => setSelectedTicketId(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 bg-slate-50 p-4 rounded-xl text-xs">
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">Customer:</span>
                <span className="font-bold text-slate-900">{selectedTicket.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">Contact:</span>
                <span className="text-slate-800">{selectedTicket.customerPhone || selectedTicket.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">Subject:</span>
                <span className="font-semibold text-slate-800">{selectedTicket.title || selectedTicket.subject}</span>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-500 block mb-1">Description:</span>
                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{selectedTicket.description}</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Assign Executive</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={assignExec}
                      onChange={(e) => setAssignExec(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                    />
                    <button
                      onClick={() => handleAssign(selectedTicket.id)}
                      className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shrink-0"
                    >
                      Assign
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Update Status</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateStatus(selectedTicket.id, 'In Progress')}
                      className="flex-1 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-bold hover:bg-amber-600"
                    >
                      In Progress
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedTicket.id, 'Resolved')}
                      className="flex-1 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700"
                    >
                      Resolve
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Resolution Summary</label>
                <textarea
                  rows={3}
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  placeholder="Enter resolution notes before marking as resolved..."
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedTicketId(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-200"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
