import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Search, 
  Shield, 
  LogOut, 
  User as UserIcon, 
  Lock, 
  Smartphone,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  X,
  Clock,
  Zap,
  Check,
  Trash2,
  AlertOctagon,
  Truck,
  FileText,
  MapPin,
  ChevronDown,
  Coins,
  MessageSquare,
  Megaphone,
  UserCheck,
  Eye,
  Activity,
  Flame,
  Server,
  Camera
} from 'lucide-react';
import { adminApi } from '../utils/api';

export interface AlertNotification {
  id: string | number;
  type: 'delay' | 'urgent' | 'connection' | 'booking' | 'pickup' | 'system';
  priority: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  body: string;
  time: string;
  unread: boolean;
  meta?: {
    driver?: string;
    vehicle?: string;
    location?: string;
    eta?: string;
    details?: string;
  };
}
import { UserRole, User } from '../types';

const rolesList: { role: UserRole; label: string; desc: string; icon: React.ComponentType<any>; color: string }[] = [
  { role: 'Super Admin', label: 'Super Admin', desc: 'Full system & root access', icon: Shield, color: 'text-rose-600 bg-rose-50 border-rose-200' },
  { role: 'Admin', label: 'Admin', desc: 'Business operations & customer/order management', icon: UserCheck, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
  { role: 'Staff', label: 'Staff', desc: 'Limited operational access (Assigned orders/inventory)', icon: UserIcon, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  { role: 'Operations Manager', label: 'Operations Manager', desc: 'Oversee logistics and service schedules', icon: Activity, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  { role: 'Finance', label: 'Finance', desc: 'Audit transactions, payouts & ledgers', icon: Coins, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  { role: 'Customer Support', label: 'Customer Support', desc: 'Handle support tickets and customer accounts', icon: MessageSquare, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { role: 'Dispatcher', label: 'Dispatcher', desc: 'Assign routes, drivers, and cylinder deliveries', icon: Truck, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  { role: 'Marketing', label: 'Marketing', desc: 'Manage promotional campaigns & FAQs', icon: Megaphone, color: 'text-pink-600 bg-pink-50 border-pink-200' },
  { role: 'Driver', label: 'Driver (Viewer)', desc: 'Field agent dispatch view only', icon: Eye, color: 'text-slate-600 bg-slate-50 border-slate-200' },
];

interface HeaderProps {
  currentTab: string;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  onSearchChange?: (term: string) => void;
}

export default function Header({ 
  currentTab, 
  userRole, 
  setUserRole,
  currentUser,
  setCurrentUser,
  onSearchChange 
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [showRoleSelector, setShowRoleSelector] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit', 
    hour12: true 
  });

  // Profile Form States
  const [profileName, setProfileName] = useState('Tharun Ravi');
  const [profileEmail, setProfileEmail] = useState('tharunravi1305@gmail.com');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [imgError, setImgError] = useState(false);

  React.useEffect(() => {
    setImgError(false);
    if (!currentUser) return;
    setProfileName(currentUser.name || 'Tharun Ravi');
    setProfileEmail(currentUser.email || 'tharunravi1305@gmail.com');
    setProfileAvatar(currentUser.avatar || '');
  }, [currentUser]);

  const handleAvatarFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const base64 = reader.result;
        setProfileAvatar(base64);
        setImgError(false);
        try {
          const url = await adminApi.uploadImage(file);
          if (url) {
            setProfileAvatar(url);
          }
        } catch {
          // fallback to base64 preview
        }
      }
    };
    reader.readAsDataURL(file);
  };

  // Password Form States
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // OTP Verification States
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  // Search input state
  const [searchTerm, setSearchTerm] = useState('');

  // Persistent Notification state sync'd with API
  const [notificationsState, setNotificationsState] = useState<AlertNotification[]>([]);

  React.useEffect(() => {
    adminApi.getNotifications().then(setNotificationsState).catch(() => {});
  }, []);

  const recordAudit = async (module: string, action: string, details: string) => {
    try {
      await adminApi.createAuditLog({ module, action, details, timestamp: new Date().toISOString() });
    } catch {
      // Ignore audit logging failures on the client
    }
  };

  const notifications = notificationsState;


  const [activeFilter, setActiveFilter] = useState<'all' | 'critical' | 'delay' | 'other'>('all');

  const unreadCount = notifications.filter(n => n.unread).length;

  const filteredNotifications = notifications.filter(notif => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'critical') return notif.priority === 'critical' || notif.priority === 'high';
    if (activeFilter === 'delay') return notif.type === 'delay';
    if (activeFilter === 'other') return notif.type !== 'delay' && notif.priority !== 'critical' && notif.priority !== 'high';
    return true;
  });

  const simulateDriverDelay = () => {
    const delayNames = ['Taiwo Bello', 'Amara Udoh', 'Ibrahim Musa'];
    const delayLocations = ['Lekki Expressway Toll', 'Admiralty Way Traffic', 'Gbagada Interchange'];
    const randomName = delayNames[Math.floor(Math.random() * delayNames.length)];
    const randomLoc = delayLocations[Math.floor(Math.random() * delayLocations.length)];
    
    const newAlert: AlertNotification = {
      id: Date.now(),
      type: 'delay',
      priority: 'high',
      title: 'Driver Delay Reported',
      body: `Driver ${randomName} reported severe congestion near ${randomLoc}. Progress halted temporarily.`,
      time: 'Just now',
      unread: true,
      meta: { driver: randomName, location: randomLoc, eta: '+25 mins' }
    };
    
    setNotificationsState(prev => [newAlert, ...prev]);
    recordAudit('Fleet', 'SIMULATE_DRIVER_DELAY', `Simulated transit delay alert for ${randomName}`);
  };

  const simulateUrgentPickup = () => {
    const clients = ['Sheraton Hotel Ikeja', 'Eko Atlantic Office Tower', 'Radisson Blu Lekki'];
    const randomClient = clients[Math.floor(Math.random() * clients.length)];
    
    const newAlert: AlertNotification = {
      id: Date.now(),
      type: 'urgent',
      priority: 'critical',
      title: 'Urgent Pickup Requested',
      body: `🚨 CRITICAL: ${randomClient} has filed a standard emergency override for instant bin evacuation.`,
      time: 'Just now',
      unread: true,
      meta: { location: 'Lagos Metropolitan Area', details: 'Overfill Override Priority' }
    };
    
    setNotificationsState(prev => [newAlert, ...prev]);
    recordAudit('Operations', 'SIMULATE_URGENT_PICKUP', `Simulated urgent pickup dispatch request from ${randomClient}`);
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value as UserRole;
    setUserRole(newRole);
    const nextUser = currentUser ? { ...currentUser, role: newRole } : null;
    if (nextUser?.id) {
      adminApi.updateUser(nextUser.id, { role: newRole }).catch(() => {});
    }
    setCurrentUser(nextUser);
    recordAudit('Roles', 'SWITCH_SIMULATED_ROLE', `Switched active management role to ${newRole}`);
  };

  const handleCustomRoleChange = (newRole: UserRole) => {
    setUserRole(newRole);
    const nextUser = currentUser ? { ...currentUser, role: newRole } : null;
    if (nextUser?.id) {
      adminApi.updateUser(nextUser.id, { role: newRole }).catch(() => {});
    }
    setCurrentUser(nextUser);
    recordAudit('Roles', 'SWITCH_SIMULATED_ROLE', `Switched active management role to ${newRole}`);
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAvatar = profileAvatar || currentUser?.avatar || '';
    const nextUser = currentUser ? { 
      ...currentUser, 
      name: profileName, 
      email: profileEmail,
      avatar: finalAvatar
    } : {
      id: 'usr-1',
      name: profileName,
      email: profileEmail,
      avatar: finalAvatar,
      role: userRole
    };
    if (nextUser?.id) {
      try {
        await adminApi.updateUser(nextUser.id, { 
          name: profileName, 
          email: profileEmail,
          avatar: finalAvatar
        });
      } catch {}
    }
    setCurrentUser(nextUser);
    try {
      localStorage.setItem('aazhyorin_admin_user', JSON.stringify(nextUser));
    } catch {}
    recordAudit('Profile', 'UPDATE_PROFILE', `Updated administrator credentials for ${profileName}`);
    setShowProfileModal(false);
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    recordAudit('Profile', 'CHANGE_PASSWORD', `Admin successfully cycled account security credentials`);
    setCurrPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordModal(false);
  };

  const handleSendOTP = () => {
    setOtpSent(true);
    setOtpVerified(false);
    alert("Simulated OTP '7744' sent to verification line!");
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode === '7744') {
      setOtpVerified(true);
      recordAudit('Profile', 'OTP_VERIFICATION_SUCCESS', "Admin completed two-factor security review");
      setTimeout(() => {
        setShowOTPModal(false);
        setOtpSent(false);
        setOtpCode('');
      }, 1000);
    } else {
      alert("Invalid verification code! Try '7744'.");
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    if (onSearchChange) {
      onSearchChange(term);
    }
  };

  const getBreadcrumb = () => {
    switch(currentTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'customers': return 'Customer Management';
      case 'connections': return 'New Connection Applications';
      case 'bookings': return 'Cylinder Booking Logistics';
      case 'pickups': return 'Waste Pickup Operations';
      case 'drivers': return 'Driver Registry';
      case 'vehicles': return 'Fleet & Fuel Assets';
      case 'payments': return 'Payments & Revenue Ledger';
      case 'reports': return 'Reports & Analytics';
      case 'cms': return 'Website CMS Portal';
      case 'settings': return 'System Settings';
      case 'roles': return 'Role Permission Matrix';
      case 'logs': return 'Audit Security Trail';
      default: return 'Cleantech Admin';
    }
  };

  const getTabIcon = () => {
    switch(currentTab) {
      case 'dashboard': return Activity;
      case 'customers': return UserIcon;
      case 'connections': return FileText;
      case 'bookings': return Flame;
      case 'pickups': return Truck;
      case 'drivers': return UserCheck;
      case 'vehicles': return Truck;
      case 'payments': return Coins;
      case 'reports': return FileText;
      case 'cms': return Server;
      case 'settings': return Lock;
      case 'roles': return Shield;
      case 'logs': return Clock;
      default: return Shield;
    }
  };

  const clearNotifications = () => {
    setNotificationsState(notifications.map(n => ({ ...n, unread: false })));
  };

  const dismissNotification = (id: string | number) => {
    setNotificationsState(notifications.filter(n => n.id !== id));
  };

  const toggleReadStatus = (id: string | number) => {
    setNotificationsState(notifications.map(n => n.id === id ? { ...n, unread: !n.unread } : n));
  };

  const clearAllNotifications = () => {
    setNotificationsState([]);
  };

  const TabIcon = getTabIcon();

  return (
    <header className="h-16 bg-white/75 backdrop-blur-lg border-b border-slate-200/60 sticky top-0 z-20 flex items-center justify-between px-6 transition-all shadow-sm shadow-slate-100/40 relative">
      {/* Decorative Brand Accent Line */}
      <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-emerald-500/10 via-[#16A34A]/30 to-emerald-500/10" />

      {/* Search Bar / Path Indicator */}
      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 text-sm">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-200/50 rounded-lg text-slate-800 font-semibold shadow-sm transition-all">
            <TabIcon className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
            <span>{getBreadcrumb()}</span>
          </div>
        </div>

        {/* Global Search */}
        <div className="relative w-48 lg:w-64 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-[#16A34A] transition-colors" />
          <input
            type="text"
            placeholder="Search records..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full pl-9 pr-10 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#16A34A] focus:bg-white focus:ring-4 focus:ring-emerald-500/10 transition-all placeholder:text-slate-400 font-semibold shadow-sm"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 bg-slate-200/60 rounded border border-slate-300/40 text-[9px] font-mono text-slate-500 select-none">
            <span>⌘</span>
            <span>K</span>
          </div>
        </div>
      </div>

      {/* Control Actions & User Dropdowns */}
      <div className="flex items-center gap-4">
        


        {/* Notification Bell */}
        <div className="relative">
          <button 
            onClick={() => { setShowNotifications(!showNotifications); setShowProfileMenu(false); setShowRoleSelector(false); }}
            className={`p-2 rounded-xl transition-all relative cursor-pointer border ${
              unreadCount > 0 
                ? 'text-[#16A34A] bg-[#16A34A]/5 hover:bg-[#16A34A]/10 border-emerald-500/20' 
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 border-transparent'
            }`}
            title="Notifications"
          >
            <Bell className={`h-5 w-5 ${unreadCount > 0 ? 'animate-pulse' : ''}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4.5 w-4.5 bg-rose-600 text-[9px] font-bold text-white items-center justify-center border border-white">
                  {unreadCount}
                </span>
              </span>
            )}
          </button>
        </div>

        {/* Profile Avatar & Details Widget */}
        <div className="relative">
          <button 
            onClick={() => { setShowProfileMenu(!showProfileMenu); setShowNotifications(false); setShowRoleSelector(false); }}
            className={`flex items-center gap-2.5 p-1.5 pr-3 rounded-2xl border transition-all cursor-pointer text-left shadow-sm ${
              showProfileMenu 
                ? 'bg-white border-[#16A34A] ring-4 ring-emerald-500/10' 
                : 'bg-slate-50 border-slate-200/60 hover:bg-slate-100/60'
            }`}
            title="Profile details"
          >
            <div className="relative w-8 h-8 rounded-xl overflow-hidden border border-slate-200 bg-emerald-50 shadow-sm shrink-0 flex items-center justify-center">
              {imgError || !currentUser?.avatar ? (
                <span className="text-[11px] font-bold font-mono text-[#16A34A]">
                  {currentUser?.name
                    ? currentUser.name.split(' ').filter(Boolean).slice(0, 2).map((p: string) => p[0]).join('').toUpperCase()
                    : 'TR'}
                </span>
              ) : (
                <img 
                  src={currentUser.avatar} 
                  alt={currentUser?.name ? `${currentUser.name} avatar` : 'Avatar'}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              )}
              <span className="absolute bottom-0 right-0 block h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-[11px] font-bold text-slate-800 leading-none">{profileName}</span>
              <span className="text-[9px] font-semibold text-[#16A34A] bg-[#16A34A]/10 border border-[#16A34A]/10 px-1.5 py-0.5 rounded-full mt-1 w-max leading-none uppercase tracking-wider scale-[0.9] origin-left">
                {userRole}
              </span>
            </div>
            <ChevronDown className={`h-3 w-3 text-slate-400 hidden sm:block transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
          </button>

          {/* Profile Dropdown Menu */}
          <AnimatePresence>
            {showProfileMenu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowProfileMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl z-40 overflow-hidden divide-y divide-slate-100"
                >
                  <div className="p-3.5 bg-slate-50/50 flex items-center gap-3">
                    <div className="relative w-9 h-9 rounded-xl overflow-hidden border border-slate-200 bg-emerald-50 shadow-sm shrink-0 flex items-center justify-center">
                      {imgError || !currentUser?.avatar ? (
                        <span className="text-xs font-bold font-mono text-[#16A34A]">
                          {currentUser?.name
                            ? currentUser.name.split(' ').filter(Boolean).slice(0, 2).map((p: string) => p[0]).join('').toUpperCase()
                            : 'TR'}
                        </span>
                      ) : (
                        <img 
                          src={currentUser.avatar} 
                          alt={currentUser?.name ? `${currentUser.name} avatar` : 'Avatar'}
                          onError={() => setImgError(true)}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate">{profileName}</div>
                      <div className="text-[9px] font-mono text-slate-400 truncate mt-0.5">{profileEmail}</div>
                    </div>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    <button 
                      onClick={() => { setShowProfileModal(true); setShowProfileMenu(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 rounded-xl text-left transition-colors font-semibold cursor-pointer"
                    >
                      <UserIcon className="h-4 w-4 text-slate-400 shrink-0" />
                      My Admin Profile
                    </button>
                    <button 
                      onClick={() => { setShowPasswordModal(true); setShowProfileMenu(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 rounded-xl text-left transition-colors font-semibold cursor-pointer"
                    >
                      <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                      Security Credentials
                    </button>
                    <button 
                      onClick={() => { setShowOTPModal(true); setShowProfileMenu(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 rounded-xl text-left transition-colors font-semibold cursor-pointer"
                    >
                      <Smartphone className="h-4 w-4 text-slate-400 shrink-0" />
                      Two-Factor OTP test
                    </button>
                  </div>
                  <div className="p-1.5 bg-slate-50/30">
                    <button 
                      onClick={() => {
                        adminApi.logout();
                        setShowProfileMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700 rounded-xl text-left font-bold transition-all cursor-pointer"
                    >
                      <LogOut className="h-4 w-4 shrink-0" />
                      Exit Session
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 1. Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="font-bold text-slate-800">My Admin Profile</span>
              <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>
            <form onSubmit={handleProfileUpdate} className="p-5 space-y-4">
              {/* Profile Photo Upload */}
              <div className="flex items-center gap-4 p-3 bg-slate-50 border border-slate-200/70 rounded-2xl">
                <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-slate-200 bg-emerald-50 shadow-sm flex items-center justify-center shrink-0">
                  {profileAvatar ? (
                    <img 
                      src={profileAvatar} 
                      alt="Admin avatar" 
                      className="w-full h-full object-cover" 
                      onError={() => setProfileAvatar('')}
                    />
                  ) : (
                    <span className="text-base font-bold font-mono text-[#16A34A]">
                      {profileName ? profileName.split(' ').filter(Boolean).slice(0, 2).map((p: string) => p[0]).join('').toUpperCase() : 'TR'}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-emerald-500 text-slate-700 hover:text-emerald-700 rounded-xl text-xs font-semibold shadow-sm transition-all">
                    <Camera className="h-3.5 w-3.5 text-[#16A34A]" />
                    <span>Upload New Photo</span>
                    <input 
                      type="file" 
                      accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml" 
                      className="hidden" 
                      onChange={handleAvatarFileSelect}
                    />
                  </label>
                  <p className="text-[10px] text-slate-400 mt-1">PNG, JPG or SVG under 5MB</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Assigned Operational Unit</label>
                <input 
                  type="text" 
                  disabled
                  value="Lagos Cleantech HQ Hub"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-100 text-slate-400 cursor-not-allowed"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowProfileModal(false)} 
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-2 bg-[#16A34A] text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 shadow-md shadow-green-900/10 transition-all"
                >
                  Save Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="font-bold text-slate-800">Security Credentials</span>
              <button onClick={() => setShowPasswordModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>
            <form onSubmit={handlePasswordUpdate} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Current Password</label>
                <input 
                  type="password" 
                  required
                  value={currPassword}
                  onChange={(e) => setCurrPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">New Password</label>
                <input 
                  type="password" 
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Confirm New Password</label>
                <input 
                  type="password" 
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowPasswordModal(false)} 
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-2 bg-[#16A34A] text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 shadow-md shadow-green-900/10 transition-all"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. OTP Simulator Modal */}
      {showOTPModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="font-bold text-slate-800">Two-Factor OTP Review</span>
              <button onClick={() => setShowOTPModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>
            <div className="p-5 space-y-4 text-center">
              <p className="text-xs text-slate-500 leading-normal">
                Simulate OTP generation and validation rules. Used to approve connections, bookings, and logistical releases.
              </p>
              
              {!otpSent ? (
                <button 
                  onClick={handleSendOTP}
                  className="w-full py-2 bg-slate-100 hover:bg-[#16A34A]/10 text-slate-800 hover:text-[#16A34A] border border-slate-200 rounded-xl text-xs font-bold transition-all"
                >
                  Send OTP SMS Simulator
                </button>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-3">
                  <div>
                    <input 
                      type="text" 
                      placeholder="Enter 4-Digit Code (Use '7744')" 
                      maxLength={4}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full text-center tracking-[0.5em] font-mono text-lg font-bold px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:border-[#16A34A]"
                    />
                  </div>
                  {otpVerified ? (
                    <div className="text-xs text-emerald-600 font-bold flex items-center justify-center gap-1.5 bg-emerald-50 py-1.5 rounded-xl">
                      <CheckCircle className="h-4 w-4 animate-bounce" /> Verified Security Access Granted!
                    </div>
                  ) : (
                    <button 
                      type="submit"
                      className="w-full py-2 bg-[#16A34A] text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 shadow-md shadow-green-900/10 transition-all"
                    >
                      Confirm Code
                    </button>
                  )}
                  <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                    <span>Token is valid for 5m</span>
                    <button type="button" onClick={handleSendOTP} className="text-[#16A34A] hover:underline font-bold">Resend SMS</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. Sliding Notification Center Drawer */}
      <AnimatePresence>
        {showNotifications && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNotifications(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 cursor-pointer"
              id="notifications-backdrop"
            />

            {/* Notification Drawer Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="fixed top-0 right-0 h-screen w-full sm:w-[460px] bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col font-sans"
              id="notifications-drawer"
            >
              {/* Drawer Header */}
              <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <Bell className="h-5 w-5 text-emerald-400" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500 animate-ping" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-wide text-white">Operational Alert Center</h3>
                    <p className="text-[10px] text-slate-400">Real-time fleet & dispatch monitor</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Close panel"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                
                {/* 1. SECTOR ALERT SIMULATOR */}
                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Zap className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Operational Simulator Console</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
                    Test the system's ability to capture real-time fleet events by instantly firing simulated delay alerts or emergency pickup overrides.
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={simulateDriverDelay}
                      className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Clock className="h-3.5 w-3.5 text-amber-600" />
                      <span>Simulate Delay</span>
                    </button>
                    <button
                      onClick={simulateUrgentPickup}
                      className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <AlertOctagon className="h-3.5 w-3.5 text-rose-600 animate-pulse" />
                      <span>Urgent Pickup</span>
                    </button>
                  </div>
                </div>

                {/* 2. STATS & CONTROLS BAR */}
                <div className="flex items-center justify-between pb-1">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-slate-800">Alert Feed</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                      {notifications.length} total
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px]">
                    {unreadCount > 0 && (
                      <button
                        onClick={clearNotifications}
                        className="text-[#16A34A] hover:text-emerald-700 font-bold transition-all cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        onClick={clearAllNotifications}
                        className="text-slate-400 hover:text-slate-600 font-bold transition-all cursor-pointer"
                      >
                        Clear feed
                      </button>
                    )}
                  </div>
                </div>

                {/* 3. FILTER TABS */}
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                  {(['all', 'critical', 'delay', 'other'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveFilter(tab)}
                      className={`flex-1 text-center py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all cursor-pointer ${
                        activeFilter === tab
                          ? 'bg-white text-slate-800 shadow-sm'
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* 4. ACTIVE ALERT ITEMS FEED */}
                <div className="space-y-3.5">
                  {filteredNotifications.length === 0 ? (
                    <div className="py-12 text-center flex flex-col items-center justify-center text-slate-400">
                      <CheckCircle className="h-10 w-10 text-[#16A34A] mb-2.5 animate-bounce" />
                      <span className="text-xs font-bold text-slate-800 mb-1">All Systems Operational</span>
                      <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                        No outstanding delays, alerts, or urgent pickup notifications match the current active filter scope.
                      </p>
                    </div>
                  ) : (
                    filteredNotifications.map(notif => {
                      const isCritical = notif.priority === 'critical';
                      const isHigh = notif.priority === 'high';
                      
                      return (
                        <div
                          key={notif.id}
                          className={`p-3.5 rounded-2xl border transition-all relative group flex flex-col ${
                            notif.unread ? 'shadow-sm' : 'opacity-70'
                          } ${
                            isCritical
                              ? 'border-rose-200 bg-rose-50/20 border-l-4 border-l-rose-600'
                              : isHigh
                              ? 'border-amber-200 bg-amber-50/15 border-l-4 border-l-amber-500'
                              : notif.priority === 'medium'
                              ? 'border-slate-200 hover:border-slate-300 border-l-4 border-l-emerald-500'
                              : 'border-slate-200 hover:border-slate-300 border-l-4 border-l-blue-500'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2 mb-1">
                            <div className="flex items-center gap-2">
                              {/* Icon Indicator based on notification type */}
                              <div className={`p-1.5 rounded-xl ${
                                notif.type === 'delay'
                                  ? 'bg-amber-50 text-amber-600 border border-amber-200/50'
                                  : notif.type === 'urgent'
                                  ? 'bg-rose-50 text-rose-600 border border-rose-200/50'
                                  : notif.type === 'connection'
                                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/50'
                                  : notif.type === 'booking'
                                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-200/50'
                                  : notif.type === 'pickup'
                                  ? 'bg-teal-50 text-teal-600 border border-teal-200/50'
                                  : 'bg-slate-50 text-slate-600 border border-slate-200/50'
                              }`}>
                                {notif.type === 'delay' && <Clock className="h-4 w-4" />}
                                {notif.type === 'urgent' && <AlertOctagon className="h-4 w-4 animate-pulse" />}
                                {notif.type === 'connection' && <FileText className="h-4 w-4" />}
                                {notif.type === 'booking' && <Zap className="h-4 w-4" />}
                                {notif.type === 'pickup' && <Truck className="h-4 w-4" />}
                                {notif.type === 'system' && <AlertTriangle className="h-4 w-4" />}
                              </div>
                              <div>
                                <span className="font-bold text-xs text-slate-800 block">
                                  {notif.title}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {notif.time}
                                </span>
                              </div>
                            </div>

                            {/* Badge Indicator for Priority */}
                            <div className="flex items-center gap-1.5">
                              {notif.unread && (
                                <span className="h-2 w-2 rounded-full bg-emerald-500 block shrink-0" title="Unread" />
                              )}
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                                isCritical
                                  ? 'bg-rose-100 text-rose-800'
                                  : isHigh
                                  ? 'bg-amber-100 text-amber-800'
                                  : notif.priority === 'medium'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}>
                                {notif.priority}
                              </span>
                            </div>
                          </div>

                          <p className="text-slate-600 text-[11px] leading-relaxed mb-2 pr-4">
                            {notif.body}
                          </p>

                          {/* Extra Metadata Section if present */}
                          {notif.meta && (
                            <div className="bg-slate-50 border border-slate-100/50 p-2 rounded-xl text-[10px] space-y-1 mb-2">
                              {notif.meta.driver && (
                                <div className="flex justify-between">
                                  <span className="text-slate-400">Assigned Driver:</span>
                                  <span className="font-bold text-slate-700">{notif.meta.driver}</span>
                                </div>
                              )}
                              {notif.meta.location && (
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-400">Current Jam Zone:</span>
                                  <span className="font-bold text-slate-700 flex items-center gap-0.5">
                                    <MapPin className="h-3 w-3 text-red-500" />
                                    {notif.meta.location}
                                  </span>
                                </div>
                              )}
                              {notif.meta.eta && (
                                <div className="flex justify-between">
                                  <span className="text-slate-400">Delay Time:</span>
                                  <span className="font-bold text-amber-600">{notif.meta.eta}</span>
                                </div>
                              )}
                              {notif.meta.details && (
                                <div className="flex justify-between">
                                  <span className="text-slate-400">Request Weight:</span>
                                  <span className="font-bold text-rose-600">{notif.meta.details}</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Hover action items */}
                          <div className="flex items-center justify-end gap-2 mt-1">
                            <button
                              onClick={() => toggleReadStatus(notif.id)}
                              className="text-[10px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer bg-slate-50 border border-slate-100 hover:border-slate-200 px-2 py-1 rounded-lg"
                              title={notif.unread ? 'Mark as Read' : 'Mark as Unread'}
                            >
                              <Check className={`h-3 w-3 ${notif.unread ? 'text-emerald-600' : 'text-slate-400'}`} />
                              <span>{notif.unread ? 'Mark read' : 'Unread'}</span>
                            </button>
                            <button
                              onClick={() => dismissNotification(notif.id)}
                              className="text-[10px] font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 flex items-center gap-1 cursor-pointer px-2 py-1 rounded-lg border border-transparent hover:border-rose-100"
                              title="Dismiss Alert"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Dismiss</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

              </div>

              {/* Drawer Footer */}
              <div className="p-4 border-t border-slate-100 bg-slate-50 text-center flex items-center justify-between text-[10px] text-slate-400">
                <span>Enterprise Hub Node Active</span>
                <span className="flex items-center gap-1 font-bold text-[#16A34A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A] animate-pulse" />
                  Synced
                </span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </header>
  );
}
