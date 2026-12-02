import React, { useState, useMemo, useEffect } from 'react';
import { adminApi } from '../utils/api';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Terminal, 
  Clock, 
  User, 
  Layers,
  AlertCircle
} from 'lucide-react';

export default function AuditLogsView() {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    adminApi.getAuditLogs().then(setLogs).catch(() => {});
  }, []);

  // Filters State
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filteredLogs = useMemo(() => {
    return logs.filter(l => {
      const detailsText = l.details || (l as any).description || '';
      const actionText = l.action || '';
      const idText = l.id || '';
      const matchesSearch = 
        detailsText.toLowerCase().includes(search.toLowerCase()) ||
        actionText.toLowerCase().includes(search.toLowerCase()) ||
        idText.toLowerCase().includes(search.toLowerCase());

      const moduleText = l.module || (l as any).category || '';
      const matchesCat = categoryFilter === 'All' || moduleText === categoryFilter;

      return matchesSearch && matchesCat;
    });
  }, [logs, search, categoryFilter]);

  return (
    <div className="space-y-6 text-xs text-slate-600">
      
      {/* Search and Filters bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 bg-slate-50">
        
        <div className="flex items-center gap-2 shrink-0">
          <ShieldCheck className="h-5 w-5 text-[#16A34A]" />
          <span className="font-bold text-slate-800 text-sm">System Audit Logs</span>
          <span className="bg-green-100 text-[#16A34A] text-[10px] px-2 py-0.5 rounded-full font-bold">
            {logs.length} entries
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
          {/* Search bar */}
          <div className="relative w-full sm:w-60">
            <input 
              type="text"
              placeholder="Search by log description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-white text-slate-700 placeholder-slate-400 font-semibold focus:outline-none"
            />
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>

          {/* Category filter */}
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full sm:w-auto px-2.5 py-1.5 border border-slate-200 rounded-xl text-xs bg-white text-slate-700 font-semibold focus:outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Customer Admin">Customer Admin</option>
            <option value="Customer compliance">Customer compliance</option>
            <option value="Access Control">Access Control</option>
            <option value="CMS Content">CMS Content</option>
            <option value="Settings">Settings</option>
            <option value="Cylinder Booking">Cylinder Bookings</option>
            <option value="Pickup Management">Pickup Runs</option>
            <option value="Driver Management">Driver Operations</option>
            <option value="Vehicle Management">Vehicles Fleet</option>
            <option value="Finance">Finance Actions</option>
          </select>
        </div>

      </div>

      {/* Logs Table panel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Log ID / IP Address</th>
                <th className="p-4">Timestamp</th>
                <th className="p-4">System Category</th>
                <th className="p-4">Triggered Action</th>
                <th className="p-4">Operator session</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 font-mono">
                    <span className="font-bold text-slate-800 block">{log.id}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{log.ipAddress}</span>
                  </td>
                  <td className="p-4 font-mono text-slate-600 flex items-center gap-1 mt-1">
                    <Clock className="h-3 w-3 text-slate-400" /> {log.timestamp}
                  </td>
                  <td className="p-4">
                    <span className="bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded text-[10px]">
                      {log.module || (log as any).category || 'System'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="font-mono font-bold text-slate-800 text-[10px] block mb-1">{log.action}</span>
                    <p className="text-slate-500 font-semibold max-w-sm leading-normal">{log.details || (log as any).description || ''}</p>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      <span>{log.userName || (log as any).operator || 'System Operator'}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLogs.length === 0 && (
          <div className="p-8 text-center text-slate-400 flex flex-col items-center justify-center">
            <AlertCircle className="h-8 w-8 text-slate-300 mb-1" />
            <p className="font-semibold text-xs">No matching administrative audit logs found.</p>
          </div>
        )}

      </div>

    </div>
  );
}
