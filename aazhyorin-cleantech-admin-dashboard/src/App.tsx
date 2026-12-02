import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import CustomersView from './components/CustomersView';
import ConnectionsView from './components/ConnectionsView';
import BookingsView from './components/BookingsView';
import LpgManagementView from './components/LpgManagementView';
import DeliveryPartnersView from './components/DeliveryPartnersView';
import PickupsView from './components/PickupsView';
import DriversView from './components/DriversView';
import VehiclesView from './components/VehiclesView';
import PaymentsView from './components/PaymentsView';
import TransactionsView from './components/TransactionsView';
import CMSView from './components/CMSView';
import OffersView from './components/OffersView';
import SettingsView from './components/SettingsView';
import RolesView from './components/RolesView';
import AuditLogsView from './components/AuditLogsView';
import SupportView from './components/SupportView';
import ComplaintsView from './components/ComplaintsView';
import ReviewsView from './components/ReviewsView';
import ReportsView from './components/ReportsView';
import ServiceAreasView from './components/ServiceAreasView';
import LoginView from './components/LoginView';
import UsersView from './components/UsersView';
import PartnersView from './components/PartnersView';
import { UserRole, User } from './types';
import { adminApi, getAuthToken } from './utils/api';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !!getAuthToken());
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<UserRole>('Super Admin');
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('aazhyorin_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [searchTerm, setSearchTerm] = useState<string>('');

  const handleUpdateCurrentUser = (user: User | null) => {
    setCurrentUser(user);
    if (user) {
      try {
        localStorage.setItem('aazhyorin_admin_user', JSON.stringify(user));
      } catch {}
    } else {
      localStorage.removeItem('aazhyorin_admin_user');
    }
  };

  const normalizeRole = (role: string): UserRole => {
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
    return role as UserRole;
  };

  useEffect(() => {
    if (getAuthToken()) {
      adminApi.getCurrentUser().then(user => {
        setIsAuthenticated(true);
        if (user) {
          try {
            const savedStr = localStorage.getItem('aazhyorin_admin_user');
            const saved = savedStr ? JSON.parse(savedStr) : null;
            if (!user.avatar && saved?.avatar) {
              user.avatar = saved.avatar;
            }
          } catch {}
          handleUpdateCurrentUser(user);
          if (user?.role) setUserRole(normalizeRole(user.role));
        }
      }).catch(() => {
        // Token invalid or expired
        setIsAuthenticated(false);
      });
    } else {
      setIsAuthenticated(false);
    }

    const handleUnauthorized = () => setIsAuthenticated(false);
    const handleLogout = () => setIsAuthenticated(false);

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    window.addEventListener('auth:logout', handleLogout);

    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
      window.removeEventListener('auth:logout', handleLogout);
    };
  }, []);

  // Render sub-view dynamically based on active tab
  const renderView = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardView onNavigate={setCurrentTab} searchTerm={searchTerm} />;
      case 'reports':
        return <ReportsView />;
      case 'customers':
        return <CustomersView searchTerm={searchTerm} />;
      case 'connections':
        return <ConnectionsView />;
      case 'partners':
        return <PartnersView />;
      case 'lpg-management':
        return <LpgManagementView searchTerm={searchTerm} />;
      case 'bookings':
        return <BookingsView />;
      case 'delivery-partners':
        return <DeliveryPartnersView />;
      case 'complaints':
        return <ComplaintsView />;
      case 'support':
        return <SupportView />;
      case 'reviews':
        return <ReviewsView />;
      case 'pickups':
        return <PickupsView />;
      case 'drivers':
        return <DriversView />;
      case 'vehicles':
        return <VehiclesView />;
      case 'service-areas':
        return <ServiceAreasView userRole={userRole} />;
      case 'payments':
        return <PaymentsView />;
      case 'transactions':
        return <TransactionsView />;
      case 'cms':
        return <CMSView />;
      case 'offers':
        return <OffersView />;
      case 'settings':
        return <SettingsView currentUser={currentUser} onCurrentUserChange={handleUpdateCurrentUser} />;
      case 'roles':
        return <RolesView />;
      case 'users':
        return <UsersView />;
      case 'logs':
        return <AuditLogsView />;
      default:
        return <DashboardView onNavigate={setCurrentTab} searchTerm={searchTerm} />;
    }
  };

  if (!isAuthenticated) {
    return <LoginView onLogin={() => {
      setIsAuthenticated(true);
      adminApi.getCurrentUser().then(user => {
        if (user) {
          try {
            const savedStr = localStorage.getItem('aazhyorin_admin_user');
            const saved = savedStr ? JSON.parse(savedStr) : null;
            if (!user.avatar && saved?.avatar) {
              user.avatar = saved.avatar;
            }
          } catch {}
          handleUpdateCurrentUser(user);
          if (user.role) setUserRole(normalizeRole(user.role));
        }
      }).catch(() => {});
    }} />;
  }

  return (
    <div className="flex bg-[#F8FAFC] h-screen w-screen overflow-hidden font-sans antialiased selection:bg-[#16A34A]/20 selection:text-[#16A34A]">
      
      {/* Dynamic Collapsible Sidebar */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        collapsed={sidebarCollapsed} 
        setCollapsed={setSidebarCollapsed} 
        userRole={userRole}
        currentUser={currentUser}
      />

      {/* Main administrative layout stage */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Main top header bar with Simulators */}
        <Header 
          currentTab={currentTab} 
          userRole={userRole} 
          setUserRole={setUserRole} 
          currentUser={currentUser}
          setCurrentUser={handleUpdateCurrentUser}
          onSearchChange={setSearchTerm}
        />

        {/* Core application body viewport */}
        <main className="flex-1 p-6 overflow-y-auto w-full mx-auto max-w-[1600px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </main>

      </div>

    </div>
  );
}
