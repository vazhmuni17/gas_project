import React, { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { adminApi } from '../utils/api';
import { saveUsers, saveSystemRoles, saveDepartments, logAction } from '../data/mockData';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Key, 
  Shield, 
  X, 
  Check, 
  AlertTriangle,
  Info,
  ShieldCheck,
  UserPlus,
  Lock,
  Unlock,
  Briefcase,
  Building,
  MapPin,
  Calendar,
  Smartphone,
  Mail,
  User as UserIcon,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Clock,
  Eye,
  CheckCircle,
  FileText,
  Copy,
  PlusCircle,
  Sliders,
  Settings,
  AlertCircle,
  Sun,
  Moon,
  ShieldAlert,
  Fingerprint,
  RotateCcw,
  LogOut,
  FolderOpen
} from 'lucide-react';
import { User, UserRole, SystemRole, Department, LoginHistoryEntry, UserAuditEntry } from '../types';


export default function UsersView() {
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const isDarkMode = false;

  useEffect(() => {
    adminApi.getUsers().then(setUsers).catch(() => {});
    adminApi.getSystemRoles().then(setRoles).catch(() => {});
    adminApi.getDepartments().then(setDepartments).catch(() => {});
  }, []);

  const [currentUser, setCurrentUser] = React.useState<any>({ name: 'Admin', role: 'Super Admin' });
  useEffect(() => {
    adminApi.getCurrentUser().then(setCurrentUser).catch(() => {});
  }, []);


  // Active sub-tab state
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'create' | 'roles' | 'departments' | 'logs'>('overview');

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [filterDept, setFilterDept] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterBranch, setFilterBranch] = useState('All');
  const [sortField, setSortField] = useState<keyof User>('employeeId');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Profile Drawer State
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);

  // Edit Modal State
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Password Reset Modal State
  const [pwResetUser, setPwResetUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forceChangeToggle, setForceChangeToggle] = useState(true);

  // Department Modal State
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [deptName, setDeptName] = useState('');
  const [deptHead, setDeptHead] = useState('');
  const [deptDesc, setDeptDesc] = useState('');
  const [deptStatus, setDeptStatus] = useState<'Active' | 'Inactive'>('Active');

  // Role Edit/Create State
  const [selectedRole, setSelectedRole] = useState<SystemRole | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [roleName, setRoleName] = useState('');
  const [roleDesc, setRoleDesc] = useState('');

  // Toast Notification state
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Multi-step Registration Wizard State
  const [step, setStep] = useState(1);
  const [wizardData, setWizardData] = useState<Partial<User>>({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    mobile: '',
    alternateMobile: '',
    role: 'Admin',
    department: 'Administration',
    designation: 'Staff Assistant',
    branch: 'Headquarters',
    serviceArea: 'Chennai Metro',
    employmentType: 'Full-time',
    status: 'Active',
    gender: 'Male',
    dob: '',
    joiningDate: new Date().toISOString().split('T')[0],
    addressLine1: '',
    addressLine2: '',
    city: 'Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '',
    country: 'India',
    twoFactorEnabled: false,
    sessionTimeout: 30,
    forcePasswordChange: true
  });
  const [wizardPassword, setWizardPassword] = useState('');



  // Toast auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Helper for displaying toast
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ type, message });
  };

  // Filter out soft-deleted users
  const activeUsersList = useMemo(() => {
    return users.filter(u => (u as any).status !== 'Deleted' && !(u as any).isDeleted);
  }, [users]);

  // KPI Calculations
  const stats = useMemo(() => {
    const list = activeUsersList;
    const total = list.length;
    const active = list.filter(u => u.status === 'Active').length;
    const inactive = list.filter(u => u.status === 'Inactive').length;
    const locked = list.filter(u => u.status === 'Locked' || u.isLocked).length;
    
    // Online simulation: users logged in recently are marked online
    const online = list.filter(u => u.status === 'Active' && u.lastLogin && u.lastLogin.includes('AM')).length;
    const admins = list.filter(u => u.role.includes('Admin')).length;
    const managers = list.filter(u => u.role.includes('Manager')).length;
    const employees = total - admins - managers;

    return { total, active, inactive, locked, online, admins, managers, employees };
  }, [activeUsersList]);

  // Sorting and Filtering
  const filteredUsers = useMemo(() => {
    return activeUsersList.filter(u => {
      const searchStr = `${u.employeeId} ${u.name} ${u.username} ${u.email} ${u.mobile} ${u.designation} ${u.branch} ${u.serviceArea}`.toLowerCase();
      const matchesSearch = searchStr.includes(searchTerm.toLowerCase());
      const matchesRole = filterRole === 'All' || u.role === filterRole;
      const matchesDept = filterDept === 'All' || u.department === filterDept;
      const matchesStatus = filterStatus === 'All' || u.status === filterStatus;
      const matchesBranch = filterBranch === 'All' || u.branch === filterBranch;
      return matchesSearch && matchesRole && matchesDept && matchesStatus && matchesBranch;
    }).sort((a, b) => {
      let aVal = a[sortField] || '';
      let bVal = b[sortField] || '';
      if (typeof aVal === 'string') {
        return sortDirection === 'asc' 
          ? aVal.localeCompare(bVal as string) 
          : (bVal as string).localeCompare(aVal);
      }
      return 0;
    });
  }, [activeUsersList, searchTerm, filterRole, filterDept, filterStatus, filterBranch, sortField, sortDirection]);

  // Pagination bounds
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredUsers.slice(start, start + rowsPerPage);
  }, [filteredUsers, currentPage, rowsPerPage]);

  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);

  // Security Operations
  const handleLockUnlock = (user: User) => {
    const updatedStatus = user.status === 'Locked' || user.isLocked ? 'Active' : 'Locked';
    const updatedIsLocked = !user.isLocked;
    
    const updated = users.map(u => {
      if (u.id === user.id) {
        return { ...u, status: updatedStatus, isLocked: updatedIsLocked };
      }
      return u;
    });
    setUsers(updated);
    saveUsers(updated);
    logAction(
      'User Management',
      updatedIsLocked ? 'ACCOUNT_LOCKED' : 'ACCOUNT_UNLOCKED',
      `${updatedIsLocked ? 'Locked' : 'Unlocked'} credentials for employee ${user.name} (${user.employeeId})`
    );
    showToast(`${user.name} has been ${updatedIsLocked ? 'Locked' : 'Unlocked'} successfully.`, 'info');
  };

  const handleActivateDeactivate = (user: User) => {
    const updatedStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    const updated = users.map(u => {
      if (u.id === user.id) {
        return { ...u, status: updatedStatus };
      }
      return u;
    });
    setUsers(updated);
    saveUsers(updated);
    logAction(
      'User Management',
      updatedStatus === 'Active' ? 'ACCOUNT_ACTIVATED' : 'ACCOUNT_DEACTIVATED',
      `Changed login access status of ${user.name} to ${updatedStatus}`
    );
    showToast(`${user.name} is now ${updatedStatus}.`, 'success');
  };

  const handleSoftDelete = (user: User) => {
    if (user.email === currentUser.email) {
      showToast("Security Violation: You cannot delete your own profile.", 'error');
      return;
    }
    if (window.confirm(`Are you sure you want to delete ${user.name}? This will disable access and hide the profile.`)) {
      const updated = users.map(u => {
        if (u.id === user.id) {
          return { ...u, status: 'Inactive', isDeleted: true };
        }
        return u;
      });
      setUsers(updated);
      saveUsers(updated);
      logAction(
        'User Management',
        'USER_DELETED',
        `Soft deleted employee credentials record for ${user.name} (${user.employeeId})`
      );
      showToast(`${user.name} was successfully removed.`, 'success');
      if (selectedUser?.id === user.id) setIsProfileDrawerOpen(false);
    }
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwResetUser) return;
    if (newPassword.length < 8) {
      showToast("Password complexity fail: Must be at least 8 characters.", 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match.", 'error');
      return;
    }

    const updated = users.map(u => {
      if (u.id === pwResetUser.id) {
        return { 
          ...u, 
          password: newPassword,
          forcePasswordChange: forceChangeToggle
        };
      }
      return u;
    });

    setUsers(updated);
    saveUsers(updated);
    logAction(
      'User Management',
      'PASSWORD_RESET',
      `Manually reset system access password for employee ${pwResetUser.name}`
    );
    showToast(`Password successfully reset for ${pwResetUser.name}.`, 'success');
    setPwResetUser(null);
    setNewPassword('');
    setConfirmPassword('');
  };

  // Generate unique employee ID
  const generateEmployeeId = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `EMP-${num}`;
  };

  // Registration Validation and Submit
  const handleCreateUserSubmit = () => {
    if (!wizardData.firstName || !wizardData.lastName || !wizardData.email || !wizardData.username || !wizardPassword) {
      showToast("Please complete all mandatory information fields.", 'error');
      return;
    }
    
    // Unique checks
    if (users.some(u => u.username === wizardData.username)) {
      showToast("Username already exists in IAM records.", 'error');
      return;
    }
    if (users.some(u => u.email === wizardData.email)) {
      showToast("Email address already registered.", 'error');
      return;
    }
    if (users.some(u => u.mobile === wizardData.mobile)) {
      showToast("Mobile number already linked to an account.", 'error');
      return;
    }

    const newEmpId = generateEmployeeId();
    const newRecord: User = {
      id: `USR-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: newEmpId,
      name: `${wizardData.firstName} ${wizardData.lastName}`,
      firstName: wizardData.firstName,
      lastName: wizardData.lastName,
      username: wizardData.username || '',
      email: wizardData.email || '',
      mobile: wizardData.mobile || '',
      alternateMobile: wizardData.alternateMobile,
      role: wizardData.role as UserRole,
      avatar: `https://images.unsplash.com/photo-${[
        '1534528741775-53994a69daeb',
        '1494790108377-be9c29b29330',
        '1507003211169-0a1dd7228f2d',
        '1573496359142-b8d87734a5a2',
        '1500648767791-00dcc994a43e'
      ][Math.floor(Math.random() * 5)]}?auto=format&fit=crop&q=80&w=150`,
      status: 'Active',
      password: wizardPassword,
      dob: wizardData.dob,
      gender: wizardData.gender,
      addressLine1: wizardData.addressLine1,
      addressLine2: wizardData.addressLine2,
      city: wizardData.city,
      district: wizardData.district,
      state: wizardData.state,
      pincode: wizardData.pincode,
      country: wizardData.country,
      department: wizardData.department,
      designation: wizardData.designation,
      branch: wizardData.branch,
      serviceArea: wizardData.serviceArea,
      reportingManager: wizardData.reportingManager || 'Sarah Jenkins',
      joiningDate: wizardData.joiningDate,
      employmentType: wizardData.employmentType as any,
      twoFactorEnabled: wizardData.twoFactorEnabled,
      sessionTimeout: wizardData.sessionTimeout,
      forcePasswordChange: wizardData.forcePasswordChange,
      isLocked: false,
      loginCount: 0,
      failedLoginAttempts: 0,
      emailNotifications: true,
      smsNotifications: true,
      inAppNotifications: true,
      createdAt: new Date().toISOString().split('T')[0],
      createdBy: currentUser.name,
      loginHistory: [],
      auditLog: []
    };

    const updated = [...users, newRecord];
    setUsers(updated);
    saveUsers(updated);
    logAction(
      'User Management',
      'CREATE_USER',
      `Registered user '${newRecord.name}' with Employee ID ${newRecord.employeeId}`
    );
    showToast(`Successfully created user ${newRecord.name}!`, 'success');
    
    // Reset wizard
    setWizardData({
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      mobile: '',
      alternateMobile: '',
      role: 'Admin',
      department: 'Administration',
      designation: 'Staff Assistant',
      branch: 'Headquarters',
      serviceArea: 'Chennai Metro',
      employmentType: 'Full-time',
      status: 'Active',
      gender: 'Male',
      dob: '',
      joiningDate: new Date().toISOString().split('T')[0],
      addressLine1: '',
      addressLine2: '',
      city: 'Chennai',
      district: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '',
      country: 'India',
      twoFactorEnabled: false,
      sessionTimeout: 30,
      forcePasswordChange: true
    });
    setWizardPassword('');
    setStep(1);
    setActiveTab('users');
  };

  // Edit User Profile Info
  const handleEditUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    
    const updated = users.map(u => {
      if (u.id === editingUser.id) {
        return { 
          ...u,
          name: `${editingUser.firstName} ${editingUser.lastName}`,
          firstName: editingUser.firstName,
          lastName: editingUser.lastName,
          email: editingUser.email,
          mobile: editingUser.mobile,
          role: editingUser.role,
          department: editingUser.department,
          designation: editingUser.designation,
          branch: editingUser.branch,
          serviceArea: editingUser.serviceArea,
          status: editingUser.status
        };
      }
      return u;
    });

    setUsers(updated);
    saveUsers(updated);
    logAction(
      'User Management',
      'EDIT_USER',
      `Updated profile credentials parameters for employee ${editingUser.name}`
    );
    showToast("Profile settings updated successfully.", "success");
    setIsEditModalOpen(false);
    setEditingUser(null);
  };

  // Department Operations
  const handleDeptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName) return;

    if (editingDept) {
      // Modify
      const updated = departments.map(d => {
        if (d.id === editingDept.id) {
          return { ...d, name: deptName, head: deptHead, status: deptStatus, description: deptDesc };
        }
        return d;
      });
      setDepartments(updated);
      saveDepartments(updated);
      logAction('User Management', 'EDIT_DEPT', `Updated department info for '${deptName}'`);
      showToast("Department updated successfully.", "success");
    } else {
      // New
      const newDept: Department = {
        id: `DEPT-${Math.floor(10 + Math.random() * 90)}`,
        name: deptName,
        head: deptHead,
        status: deptStatus,
        description: deptDesc,
        memberCount: 0
      };
      const updated = [...departments, newDept];
      setDepartments(updated);
      saveDepartments(updated);
      logAction('User Management', 'CREATE_DEPT', `Configured new organizational department '${deptName}'`);
      showToast("Department created successfully.", "success");
    }

    setIsDeptModalOpen(false);
    setEditingDept(null);
    setDeptName('');
    setDeptHead('');
    setDeptDesc('');
  };

  const handleRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName) return;

    if (selectedRole) {
      const updated = roles.map(r => {
        if (r.id === selectedRole.id) {
          return { ...r, name: roleName, description: roleDesc };
        }
        return r;
      });
      setRoles(updated);
      saveSystemRoles(updated);
      logAction('User Management', 'EDIT_ROLE', `Updated role metadata for ${roleName}`);
      showToast("Role details modified.", "success");
    } else {
      const newRole: SystemRole = {
        id: `ROLE-${Math.floor(10 + Math.random() * 90)}`,
        name: roleName,
        description: roleDesc,
        isSystem: false,
        userCount: 0,
        createdAt: new Date().toISOString().split('T')[0],
        createdBy: currentUser.name,
        permissions: {
          dashboard: { view: true },
          customers: { view: true, create: false, edit: false, delete: false, export: false },
          connections: { view: true, approve: false, reject: false },
          refills: { create: false, approve: false, assignDelivery: false, complete: false },
          support: { create: true, assign: false, resolve: false, close: false },
          payments: { createInvoice: false, recordPayment: false, processRefund: false },
          plasticCollection: { schedule: false, recordWeight: false, complete: false },
          cms: { managePages: false, publishContent: false },
          reports: { view: false, export: false },
          settings: { view: false, update: false },
          users: { create: false, edit: false, delete: false, assignRoles: false, resetPassword: false },
          auditLogs: { view: false }
        }
      };
      const updated = [...roles, newRole];
      setRoles(updated);
      saveSystemRoles(updated);
      logAction('User Management', 'CREATE_ROLE', `Created custom authorization role '${roleName}'`);
      showToast("Custom system role added.", "success");
    }
    setIsRoleModalOpen(false);
    setSelectedRole(null);
    setRoleName('');
    setRoleDesc('');
  };

  const togglePermission = (roleId: string, moduleKey: keyof SystemRole['permissions'], actionKey: string) => {
    const updated = roles.map(r => {
      if (r.id === roleId) {
        const modulePerms = { ...r.permissions[moduleKey] } as any;
        modulePerms[actionKey] = !modulePerms[actionKey];
        return {
          ...r,
          permissions: {
            ...r.permissions,
            [moduleKey]: modulePerms
          }
        };
      }
      return r;
    });
    setRoles(updated);
    saveSystemRoles(updated);
    showToast("Role clearance permissions matrix saved.", "success");
  };

  // Soft Delete Department
  const handleDeleteDept = (dept: Department) => {
    if (window.confirm(`Are you sure you want to deactivate the ${dept.name} department?`)) {
      const updated = departments.map(d => {
        if (d.id === dept.id) {
          return { ...d, status: 'Inactive' as const };
        }
        return d;
      });
      setDepartments(updated);
      saveDepartments(updated);
      logAction('User Management', 'DELETE_DEPT', `Deactivated department: ${dept.name}`);
      showToast(`Department ${dept.name} has been set to Inactive.`, 'info');
    }
  };

  // Export Data routines
  const handleExportCSV = () => {
    const headers = 'EmployeeID,Name,Username,Email,Mobile,Role,Department,Branch,ServiceArea,Status,LastLogin\n';
    const rows = filteredUsers.map(u => 
      `"${u.employeeId}","${u.name}","${u.username}","${u.email}","${u.mobile}","${u.role}","${u.department}","${u.branch}","${u.serviceArea}","${u.status}","${u.lastLogin || ''}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Aazhyor_Users_Report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    showToast("CSV user directory summary exported.", "success");
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const margin = 12;
      let currentY = 15;

      doc.setFillColor(22, 163, 74);
      doc.rect(margin, currentY, 273, 4, 'F');
      currentY += 8;

      doc.setTextColor(22, 163, 74);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text('AAZHYOR CLEANTECH PORTAL', margin, currentY);

      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('USER IDENTITY & ACCESS MANAGEMENT DIRECTORY REPORT', margin, currentY + 5);

      doc.setTextColor(30, 41, 59);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 285 - margin, currentY, { align: 'right' });
      doc.text(`Operator: ${currentUser.name}`, 285 - margin, currentY + 5, { align: 'right' });

      currentY += 12;
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, currentY, 285 - margin, currentY);
      currentY += 6;

      doc.setFillColor(30, 41, 59);
      doc.rect(margin, currentY, 273, 6, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);

      const cols = [
        { name: 'Emp ID', x: margin + 3 },
        { name: 'Full Name', x: margin + 25 },
        { name: 'Username', x: margin + 65 },
        { name: 'Email', x: margin + 105 },
        { name: 'Role', x: margin + 160 },
        { name: 'Department', x: margin + 200 },
        { name: 'Branch', x: margin + 235 },
        { name: 'Status', x: margin + 260 }
      ];

      cols.forEach(c => doc.text(c.name, c.x, currentY + 4));
      currentY += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);

      filteredUsers.slice(0, 28).forEach((u, idx) => {
        if (idx % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, currentY, 273, 5.5, 'F');
        }
        doc.setTextColor(30, 41, 59);
        doc.text(u.employeeId || '', cols[0].x, currentY + 4);
        doc.text(u.name.substring(0, 20), cols[1].x, currentY + 4);
        doc.text(u.username.substring(0, 20), cols[2].x, currentY + 4);
        doc.text(u.email.substring(0, 26), cols[3].x, currentY + 4);
        doc.text(u.role, cols[4].x, currentY + 4);
        doc.text(u.department || 'General', cols[5].x, currentY + 4);
        doc.text(u.branch || 'HQ', cols[6].x, currentY + 4);
        
        if (u.status === 'Active') doc.setTextColor(22, 163, 74);
        else if (u.status === 'Locked') doc.setTextColor(225, 29, 72);
        else doc.setTextColor(217, 119, 6);
        
        doc.text(u.status, cols[7].x, currentY + 4);

        currentY += 5.5;
      });

      doc.save(`Aazhyor_Users_Directory_${new Date().toISOString().split('T')[0]}.pdf`);
      showToast("PDF User Directory exported successfully.", "success");
    } catch (err) {
      console.error("PDF export error:", err);
      showToast("Failed to generate PDF export.", "error");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Password strength meter
  const getPasswordStrength = (pw: string) => {
    if (!pw) return { label: 'None', width: '0%', color: 'bg-slate-200' };
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    switch (score) {
      case 1:
      case 2:
        return { label: 'Weak', width: '33%', color: 'bg-rose-500' };
      case 3:
      case 4:
        return { label: 'Medium', width: '66%', color: 'bg-amber-500' };
      case 5:
        return { label: 'Strong', width: '100%', color: 'bg-emerald-500' };
      default:
        return { label: 'Weak', width: '20%', color: 'bg-rose-400' };
    }
  };

  // Mock calculations for charts
  const chartData = useMemo(() => {
    // 1. Role distribution
    const rolesMap: Record<string, number> = {};
    activeUsersList.forEach(u => {
      rolesMap[u.role] = (rolesMap[u.role] || 0) + 1;
    });

    // 2. Department distribution
    const deptsMap: Record<string, number> = {};
    activeUsersList.forEach(u => {
      if (u.department) deptsMap[u.department] = (deptsMap[u.department] || 0) + 1;
    });

    return {
      roles: Object.entries(rolesMap).map(([name, val]) => ({ name, val })),
      depts: Object.entries(deptsMap).map(([name, val]) => ({ name, val }))
    };
  }, [activeUsersList]);

  return (
    <div className={`p-6 min-h-screen rounded-3xl transition-colors duration-300 font-sans text-xs ${
      isDarkMode ? 'dark bg-[#0B0F19] text-slate-350 border border-slate-800' : 'bg-slate-50 text-slate-600'
    }`}>
      
      {/* HEADER ROW */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-[#16A34A] mb-1">
            <ShieldCheck className="h-4 w-4" /> Identity & Access Management (IAM)
          </div>
          <h1 className={`text-xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            System User Management
          </h1>
          <p className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Provision employee system credentials, custom role permissions checklists, and enforce multi-factor policies.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">

          <button
            onClick={() => {
              setStep(1);
              setActiveTab('create');
            }}
            className="flex-1 md:flex-initial bg-[#16A34A] hover:bg-[#15803D] text-white px-4 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md shadow-green-600/15 text-xs hover:scale-[1.01] active:scale-[0.99] transition-all"
          >
            <UserPlus className="h-4 w-4" />
            <span>Create User</span>
          </button>
        </div>
      </div>

      {/* TOAST FEEDBACK */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 p-4 rounded-xl shadow-xl border flex items-center gap-3 animate-slide-in font-semibold text-xs ${
          toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
          toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-blue-50 border-blue-200 text-blue-800'
        }`}>
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* NAVIGATION TABS */}
      <div className="flex overflow-x-auto gap-1.5 pb-2 mb-6 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'overview', label: 'Intelligence Dashboard', count: null },
          { id: 'users', label: 'Users Directory', count: filteredUsers.length },
          { id: 'create', label: 'Register Employee', count: null },
          { id: 'roles', label: 'Role Clearance Matrix', count: roles.length },
          { id: 'departments', label: 'Departments', count: departments.length },
          { id: 'logs', label: 'Security & Audit Logs', count: null }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2.5 rounded-xl font-extrabold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === tab.id
                ? isDarkMode ? 'bg-[#16A34A] text-white' : 'bg-slate-900 text-white'
                : isDarkMode ? 'text-slate-400 hover:text-white hover:bg-slate-850' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== null && (
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                activeTab === tab.id ? 'bg-white/20 text-white' : isDarkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-600'
              }`}>{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* VIEW SUB-ROUTINES */}

      {/* TAB 1: OVERVIEW DASHBOARD */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI CARDS GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className={`p-4 rounded-2xl border shadow-sm flex items-center gap-4 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="bg-green-50 text-[#16A34A] p-3.5 rounded-xl">
                <Users className="h-5.5 w-5.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Total Staff Users</span>
                <span className={`text-xl font-extrabold mt-1 block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                  {stats.total}
                </span>
                <span className="text-[9px] text-[#16A34A] font-bold block mt-0.5">Active Staff Base</span>
              </div>
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm flex items-center gap-4 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl">
                <UserCheck className="h-5.5 w-5.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Active Sessions</span>
                <span className={`text-xl font-extrabold mt-1 block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                  {stats.active}
                </span>
                <span className="text-[9px] text-emerald-600 font-bold block mt-0.5">Online Now: {stats.online}</span>
              </div>
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm flex items-center gap-4 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl">
                <UserX className="h-5.5 w-5.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Inactive Users</span>
                <span className={`text-xl font-extrabold mt-1 block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                  {stats.inactive}
                </span>
                <span className="text-[9px] text-slate-400 font-bold block mt-0.5">Suspended Access</span>
              </div>
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm flex items-center gap-4 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl">
                <ShieldAlert className="h-5.5 w-5.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Locked Accounts</span>
                <span className={`text-xl font-extrabold mt-1 block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                  {stats.locked}
                </span>
                <span className="text-[9px] text-rose-500 font-bold block mt-0.5">Intrusion Blocks Active</span>
              </div>
            </div>

          </div>

          {/* CHARTS CONTAINER */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Roles Distribution Chart */}
            <div className={`p-5 rounded-2xl border shadow-sm ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <h3 className={`text-xs font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Users Distribution by Security Role
              </h3>
              <div className="flex flex-col gap-3">
                {chartData.roles.map((item, idx) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between font-bold text-[10px] text-slate-400">
                      <span>{item.name}</span>
                      <span className="text-slate-600 dark:text-slate-200">{item.val} ({Math.round(item.val / stats.total * 100)}%)</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all ${
                          idx % 3 === 0 ? 'bg-[#16A34A]' : idx % 3 === 1 ? 'bg-indigo-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${(item.val / stats.total) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Department Distribution Chart */}
            <div className={`p-5 rounded-2xl border shadow-sm ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <h3 className={`text-xs font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                Department Personnel Counts
              </h3>
              <div className="flex flex-col gap-3">
                {chartData.depts.map((item, idx) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between font-bold text-[10px] text-slate-400">
                      <span>{item.name}</span>
                      <span className="text-slate-600 dark:text-slate-200">{item.val}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-blue-500" 
                        style={{ width: `${(item.val / Math.max(...chartData.depts.map(d => d.val))) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Login Activity Graph */}
            <div className={`p-5 rounded-2xl border shadow-sm ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <h3 className={`text-xs font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-855'}`}>
                Hourly Login Volume Activity
              </h3>
              <div className="h-44 flex items-end gap-1.5 border-b border-l border-slate-200 dark:border-slate-800 p-2">
                {[12, 18, 42, 21, 65, 34, 48, 80, 52, 90, 45, 60].map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                    <div className="absolute bottom-full mb-1 bg-slate-900 text-white text-[8px] font-bold px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      {val}
                    </div>
                    <div 
                      className="w-full bg-[#16A34A]/80 hover:bg-[#16A34A] rounded-t-sm transition-all"
                      style={{ height: `${val}%` }}
                    />
                    <span className="text-[8px] text-slate-400 mt-1 font-bold">{idx * 2}h</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-3 text-[9px] text-slate-400 font-bold">
                <span>Peak Load: 18:00 hrs</span>
                <span>Active vs Inactive Rate: {Math.round(stats.active / stats.total * 100)}%</span>
              </div>
            </div>

          </div>

          {/* MOCK AUDIT TIMELINE SUMMARY */}
          <div className={`p-5 rounded-2xl border shadow-sm ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <h3 className={`text-xs font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
              Recent Security Violations & Block Logs
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <div className="py-3 flex items-start justify-between gap-4">
                <div className="flex gap-3">
                  <div className="bg-rose-50 text-rose-600 p-2 rounded-lg mt-0.5">
                    <ShieldAlert className="h-4 w-4" />
                  </div>
                  <div>
                    <span className={`font-bold block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                      Account auto-locked due to consecutive login failures
                    </span>
                    <span className="text-slate-400 text-[10px] block mt-0.5">Auditor Meera Krishnan — IP: 192.168.1.55</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-400">2026-07-15 03:00 PM</span>
              </div>
              <div className="py-3 flex items-start justify-between gap-4">
                <div className="flex gap-3">
                  <div className="bg-amber-50 text-amber-600 p-2 rounded-lg mt-0.5">
                    <Fingerprint className="h-4 w-4" />
                  </div>
                  <div>
                    <span className={`font-bold block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                      Two-Factor Authentication configuration disabled by operator
                    </span>
                    <span className="text-slate-400 text-[10px] block mt-0.5">Marketing John Doe — IP: 91.22.45.101</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-400">2026-07-10 02:05 PM</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USER DIRECTORY TABLE */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          
          {/* SEARCH AND ADVANCED FILTERS BAR */}
          <div className={`p-4 rounded-2xl border shadow-sm space-y-3 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
              
              {/* Search input */}
              <div className="relative w-full md:w-80 group">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 group-focus-within:text-[#16A34A] transition-colors" />
                <input
                  type="text"
                  placeholder="Search by ID, name, email, username..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-9 pr-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] font-bold text-xs transition-all ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                />
              </div>

              {/* Bulk operations: Export, Print */}
              <div className="flex items-center gap-2 w-full md:w-auto">
                <button
                  onClick={handleExportPDF}
                  className="flex-1 md:flex-initial px-3 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs transition-all shadow-sm"
                >
                  <Download className="h-4 w-4" />
                  <span>Export PDF</span>
                </button>
                <button
                  onClick={handleExportCSV}
                  className={`flex-1 md:flex-initial px-3 py-2 border rounded-xl font-bold flex items-center justify-center gap-2 text-xs transition-all ${
                    isDarkMode ? 'border-slate-800 text-slate-350 bg-slate-850 hover:bg-slate-800' : 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50'
                  }`}
                >
                  <Download className="h-4 w-4" />
                  <span>Export CSV</span>
                </button>
                <button
                  onClick={handlePrint}
                  className={`flex-1 md:flex-initial px-3 py-2 border rounded-xl font-bold flex items-center justify-center gap-2 text-xs transition-all ${
                    isDarkMode ? 'border-slate-800 text-slate-350 bg-slate-850 hover:bg-slate-800' : 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50'
                  }`}
                >
                  <Printer className="h-4 w-4" />
                  <span>Print Directory</span>
                </button>
              </div>

            </div>

            {/* Filter Dropdowns Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 border-t border-slate-100 dark:border-slate-800/60 pt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              
              <div className="space-y-1">
                <span>Filter Role</span>
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className={`w-full px-2.5 py-1.5 border rounded-lg focus:outline-none text-xs ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="All">All Roles</option>
                  {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <span>Filter Department</span>
                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className={`w-full px-2.5 py-1.5 border rounded-lg focus:outline-none text-xs ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="All">All Departments</option>
                  {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <span>Filter Status</span>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className={`w-full px-2.5 py-1.5 border rounded-lg focus:outline-none text-xs ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Locked">Locked</option>
                </select>
              </div>

              <div className="space-y-1">
                <span>Filter Branch</span>
                <select
                  value={filterBranch}
                  onChange={(e) => setFilterBranch(e.target.value)}
                  className={`w-full px-2.5 py-1.5 border rounded-lg focus:outline-none text-xs ${
                    isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="All">All Branches</option>
                  <option value="Headquarters">Headquarters</option>
                  <option value="Lagos Hub">Lagos Hub</option>
                  <option value="Abuja Hub">Abuja Hub</option>
                  <option value="Accra Office">Accra Office</option>
                </select>
              </div>

              <div className="space-y-1 col-span-2 md:col-span-1">
                <span>Sort Order</span>
                <div className="flex gap-1.5">
                  <select
                    value={sortField as string}
                    onChange={(e) => setSortField(e.target.value as any)}
                    className={`flex-1 px-2.5 py-1.5 border rounded-lg focus:outline-none text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  >
                    <option value="employeeId">Employee ID</option>
                    <option value="name">Name</option>
                    <option value="username">Username</option>
                    <option value="role">Role</option>
                    <option value="department">Department</option>
                    <option value="lastLogin">Last Login</option>
                  </select>
                  <button
                    onClick={() => setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')}
                    className={`px-2.5 border rounded-lg text-xs font-extrabold ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  >
                    {sortDirection === 'asc' ? '▲' : '▼'}
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* USERS DATA TABLE */}
          <div className={`rounded-2xl border shadow-sm overflow-hidden ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1200px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                    <th className="px-6 py-4">Employee ID</th>
                    <th className="px-6 py-4">User Details</th>
                    <th className="px-6 py-4">Role Clearance</th>
                    <th className="px-6 py-4">Department & Branch</th>
                    <th className="px-6 py-4">Service Area</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Last Authentication</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150/40 dark:divide-slate-800/40">
                  {paginatedUsers.length > 0 ? (
                    paginatedUsers.map(user => (
                      <tr 
                        key={user.id} 
                        className={`hover:bg-slate-50/40 dark:hover:bg-slate-800/20 transition-colors font-medium ${
                          user.email === currentUser.email ? 'bg-green-500/5' : ''
                        }`}
                      >
                        {/* Employee ID */}
                        <td className="px-6 py-4 font-mono font-extrabold text-slate-500">{user.employeeId}</td>
                        
                        {/* User Details */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img 
                              src={user.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150'} 
                              alt={user.name} 
                              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-800"
                            />
                            <div>
                              <span className={`font-extrabold text-xs block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                                {user.name} 
                                {user.email === currentUser.email && (
                                  <span className="ml-2 bg-[#16A34A]/25 text-[#16A34A] text-[8px] font-extrabold px-1.5 py-0.5 rounded-full">
                                    YOU
                                  </span>
                                )}
                              </span>
                              <span className="text-[10px] text-slate-400 block mt-0.5">@{user.username} • {user.email}</span>
                              <span className="text-[9px] text-slate-400 font-bold block mt-0.5">{user.mobile}</span>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[9px] font-extrabold ${
                            user.role === 'Super Admin' ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' :
                            user.role.includes('Admin') ? 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20' :
                            user.role.includes('Manager') ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' :
                            'bg-slate-500/10 text-slate-650 border-slate-500/20'
                          }`}>
                            <Shield className="h-3 w-3 shrink-0" />
                            {user.role}
                          </span>
                        </td>

                        {/* Dept & Branch */}
                        <td className="px-6 py-4">
                          <div className="space-y-0.5">
                            <span className={`font-bold block ${isDarkMode ? 'text-slate-350' : 'text-slate-700'}`}>
                              {user.department || '-'}
                            </span>
                            <span className="text-[9px] text-slate-400 block">{user.designation || '-'} • {user.branch || '-'}</span>
                          </div>
                        </td>

                        {/* Service Area */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1 text-slate-500 font-bold">
                            <MapPin className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                            <span>{user.serviceArea || 'All Areas'}</span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          {user.status === 'Active' ? (
                            <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full text-[9px] font-extrabold border border-emerald-500/20">
                              Active
                            </span>
                          ) : user.status === 'Locked' || user.isLocked ? (
                            <span className="inline-flex items-center gap-1 bg-rose-500/10 text-rose-600 px-2 py-0.5 rounded-full text-[9px] font-extrabold border border-rose-500/20">
                              Locked
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 bg-slate-500/10 text-slate-450 px-2 py-0.5 rounded-full text-[9px] font-extrabold border border-slate-500/20">
                              Inactive
                            </span>
                          )}
                        </td>

                        {/* Last Authentication */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-slate-500">
                            <Clock className="h-3.5 w-3.5 text-slate-450 shrink-0" />
                            <span className="font-mono text-[10px]">{user.lastLogin || 'Never'}</span>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setIsProfileDrawerOpen(true);
                              }}
                              title="View Full Profile Drawer"
                              className={`p-1.5 rounded-lg border transition-colors ${
                                isDarkMode ? 'border-slate-800 text-slate-350 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                setEditingUser(user);
                                setIsEditModalOpen(true);
                              }}
                              title="Edit User Info"
                              className={`p-1.5 rounded-lg border transition-colors ${
                                isDarkMode ? 'border-slate-800 text-slate-350 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                setPwResetUser(user);
                                setNewPassword('');
                                setConfirmPassword('');
                              }}
                              title="Reset Password"
                              className={`p-1.5 rounded-lg border transition-colors ${
                                isDarkMode ? 'border-slate-800 text-slate-350 hover:bg-slate-800 hover:text-emerald-500' : 'border-slate-200 text-slate-605 hover:bg-slate-50 hover:text-[#16A34A]'
                              }`}
                            >
                              <Key className="h-3.5 w-3.5" />
                            </button>

                            <button
                              onClick={() => handleLockUnlock(user)}
                              title={user.status === 'Locked' || user.isLocked ? "Unlock credentials" : "Lock security account"}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                user.status === 'Locked' || user.isLocked
                                  ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                                  : isDarkMode ? 'border-slate-800 text-slate-350 hover:bg-slate-800' : 'border-slate-200 text-slate-605 hover:bg-slate-50'
                              }`}
                            >
                              {user.status === 'Locked' || user.isLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                            </button>

                            <button
                              onClick={() => handleActivateDeactivate(user)}
                              title={user.status === 'Active' ? "Deactivate credentials" : "Activate credentials"}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                isDarkMode ? 'border-slate-800 text-slate-350 hover:bg-slate-800' : 'border-slate-200 text-slate-605 hover:bg-slate-50'
                              }`}
                            >
                              {user.status === 'Active' ? <UserX className="h-3.5 w-3.5 text-rose-500" /> : <UserCheck className="h-3.5 w-3.5 text-emerald-500" />}
                            </button>

                            <button
                              onClick={() => handleSoftDelete(user)}
                              title="Delete user profile"
                              disabled={user.email === currentUser.email}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                user.email === currentUser.email
                                  ? 'opacity-40 cursor-not-allowed'
                                  : 'hover:bg-rose-500/10 text-rose-500 hover:border-rose-500/20 border-transparent'
                              }`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-bold">
                        <AlertCircle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                        <span>No personnel matching query filter parameters.</span>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION PANEL */}
            {totalPages > 1 && (
              <div className="px-6 py-4 flex items-center justify-between border-t border-slate-200/60 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-850/50 font-bold text-slate-400">
                <span className="text-[10px]">
                  Showing {(currentPage - 1) * rowsPerPage + 1} - {Math.min(currentPage * rowsPerPage, filteredUsers.length)} of {filteredUsers.length} profiles
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="p-2 border rounded-lg disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentPage(idx + 1)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] ${
                        currentPage === idx + 1
                          ? 'bg-slate-900 text-white dark:bg-[#16A34A]'
                          : 'bg-white dark:bg-slate-850 dark:border-slate-800'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 border rounded-lg disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* TAB 3: REGISTER EMPLOYEE WIZARD */}
      {activeTab === 'create' && (
        <div className={`p-6 rounded-2xl border shadow-sm max-w-3xl mx-auto space-y-6 ${
          isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
        }`}>
          
          {/* STEPPER PROGRESS */}
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            {[
              { num: 1, name: 'Personal Profile' },
              { num: 2, name: 'Contact & Location' },
              { num: 3, name: 'Employment Details' },
              { num: 4, name: 'Access Parameters' }
            ].map(s => (
              <div key={s.num} className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] ${
                  step === s.num 
                    ? 'bg-[#16A34A] text-white' 
                    : step > s.num ? 'bg-slate-900 text-white dark:bg-slate-800' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                }`}>
                  {s.num}
                </div>
                <span className={`text-[10px] font-bold hidden sm:inline ${
                  step === s.num ? 'text-[#16A34A]' : 'text-slate-455'
                }`}>{s.name}</span>
              </div>
            ))}
          </div>

          {/* STEP 1: PERSONAL INFORMATION */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className={`font-bold text-xs ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                1. Basic Personal Profile
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">First Name *</label>
                  <input
                    type="text"
                    required
                    value={wizardData.firstName}
                    onChange={(e) => setWizardData(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="e.g. Jonathan"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={wizardData.lastName}
                    onChange={(e) => setWizardData(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="e.g. Carter"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={wizardData.dob}
                    onChange={(e) => setWizardData(prev => ({ ...prev, dob: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Gender Clearance</label>
                  <select
                    value={wizardData.gender}
                    onChange={(e) => setWizardData(prev => ({ ...prev, gender: e.target.value as any }))}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: CONTACT & LOCATION */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className={`font-bold text-xs ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                2. Contact Information & Residential Address
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Mobile Number *</label>
                  <input
                    type="text"
                    required
                    value={wizardData.mobile}
                    onChange={(e) => setWizardData(prev => ({ ...prev, mobile: e.target.value }))}
                    placeholder="e.g. +91 94440 12345"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Alternate Mobile</label>
                  <input
                    type="text"
                    value={wizardData.alternateMobile}
                    onChange={(e) => setWizardData(prev => ({ ...prev, alternateMobile: e.target.value }))}
                    placeholder="Optional details"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="col-span-1 sm:col-span-2 space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Address Line 1 *</label>
                  <input
                    type="text"
                    required
                    value={wizardData.addressLine1}
                    onChange={(e) => setWizardData(prev => ({ ...prev, addressLine1: e.target.value }))}
                    placeholder="Door number, building or apartment name"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">District / Locality</label>
                  <input
                    type="text"
                    value={wizardData.district}
                    onChange={(e) => setWizardData(prev => ({ ...prev, district: e.target.value }))}
                    placeholder="Adyar / Wuse"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Postal PIN Code *</label>
                  <input
                    type="text"
                    required
                    value={wizardData.pincode}
                    onChange={(e) => setWizardData(prev => ({ ...prev, pincode: e.target.value }))}
                    placeholder="e.g. 600020"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: EMPLOYMENT DETAILS */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className={`font-bold text-xs ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                3. Job Employment Specifications
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Department Allocation *</label>
                  <select
                    value={wizardData.department}
                    onChange={(e) => setWizardData(prev => ({ ...prev, department: e.target.value }))}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  >
                    {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Designation Designation</label>
                  <input
                    type="text"
                    value={wizardData.designation}
                    onChange={(e) => setWizardData(prev => ({ ...prev, designation: e.target.value }))}
                    placeholder="e.g. Technical Field Lead"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Assigned Operational Branch</label>
                  <select
                    value={wizardData.branch}
                    onChange={(e) => setWizardData(prev => ({ ...prev, branch: e.target.value }))}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  >
                    <option value="Headquarters">Headquarters Office</option>
                    <option value="Lagos Hub">Lagos Logistics Hub</option>
                    <option value="Abuja Hub">Abuja Sub-station</option>
                    <option value="Accra Office">Accra Distribution Block</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Primary Service Area Assignment</label>
                  <input
                    type="text"
                    value={wizardData.serviceArea}
                    onChange={(e) => setWizardData(prev => ({ ...prev, serviceArea: e.target.value }))}
                    placeholder="e.g. Lagos Island"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Employment Clearance Type</label>
                  <select
                    value={wizardData.employmentType}
                    onChange={(e) => setWizardData(prev => ({ ...prev, employmentType: e.target.value as any }))}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  >
                    <option value="Full-time">Full-time Employee</option>
                    <option value="Part-time">Part-time Staff</option>
                    <option value="Contract">Independent Contractor</option>
                    <option value="Intern">Intern Assistant</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Corporate Joining Date</label>
                  <input
                    type="date"
                    value={wizardData.joiningDate}
                    onChange={(e) => setWizardData(prev => ({ ...prev, joiningDate: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: ACCESS PARAMETERS & AUTH POLICIES */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className={`font-bold text-xs ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                4. System Credentials & Security Policies
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Preferred Username *</label>
                  <input
                    type="text"
                    required
                    value={wizardData.username}
                    onChange={(e) => setWizardData(prev => ({ ...prev, username: e.target.value.toLowerCase() }))}
                    placeholder="e.g. sam.carter"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={wizardData.email}
                    onChange={(e) => setWizardData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="e.g. name@aazhyorin.com"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Assign Role Assignment *</label>
                  <select
                    value={wizardData.role}
                    onChange={(e) => setWizardData(prev => ({ ...prev, role: e.target.value as any }))}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  >
                    {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-400 block uppercase text-[9px]">Temporary Password *</label>
                  <input
                    type="password"
                    required
                    value={wizardPassword}
                    onChange={(e) => setWizardPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                  {/* Password strength bar */}
                  {wizardPassword && (
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between font-bold text-[8px] uppercase tracking-wider text-slate-400">
                        <span>Strength: {getPasswordStrength(wizardPassword).label}</span>
                      </div>
                      <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${getPasswordStrength(wizardPassword).color}`}
                          style={{ width: getPasswordStrength(wizardPassword).width }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="col-span-1 sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 mt-2">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wizardData.twoFactorEnabled}
                      onChange={(e) => setWizardData(prev => ({ ...prev, twoFactorEnabled: e.target.checked }))}
                      className="rounded text-[#16A34A] focus:ring-0 w-4 h-4 border-slate-300"
                    />
                    <div>
                      <span className={`font-bold block ${isDarkMode ? 'text-slate-350' : 'text-slate-700'}`}>
                        Enable Two-Factor Authentication (2FA)
                      </span>
                      <span className="text-[9px] text-slate-400 block mt-0.5 font-medium">Verify login attempts via Google Authenticator.</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wizardData.forcePasswordChange}
                      onChange={(e) => setWizardData(prev => ({ ...prev, forcePasswordChange: e.target.checked }))}
                      className="rounded text-[#16A34A] focus:ring-0 w-4 h-4 border-slate-300"
                    />
                    <div>
                      <span className={`font-bold block ${isDarkMode ? 'text-slate-350' : 'text-slate-700'}`}>
                        Force Password Change on First Login
                      </span>
                      <span className="text-[9px] text-slate-400 block mt-0.5 font-medium">User will be prompted to replace temp credentials.</span>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP CONTROLS */}
          <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800 pt-4 mt-6">
            <button
              onClick={() => setStep(prev => Math.max(1, prev - 1))}
              disabled={step === 1}
              className={`px-4 py-2 border rounded-xl font-bold text-xs disabled:opacity-40 ${
                isDarkMode ? 'border-slate-800 hover:bg-slate-800 text-white' : 'border-slate-200 hover:bg-slate-50 text-slate-655'
              }`}
            >
              Previous
            </button>
            {step < 4 ? (
              <button
                onClick={() => setStep(prev => Math.min(4, prev + 1))}
                className="bg-slate-900 text-white dark:bg-[#16A34A] px-5 py-2 rounded-xl font-bold text-xs"
              >
                Next Step
              </button>
            ) : (
              <button
                onClick={handleCreateUserSubmit}
                className="bg-[#16A34A] hover:bg-[#15803D] text-white px-6 py-2 rounded-xl font-bold text-xs shadow-md shadow-green-600/15"
              >
                Provision User
              </button>
            )}
          </div>

        </div>
      )}

      {/* TAB 4: ROLE CLEARANCE MATRIX */}
      {activeTab === 'roles' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className={`text-sm font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                Role Clearance Checklist & Custom Definitions
              </h2>
              <p className="text-[10px] text-slate-400 mt-0.5">Assign module-level authorizations globally or configure bespoke roles.</p>
            </div>
            <button
              onClick={() => {
                setSelectedRole(null);
                setRoleName('');
                setRoleDesc('');
                setIsRoleModalOpen(true);
              }}
              className="bg-slate-900 text-white dark:bg-[#16A34A] px-4 py-2 rounded-xl font-bold flex items-center gap-2 text-xs"
            >
              <PlusCircle className="h-4 w-4" /> Add Custom Role
            </button>
          </div>

          {/* LIST OF DEFINED ROLES */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {roles.map(role => (
              <div 
                key={role.id}
                className={`p-4 rounded-2xl border shadow-sm flex flex-col justify-between gap-4 ${
                  isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className={`font-extrabold text-xs ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                      {role.name}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold ${
                      role.isSystem ? 'bg-blue-500/10 text-blue-600' : 'bg-amber-500/10 text-amber-600'
                    }`}>
                      {role.isSystem ? 'Built-in System' : 'Custom Config'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2 leading-relaxed font-medium">
                    {role.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-[10px] font-bold text-slate-400">
                  <span>Users: {role.userCount}</span>
                  {!role.isSystem && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setSelectedRole(role);
                          setRoleName(role.name);
                          setRoleDesc(role.description);
                          setIsRoleModalOpen(true);
                        }}
                        className="hover:text-slate-800 p-1"
                      >
                        Edit
                      </button>
                      <span>•</span>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete the custom role ${role.name}?`)) {
                            const updated = roles.filter(r => r.id !== role.id);
                            setRoles(updated);
                            saveSystemRoles(updated);
                            showToast("Custom role deleted successfully.", "info");
                          }
                        }}
                        className="hover:text-rose-500 p-1"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* PERMISSION CHECKLIST MATRIX */}
          <div className={`p-5 rounded-2xl border shadow-sm overflow-hidden ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <h3 className={`text-xs font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
              Global Module-by-Role Authorization Matrix
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[8px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                    <th className="px-6 py-4">Administrative Role</th>
                    <th className="px-4 py-4 text-center">Dashboard</th>
                    <th className="px-4 py-4 text-center">Customers</th>
                    <th className="px-4 py-4 text-center">Connections</th>
                    <th className="px-4 py-4 text-center">Refills</th>
                    <th className="px-4 py-4 text-center">Support Desk</th>
                    <th className="px-4 py-4 text-center">Payments</th>
                    <th className="px-4 py-4 text-center">CMS Website</th>
                    <th className="px-4 py-4 text-center">Reports</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150/40 dark:divide-slate-800/40 font-bold text-slate-655 dark:text-slate-300">
                  {roles.map(role => (
                    <tr key={role.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/20">
                      <td className="px-6 py-4">
                        <span className="block font-extrabold text-xs">{role.name}</span>
                        <span className="text-[9px] text-slate-400 font-medium block mt-0.5">{role.description.slice(0, 45)}...</span>
                      </td>

                      {/* Dashboard View */}
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={role.permissions.dashboard.view}
                          onChange={() => togglePermission(role.id, 'dashboard', 'view')}
                          className="rounded text-[#16A34A] focus:ring-0 w-4 h-4"
                        />
                      </td>

                      {/* Customers View */}
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={role.permissions.customers.view}
                          onChange={() => togglePermission(role.id, 'customers', 'view')}
                          className="rounded text-[#16A34A] focus:ring-0 w-4 h-4"
                        />
                      </td>

                      {/* Connections View */}
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={role.permissions.connections.view}
                          onChange={() => togglePermission(role.id, 'connections', 'view')}
                          className="rounded text-[#16A34A] focus:ring-0 w-4 h-4"
                        />
                      </td>

                      {/* Refills View */}
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={role.permissions.refills.create}
                          onChange={() => togglePermission(role.id, 'refills', 'create')}
                          className="rounded text-[#16A34A] focus:ring-0 w-4 h-4"
                        />
                      </td>

                      {/* Support View */}
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={role.permissions.support.create}
                          onChange={() => togglePermission(role.id, 'support', 'create')}
                          className="rounded text-[#16A34A] focus:ring-0 w-4 h-4"
                        />
                      </td>

                      {/* Payments View */}
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={role.permissions.payments.createInvoice}
                          onChange={() => togglePermission(role.id, 'payments', 'createInvoice')}
                          className="rounded text-[#16A34A] focus:ring-0 w-4 h-4"
                        />
                      </td>

                      {/* CMS View */}
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={role.permissions.cms.managePages}
                          onChange={() => togglePermission(role.id, 'cms', 'managePages')}
                          className="rounded text-[#16A34A] focus:ring-0 w-4 h-4"
                        />
                      </td>

                      {/* Reports View */}
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={role.permissions.reports.view}
                          onChange={() => togglePermission(role.id, 'reports', 'view')}
                          className="rounded text-[#16A34A] focus:ring-0 w-4 h-4"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      )}

      {/* TAB 5: DEPARTMENTS MANAGEMENT */}
      {activeTab === 'departments' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className={`text-sm font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                Operational Departments Directory
              </h2>
              <p className="text-[10px] text-slate-400 mt-0.5">Define department leadership, staff quotas, and track member rosters.</p>
            </div>
            <button
              onClick={() => {
                setEditingDept(null);
                setDeptName('');
                setDeptHead('');
                setDeptDesc('');
                setDeptStatus('Active');
                setIsDeptModalOpen(true);
              }}
              className="bg-slate-900 text-white dark:bg-[#16A34A] px-4 py-2 rounded-xl font-bold flex items-center gap-2 text-xs"
            >
              <PlusCircle className="h-4 w-4" /> Add Department
            </button>
          </div>

          <div className={`rounded-2xl border shadow-sm overflow-hidden ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                    <th className="px-6 py-4">Department Name</th>
                    <th className="px-6 py-4">Department Head</th>
                    <th className="px-6 py-4">Staff Members</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150/40 dark:divide-slate-800/40">
                  {departments.map(dept => (
                    <tr key={dept.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/20 font-medium">
                      <td className="px-6 py-4">
                        <span className={`font-extrabold block text-xs ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                          {dept.name}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-1">{dept.description || '-'}</span>
                      </td>
                      <td className={`px-6 py-4 font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {dept.head || 'Not Assigned'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-655'
                        }`}>
                          {activeUsersList.filter(u => u.department === dept.name).length} personnel
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                          dept.status === 'Active' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-500/10 text-slate-400'
                        }`}>
                          {dept.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingDept(dept);
                              setDeptName(dept.name);
                              setDeptHead(dept.head);
                              setDeptDesc(dept.description || '');
                              setDeptStatus(dept.status);
                              setIsDeptModalOpen(true);
                            }}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              isDarkMode ? 'border-slate-800 text-slate-350 hover:bg-slate-800' : 'border-slate-200 text-slate-605 hover:bg-slate-50'
                            }`}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteDept(dept)}
                            className="p-1.5 rounded-lg border border-transparent text-rose-500 hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: SECURITY & AUDIT TRAILS */}
      {activeTab === 'logs' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className={`text-sm font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                Security Activity History & System Audits
              </h2>
              <p className="text-[10px] text-slate-400 mt-0.5">Chronological recording of access attempts, logins, and settings overrides.</p>
            </div>
            <button
              onClick={() => {
                adminApi.getUsers().then(setUsers).catch(() => {});
                showToast("Audit records refreshed from server.", "info");
              }}
              className={`p-2 border rounded-xl flex items-center gap-2 font-bold text-xs ${
                isDarkMode ? 'border-slate-800 hover:bg-slate-850 text-white' : 'border-slate-200 hover:bg-slate-50 text-slate-655'
              }`}
            >
              <RefreshCw className="h-4 w-4" /> Refresh Logs
            </button>
          </div>

          <div className={`p-4 rounded-2xl border shadow-sm ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <h3 className={`text-xs font-bold mb-3 ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
              Simulated Personnel Authentication History
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[8px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                    <th className="py-3">Operator Name</th>
                    <th className="py-3">Login timestamp</th>
                    <th className="py-3">Browser / Device</th>
                    <th className="py-3">IP Address</th>
                    <th className="py-3">Location Country</th>
                    <th className="py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-550">
                  {activeUsersList.slice(0, 6).map(u => (
                    <tr key={u.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-850/20">
                      <td className="py-3 font-bold text-slate-700 dark:text-slate-200">
                        {u.name}
                      </td>
                      <td className="py-3 font-mono text-[10px]">{u.lastLogin || 'Never Logged In'}</td>
                      <td className="py-3">Chrome 125 • MacOS</td>
                      <td className="py-3 font-mono text-[10px]">203.145.12.45</td>
                      <td className="py-3">Chennai, India</td>
                      <td className="py-3 text-center">
                        <span className="bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded text-[8px] font-bold">
                          SUCCESS
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* DIALOGS, DRAWER SIDEBARS & POPUPS */}
      {/* ==================================================== */}

      {/* USER PROFILE SLIDE-OUT DRAWER */}
      {isProfileDrawerOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[2px]">
          
          <div className={`w-full max-w-md h-full shadow-2xl p-6 overflow-y-auto animate-slide-in flex flex-col justify-between ${
            isDarkMode ? 'bg-[#0B0F19] text-slate-300 border-l border-slate-800' : 'bg-white text-slate-655'
          }`}>
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                <h3 className={`text-sm font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                  System Profile Overview
                </h3>
                <button
                  onClick={() => setIsProfileDrawerOpen(false)}
                  className={`p-1.5 rounded-lg border ${
                    isDarkMode ? 'border-slate-800 hover:bg-slate-800 text-white' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* AVATAR HERO */}
              <div className="flex flex-col items-center text-center gap-2 mb-6">
                <img 
                  src={selectedUser.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150'} 
                  alt={selectedUser.name} 
                  className="w-16 h-16 rounded-full object-cover border-2 border-slate-200 dark:border-slate-800 shadow"
                />
                <div>
                  <h4 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-855'}`}>
                    {selectedUser.name}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-bold block mt-0.5">@{selectedUser.username}</span>
                  <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                    selectedUser.role === 'Super Admin' ? 'bg-rose-500/10 text-rose-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  }`}>{selectedUser.role}</span>
                </div>
              </div>

              {/* PROFILE METADATA DETAILS */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <h5 className="font-extrabold uppercase text-[9px] tracking-wider text-slate-400">Personal & Contacts</h5>
                  <div className={`p-3 rounded-xl border space-y-2 text-[10px] font-bold ${
                    isDarkMode ? 'border-slate-800 bg-slate-850/50' : 'border-slate-100 bg-slate-50'
                  }`}>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Email Address</span>
                      <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{selectedUser.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Primary Mobile</span>
                      <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{selectedUser.mobile}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Alternate Phone</span>
                      <span className={isDarkMode ? 'text-slate-350' : 'text-slate-655'}>{selectedUser.alternateMobile || 'None'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Date of Birth</span>
                      <span className={isDarkMode ? 'text-slate-350' : 'text-slate-655'}>{selectedUser.dob || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Residential Town</span>
                      <span className={isDarkMode ? 'text-slate-355' : 'text-slate-600'}>{selectedUser.city || 'Chennai'}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h5 className="font-extrabold uppercase text-[9px] tracking-wider text-slate-400">Employment Details</h5>
                  <div className={`p-3 rounded-xl border space-y-2 text-[10px] font-bold ${
                    isDarkMode ? 'border-slate-800 bg-slate-850/50' : 'border-slate-100 bg-slate-50'
                  }`}>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Employee ID</span>
                      <span className="font-mono text-slate-700 dark:text-slate-200">{selectedUser.employeeId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Department</span>
                      <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{selectedUser.department}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Designation</span>
                      <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>{selectedUser.designation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Branch Office</span>
                      <span className={isDarkMode ? 'text-slate-350' : 'text-slate-655'}>{selectedUser.branch || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Joining Date</span>
                      <span className={isDarkMode ? 'text-slate-350' : 'text-slate-655'}>{selectedUser.joiningDate || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Reporting Manager</span>
                      <span className={isDarkMode ? 'text-slate-355' : 'text-slate-655'}>{selectedUser.reportingManager || '-'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* QUICK CONTROLS IN DRAWER FOOTER */}
            <div className="border-t border-slate-150 dark:border-slate-800 pt-4 mt-6 flex flex-col gap-2">
              <button
                onClick={() => {
                  setEditingUser(selectedUser);
                  setIsEditModalOpen(true);
                }}
                className="w-full py-2 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-xl text-center"
              >
                Modify Credentials
              </button>
              <button
                onClick={() => handleLockUnlock(selectedUser)}
                className={`w-full py-2 border font-bold rounded-xl text-center ${
                  selectedUser.status === 'Locked' || selectedUser.isLocked
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-600'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                {selectedUser.status === 'Locked' || selectedUser.isLocked ? 'Unlock Security Access' : 'Lock Account Lockout'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* EDIT MODAL FOR GENERAL INFO */}
      {isEditModalOpen && editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl shadow-xl border overflow-hidden ${
            isDarkMode ? 'bg-[#151D30] border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-655'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center bg-slate-50/50 dark:bg-slate-850/50">
              <h3 className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                Edit Profile parameters
              </h3>
              <button onClick={() => setIsEditModalOpen(false)}>
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleEditUserSubmit}>
              <div className="p-5 space-y-4">
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">First Name</label>
                    <input
                      type="text"
                      required
                      value={editingUser.firstName}
                      onChange={(e) => setEditingUser(prev => prev ? ({ ...prev, firstName: e.target.value }) : null)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none ${
                        isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Last Name</label>
                    <input
                      type="text"
                      required
                      value={editingUser.lastName}
                      onChange={(e) => setEditingUser(prev => prev ? ({ ...prev, lastName: e.target.value }) : null)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none ${
                        isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Corporate Email</label>
                  <input
                    type="email"
                    required
                    value={editingUser.email}
                    onChange={(e) => setEditingUser(prev => prev ? ({ ...prev, email: e.target.value }) : null)}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={editingUser.mobile}
                    onChange={(e) => setEditingUser(prev => prev ? ({ ...prev, mobile: e.target.value }) : null)}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Clearance Role</label>
                    <select
                      value={editingUser.role}
                      onChange={(e) => setEditingUser(prev => prev ? ({ ...prev, role: e.target.value as any }) : null)}
                      className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none ${
                        isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                      }`}
                    >
                      {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Department</label>
                    <select
                      value={editingUser.department}
                      onChange={(e) => setEditingUser(prev => prev ? ({ ...prev, department: e.target.value }) : null)}
                      className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none ${
                        isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                      }`}
                    >
                      {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                </div>

              </div>

              <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-850/50">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className={`px-4 py-2 border rounded-xl font-bold ${
                    isDarkMode ? 'border-slate-800 text-white' : 'border-slate-200 text-slate-655'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#16A34A] text-white px-5 py-2 rounded-xl font-bold"
                >
                  Save Profile Settings
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* PASSWORD RESET MODAL */}
      {pwResetUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl shadow-xl border overflow-hidden ${
            isDarkMode ? 'bg-[#151D30] border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-655'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center bg-slate-50/50 dark:bg-slate-850/50">
              <h3 className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                Force Reset Password credentials
              </h3>
              <button onClick={() => setPwResetUser(null)}>
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit}>
              <div className="p-5 space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">New Password *</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                  {newPassword && (
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between font-bold text-[8px] uppercase tracking-wider text-slate-400">
                        <span>Complexity: {getPasswordStrength(newPassword).label}</span>
                      </div>
                      <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${getPasswordStrength(newPassword).color}`}
                          style={{ width: getPasswordStrength(newPassword).width }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer border-t border-slate-100 dark:border-slate-800 pt-3">
                  <input
                    type="checkbox"
                    checked={forceChangeToggle}
                    onChange={(e) => setForceChangeToggle(e.target.checked)}
                    className="rounded text-[#16A34A] focus:ring-0 w-4 h-4"
                  />
                  <div>
                    <span className="font-bold text-[10px] block">Force Password Change on Next Login</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5 font-medium">Enforces immediate update during next entry attempt.</span>
                  </div>
                </label>
              </div>

              <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-850/50">
                <button
                  type="button"
                  onClick={() => setPwResetUser(null)}
                  className={`px-4 py-2 border rounded-xl font-bold ${
                    isDarkMode ? 'border-slate-800 text-white' : 'border-slate-200 text-slate-655'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2 rounded-xl font-bold"
                >
                  Reset Password
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* DEPARTMENT MODAL */}
      {isDeptModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl shadow-xl border overflow-hidden ${
            isDarkMode ? 'bg-[#151D30] border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-655'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center bg-slate-50/50 dark:bg-slate-850/50">
              <h3 className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                {editingDept ? 'Edit Operational Department' : 'Create New Department'}
              </h3>
              <button onClick={() => setIsDeptModalOpen(false)}>
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleDeptSubmit}>
              <div className="p-5 space-y-4">
                
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Department Title *</label>
                  <input
                    type="text"
                    required
                    value={deptName}
                    onChange={(e) => setDeptName(e.target.value)}
                    placeholder="e.g. Technical Services"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Department Head Lead</label>
                  <input
                    type="text"
                    value={deptHead}
                    onChange={(e) => setDeptHead(e.target.value)}
                    placeholder="e.g. Tunde Bakare"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Description Overview</label>
                  <textarea
                    value={deptDesc}
                    onChange={(e) => setDeptDesc(e.target.value)}
                    rows={3}
                    placeholder="Describe roles and structural context of this division block."
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none text-xs ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Status Availability</label>
                  <select
                    value={deptStatus}
                    onChange={(e) => setDeptStatus(e.target.value as any)}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  >
                    <option value="Active">Active Availability</option>
                    <option value="Inactive">Inactive Block</option>
                  </select>
                </div>

              </div>

              <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-850/50">
                <button
                  type="button"
                  onClick={() => setIsDeptModalOpen(false)}
                  className={`px-4 py-2 border rounded-xl font-bold ${
                    isDarkMode ? 'border-slate-800 text-white' : 'border-slate-200 text-slate-655'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#16A34A] text-white px-5 py-2 rounded-xl font-bold"
                >
                  {editingDept ? 'Update Department' : 'Configure Department'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* CUSTOM ROLE DEFINITIONS MODAL */}
      {isRoleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl shadow-xl border overflow-hidden ${
            isDarkMode ? 'bg-[#151D30] border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-655'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center bg-slate-50/50 dark:bg-slate-850/50">
              <h3 className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                {selectedRole ? 'Modify Custom Authorization Role' : 'Create Custom Access Role'}
              </h3>
              <button onClick={() => setIsRoleModalOpen(false)}>
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleRoleSubmit}>
              <div className="p-5 space-y-4">
                
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Role Title Name *</label>
                  <input
                    type="text"
                    required
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    placeholder="e.g. Fleet Auditor"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Operational Scope Description *</label>
                  <textarea
                    required
                    value={roleDesc}
                    onChange={(e) => setRoleDesc(e.target.value)}
                    rows={3}
                    placeholder="Brief description of the permissions and responsibilities allocated to this authorization role."
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none text-xs ${
                      isDarkMode ? 'bg-slate-855 border-slate-800 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

              </div>

              <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-850/50">
                <button
                  type="button"
                  onClick={() => setIsRoleModalOpen(false)}
                  className={`px-4 py-2 border rounded-xl font-bold ${
                    isDarkMode ? 'border-slate-800 text-white' : 'border-slate-200 text-slate-655'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#16A34A] text-white px-5 py-2 rounded-xl font-bold"
                >
                  {selectedRole ? 'Save Changes' : 'Generate Role'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
