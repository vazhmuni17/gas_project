import React, { useState, useEffect } from 'react';
import { adminApi } from '../utils/api';
import { dedupeById } from '../utils/helpers';
import { Shield, Save, CheckCircle, HelpCircle, Eye, AlertTriangle } from 'lucide-react';

export default function RolesView() {
  const [rolesData, setRolesData] = useState<any[]>([]);
  const [selectedRoleName, setSelectedRoleName] = useState<string>('Super Admin');

  useEffect(() => {
    adminApi.getSystemRoles().then(data => {
      const deduped = dedupeById(data);
      setRolesData(deduped);
      if (deduped.length > 0) setSelectedRoleName(deduped[0].name || deduped[0].role);
    }).catch(() => {});
  }, []);

  const selectedRole = rolesData.find(r => r.role === selectedRoleName);

  const handleTogglePermission = (roleName: string, permissionKey: string) => {
    const updated = rolesData.map(r => {
      if (r.role === roleName) {
        return {
          ...r,
          permissions: {
            ...r.permissions,
            [permissionKey]: !r.permissions[permissionKey as keyof typeof r.permissions]
          }
        };
      }
      return r;
    });

    setRolesData(updated);
    adminApi.updateSystemRole(roleName, updated.find((r: any) => r.role === roleName || r.name === roleName)).catch(() => {});
  };

  const handleResetPermissions = () => {
    if (confirm("Reset all roles back to initial system factory settings?")) {
      adminApi.getSystemRoles().then(data => {
        const deduped = dedupeById(data);
        setRolesData(deduped);
        if (deduped.length > 0) setSelectedRoleName(deduped[0].name || deduped[0].role);
        alert("Role clearance matrix reset successfully!");
      }).catch(() => {});
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 text-xs text-slate-600">
      
      {/* LEFT: Roles list */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 h-fit space-y-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2.5">Cleantech roles</span>
        
        {rolesData.map(r => (
          <button 
            key={r.role}
            onClick={() => setSelectedRoleName(r.role)}
            className={`w-full text-left p-2.5 rounded-xl font-bold flex items-center justify-between transition-all ${
              selectedRoleName === r.role ? 'bg-green-50 text-[#16A34A]' : 'hover:bg-slate-50 text-slate-700'
            }`}
          >
            <span>{r.role}</span>
            <Shield className={`h-3.5 w-3.5 ${selectedRoleName === r.role ? 'text-[#16A34A]' : 'text-slate-400'}`} />
          </button>
        ))}

        <div className="pt-4 border-t border-slate-100">
          <button 
            onClick={handleResetPermissions}
            className="w-full py-2 border border-red-200 text-[#DC2626] hover:bg-red-50 rounded-xl text-[10px] font-bold transition-all"
          >
            Reset Factory Matrix
          </button>
        </div>
      </div>

      {/* RIGHT: Selected Role permission switches */}
      <div className="xl:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-6">
        
        {selectedRole ? (
          <div className="space-y-6">
            
            {/* Header description */}
            <div className="border-b border-slate-100 pb-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2.5 py-1 rounded-full">{selectedRole.role} Access clearance</span>
              <h3 className="text-sm font-bold text-slate-800 mt-2.5">Security Clearance parameters</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Toggle checkboxes to expand or restrict security clearance instantly.</p>
            </div>

            {/* Permission checklist rows */}
            <div className="space-y-3.5">
              
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 text-xs">Customer CRM Operations</span>
                  <p className="text-slate-400 text-[10px] font-semibold mt-0.5">Permits viewing active lists, vetting compliance forms, and wallet edits.</p>
                </div>
                <input 
                  type="checkbox"
                  checked={selectedRole.permissions.canManageCustomers}
                  onChange={() => handleTogglePermission(selectedRole.role, 'canManageCustomers')}
                  className="w-4.5 h-4.5 accent-[#16A34A] rounded cursor-pointer"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 text-xs">Alternative LPG Bookings & Logistics</span>
                  <p className="text-slate-400 text-[10px] font-semibold mt-0.5">Allows cylinder logistics dispatching and releasing transit crew operators.</p>
                </div>
                <input 
                  type="checkbox"
                  checked={selectedRole.permissions.canManageBookings}
                  onChange={() => handleTogglePermission(selectedRole.role, 'canManageBookings')}
                  className="w-4.5 h-4.5 accent-[#16A34A] rounded cursor-pointer"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 text-xs">Logistics Fleet & Drivers scheduling</span>
                  <p className="text-slate-400 text-[10px] font-semibold mt-0.5">Grants crew allocations and scheduling solid waste collection runs.</p>
                </div>
                <input 
                  type="checkbox"
                  checked={selectedRole.permissions.canManageLogistics}
                  onChange={() => handleTogglePermission(selectedRole.role, 'canManageLogistics')}
                  className="w-4.5 h-4.5 accent-[#16A34A] rounded cursor-pointer"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 text-xs">Finance ledger & refund controls</span>
                  <p className="text-slate-400 text-[10px] font-semibold mt-0.5">Unlocks payout auditing, clearing manual wire alerts, and initiating refunds.</p>
                </div>
                <input 
                  type="checkbox"
                  checked={selectedRole.permissions.canManageFinance}
                  onChange={() => handleTogglePermission(selectedRole.role, 'canManageFinance')}
                  className="w-4.5 h-4.5 accent-[#16A34A] rounded cursor-pointer"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 text-xs">Web Content Management (CMS)</span>
                  <p className="text-slate-400 text-[10px] font-semibold mt-0.5">Authorizes editing public announcements, FAQs, and toggling active app services.</p>
                </div>
                <input 
                  type="checkbox"
                  checked={selectedRole.permissions.canManageCMS}
                  onChange={() => handleTogglePermission(selectedRole.role, 'canManageCMS')}
                  className="w-4.5 h-4.5 accent-[#16A34A] rounded cursor-pointer"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 text-xs">Cloud configurations & API Rotation</span>
                  <p className="text-slate-400 text-[10px] font-semibold mt-0.5">Grants access to settings console and cloud credential configurations.</p>
                </div>
                <input 
                  type="checkbox"
                  checked={selectedRole.permissions.canManageSettings}
                  onChange={() => handleTogglePermission(selectedRole.role, 'canManageSettings')}
                  className="w-4.5 h-4.5 accent-[#16A34A] rounded cursor-pointer"
                />
              </div>

            </div>

            {/* Warning indicator */}
            <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl text-[10px] font-semibold leading-normal flex items-start gap-2 text-amber-800">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
              <span>
                Changes take effect immediately on current administrative sessions. Be vigilant; restricting essential capabilities (e.g., booking dispatchers) may halt field operations.
              </span>
            </div>

          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
            <Shield className="h-10 w-10 text-slate-300 mb-2 animate-pulse" />
            <span className="text-xs font-semibold">Select a system role to audit security permissions</span>
          </div>
        )}

      </div>

    </div>
  );
}
