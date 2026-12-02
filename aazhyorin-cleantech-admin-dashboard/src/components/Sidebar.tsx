import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Flame, 
  Truck, 
  UserSquare2, 
  UserCog,
  Car, 
  IndianRupee, 
  Settings as SettingsIcon, 
  ShieldCheck, 
  History, 
  Globe, 
  Menu, 
  ChevronLeft,
  ChevronRight,
  Leaf,
  LifeBuoy,
  AlertTriangle,
  MessageSquare,
  TrendingUp,
  MapPin,
  Gift,
  Handshake
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  userRole: UserRole;
  currentUser?: any;
}

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  collapsed, 
  setCollapsed,
  userRole,
  currentUser
}: SidebarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [currentUser?.avatar]);

  // Structure defining available menu items, icons, and roles authorized to view them according to RBAC Matrix
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Finance', 'Customer Support', 'Dispatcher', 'Marketing'] },
    { id: 'reports', label: 'Reports & Analytics', icon: TrendingUp, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Finance'] },
    { id: 'customers', label: 'Customer Management', icon: Users, roles: ['Super Admin', 'Admin', 'Staff', 'Customer Support', 'Finance'] },
    { id: 'connections', label: 'New Connections', icon: FileText, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Customer Support'] },
    { id: 'partners', label: 'Partner Applications', icon: Handshake, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Customer Support', 'Marketing'] },
    { id: 'lpg-management', label: '🔥 LPG Management', icon: Flame, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Dispatcher', 'Customer Support'] },
    { id: 'bookings', label: 'Refill Management', icon: Flame, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Dispatcher', 'Customer Support'] },
    { id: 'delivery-partners', label: 'Delivery Partners', icon: UserSquare2, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Dispatcher'] },
    { id: 'complaints', label: 'Complaints', icon: AlertTriangle, roles: ['Super Admin', 'Admin', 'Staff', 'Customer Support', 'Operations Manager'] },
    { id: 'support', label: 'Customer Support', icon: LifeBuoy, roles: ['Super Admin', 'Admin', 'Staff', 'Customer Support', 'Operations Manager'] },
    { id: 'reviews', label: 'Reviews & Reputation', icon: MessageSquare, roles: ['Super Admin', 'Admin', 'Staff', 'Customer Support', 'Marketing'] },
    { id: 'pickups', label: 'Plastic Collection', icon: Truck, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Dispatcher'] },
    { id: 'drivers', label: 'Drivers', icon: UserSquare2, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Dispatcher'] },
    { id: 'vehicles', label: 'Vehicles', icon: Car, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Dispatcher'] },
    { id: 'service-areas', label: 'Service Areas', icon: MapPin, roles: ['Super Admin', 'Admin', 'Staff', 'Operations Manager', 'Dispatcher', 'Customer Support', 'Finance'] },
    { id: 'payments', label: 'Payments & Invoices', icon: IndianRupee, roles: ['Super Admin', 'Admin', 'Finance'] },
    { id: 'transactions', label: 'Financial Transactions', icon: TrendingUp, roles: ['Super Admin', 'Admin', 'Finance'] },
    { id: 'offers', label: 'Offers & Promotions', icon: Gift, roles: ['Super Admin', 'Admin', 'Marketing'] },
    { id: 'cms', label: 'Website CMS', icon: Globe, roles: ['Super Admin', 'Admin', 'Marketing'] },
    { id: 'settings', label: 'Settings', icon: SettingsIcon, roles: ['Super Admin'] },
    { id: 'roles', label: 'Role Management', icon: ShieldCheck, roles: ['Super Admin'] },
    { id: 'users', label: 'User Management', icon: UserCog, roles: ['Super Admin', 'Admin'] },
    { id: 'logs', label: 'Audit Logs', icon: History, roles: ['Super Admin', 'Admin'] },
  ];

  const normalizeRole = (role: string): string => {
    if (!role) return 'Super Admin';
    const r = role.toString().toUpperCase().replace(/_/g, ' ').trim();
    if (r === 'SUPER ADMIN') return 'Super Admin';
    if (r === 'ADMIN') return 'Admin';
    if (r === 'STAFF') return 'Staff';
    if (r === 'OPERATIONS MANAGER') return 'Operations Manager';
    if (r === 'FINANCE' || r === 'FINANCE EXECUTIVE') return 'Finance';
    if (r === 'CUSTOMER SUPPORT') return 'Customer Support';
    if (r === 'DISPATCHER') return 'Dispatcher';
    if (r === 'MARKETING') return 'Marketing';
    return role;
  };

  const activeRole = normalizeRole(userRole);

  const filteredItems = menuItems.filter(item => 
    activeRole === 'Super Admin' || 
    item.roles.includes(activeRole) || 
    item.roles.map(r => r.toUpperCase().replace(/_/g, ' ')).includes(userRole?.toString().toUpperCase().replace(/_/g, ' '))
  );

  return (
    <aside 
      className={`bg-[#0F172A] text-slate-200 h-screen flex flex-col transition-all duration-300 z-30 sticky top-0 border-r border-slate-800 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="bg-[#16A34A] text-white p-2 rounded-xl flex items-center justify-center shrink-0">
            <Leaf className="h-5 w-5" />
          </div>
          {!collapsed && (
            <span className="font-bold text-lg tracking-wider text-white truncate">
              AAZHYORIN
            </span>
          )}
        </div>
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {filteredItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center gap-3 py-3 transition-all duration-150 text-sm font-medium ${
                isActive 
                  ? 'bg-[#1E293B] text-[#F8FAFC] border-l-4 border-[#16A34A] pl-3 pr-4 rounded-r-lg rounded-l-none font-semibold' 
                  : 'text-[#94A3B8] hover:text-slate-100 hover:bg-[#1E293B]/40 px-3 py-3 rounded-lg'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <IconComponent className={`h-5 w-5 shrink-0 ${isActive ? 'text-[#16A34A]' : 'text-slate-400 group-hover:text-slate-100'}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Cleantech Sub-badge or brand water-mark */}
      {!collapsed && (
        <div className="px-5 py-3 mx-4 my-2 rounded-xl bg-slate-900/60 border border-slate-800/80 shrink-0">
          <div className="text-[10px] uppercase tracking-widest text-[#16A34A] font-bold">
            CLEANTECH HUB
          </div>
          <div className="text-[11px] text-slate-400 mt-1 leading-tight">
            Waste to Wealth Logistics & Recycle Management
          </div>
        </div>
      )}

      {/* Role status display */}
      <div className="p-4 border-t border-slate-800 shrink-0 bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="relative">
            {currentUser?.avatar && !imgError ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name || 'Admin avatar'}
                onError={() => setImgError(true)}
                className="w-10 h-10 rounded-full object-cover border border-slate-800"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-green-950 border border-green-500/30 flex items-center justify-center text-[#16A34A] font-bold font-mono">
                {currentUser?.name
                  ? currentUser.name
                      .split(' ')
                      .filter(Boolean)
                      .slice(0, 2)
                      .map(part => part[0])
                      .join('')
                      .toUpperCase()
                  : 'TR'}
              </div>
            )}
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-[#0F172A] rounded-full animate-pulse-ring" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="text-sm font-semibold text-white truncate">{currentUser?.name || 'Tharun Ravi'}</div>
              <div className="text-xs text-slate-400 truncate">{currentUser?.role ? normalizeRole(currentUser.role.toString()) : userRole}</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
