const API_BASE_URL = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE_URL) || 'http://localhost:8082/api/v1';

export function getAuthToken(): string | null {
  return localStorage.getItem('aazhyorin_admin_token');
}

export function setAuthToken(token: string): void {
  localStorage.setItem('aazhyorin_admin_token', token);
}

export function removeAuthToken(): void {
  localStorage.removeItem('aazhyorin_admin_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    removeAuthToken();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
  }

  const json = await response.json().catch(() => ({}));

  if (!response.ok || (json && json.success === false)) {
    throw new Error(json?.message || `API Error ${response.status}: ${response.statusText}`);
  }

  // Handle standard { success: true, data: ... } or direct JSON response
  return (json && json.data !== undefined ? json.data : json) as T;
}

export const adminApi = {
  // ─── Auth ────────────────────────────────────────────────────────────────
  login: async (usernameOrEmail: string, password: string) => {
    const res = await request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ usernameOrEmail, email: usernameOrEmail, password }),
    });
    const token = res?.accessToken || res?.token || res?.jwtToken || res?.jwt || (res?.data && (res.data.accessToken || res.data.token));
    if (token) {
      setAuthToken(token);
    }
    return res;
  },
  logout: () => {
    removeAuthToken();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth:logout'));
    }
  },
  getCurrentUser: () => request<any>('/auth/me'),

  // ─── Analytics ───────────────────────────────────────────────────────────
  getAnalyticsOverview: () => request<any>('/analytics/overview'),

  // ─── Customers ───────────────────────────────────────────────────────────
  getCustomers: (type?: string) => request<any[]>(`/customers${type ? `?type=${type}` : ''}`),
  getCustomerById: (id: string) => request<any>(`/customers/${id}`),
  createCustomer: (data: any) => request<any>('/customers', { method: 'POST', body: JSON.stringify(data) }),
  updateCustomer: (id: string, data: any) => request<any>(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCustomer: (id: string) => request<any>(`/customers/${id}`, { method: 'DELETE' }),
  updateCustomerStatus: (id: string, status: string) =>
    request<any>(`/customers/${id}/status?status=${status}`, { method: 'PATCH' }),

  // ─── Gas Connections ─────────────────────────────────────────────────────
  getConnections: (status?: string) => request<any[]>(`/connections${status ? `?status=${status}` : ''}`),
  getConnectionById: (id: string) => request<any>(`/connections/${id}`),
  createConnection: (data: any) => request<any>('/connections', { method: 'POST', body: JSON.stringify(data) }),
  updateConnectionStatus: (id: string, status: string, remarks?: string) =>
    request<any>(`/connections/${id}/status?status=${status}${remarks ? `&remarks=${encodeURIComponent(remarks)}` : ''}`, { method: 'PATCH' }),
  scheduleInstallation: (id: string, installationDate: string, timeSlot: string, technician: string, vehicle: string) =>
    request<any>(`/connections/${id}/installation?installationDate=${encodeURIComponent(installationDate)}&timeSlot=${encodeURIComponent(timeSlot)}&technician=${encodeURIComponent(technician)}&vehicle=${encodeURIComponent(vehicle)}`, { method: 'PATCH' }),

  // ─── Cylinder Products Catalog ──────────────────────────────────────────
  getCylinders: () => request<any[]>('/cylinders'),
  createCylinderProduct: (data: any) => request<any>('/cylinders', { method: 'POST', body: JSON.stringify(data) }),
  updateCylinderProduct: (id: string, data: any) => request<any>(`/cylinders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCylinderProduct: (id: string) => request<any>(`/cylinders/${id}`, { method: 'DELETE' }),
  uploadImage: async (file: File): Promise<string> => {
    const token = getAuthToken();
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${API_BASE_URL}/upload/image`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Upload failed' }));
      throw new Error(err.message || `Upload failed (${response.status})`);
    }
    const json = await response.json();
    return json.data as string; // returns the public image URL
  },
  uploadCylinderImage: async (file: File): Promise<string> => {
    return adminApi.uploadImage(file);
  },

  // ─── Cylinder Bookings ───────────────────────────────────────────────────
  getBookings: (customerId?: string) => request<any[]>(`/cylinder-bookings${customerId ? `?customerId=${customerId}` : ''}`),
  getBookingById: (id: string) => request<any>(`/cylinder-bookings/${id}`),
  createBooking: (data: any) => request<any>('/cylinder-bookings', { method: 'POST', body: JSON.stringify(data) }),
  updateBooking: (id: string, data: any) => request<any>(`/cylinder-bookings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  assignDriverBooking: (id: string, driverId: string, vehicleId: string) =>
    request<any>(`/cylinder-bookings/${id}/assign?driverId=${driverId}&vehicleId=${vehicleId}`, { method: 'PATCH' }),
  verifyDeliveryOtp: (id: string, otp: string, remarks?: string) =>
    request<any>(`/cylinder-bookings/${id}/verify-otp?otp=${otp}${remarks ? `&remarks=${encodeURIComponent(remarks)}` : ''}`, { method: 'POST' }),
  verifyBooking: (id: string) => request<any>(`/cylinder-bookings/${id}/verify`, { method: 'PATCH' }),
  updateBookingStage: (id: string, stage: string) =>
    request<any>(`/cylinder-bookings/${id}/stage?stage=${encodeURIComponent(stage)}`, { method: 'PATCH' }),
  updateBookingStatus: (id: string, status: string) =>
    request<any>(`/cylinder-bookings/${id}/status?status=${status}`, { method: 'PATCH' }),

  // ─── LPG Management ──────────────────────────────────────────────────────
  getLpgDashboard: () => request<any>('/admin/lpg/dashboard'),
  getLpgBookings: (params?: { status?: string; area?: string; cylinderType?: string; partnerId?: string; search?: string }) => {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    return request<any[]>(`/admin/lpg/bookings${query ? `?${query}` : ''}`);
  },
  getLpgBookingById: (id: string) => request<any>(`/admin/lpg/bookings/${id}`),
  assignLpgDeliveryPartner: (id: string, driverId: string, vehicleId?: string, driverName?: string) =>
    request<any>(`/admin/lpg/bookings/${id}/assign`, { method: 'PUT', body: JSON.stringify({ driverId, driverName, vehicleId }) }),
  updateLpgBookingStatus: (id: string, status: string, stage?: string) =>
    request<any>(`/admin/lpg/bookings/${id}/status`, { method: 'PUT', body: JSON.stringify({ status, stage }) }),
  cancelLpgBooking: (id: string) => request<any>(`/admin/lpg/bookings/${id}/cancel`, { method: 'PUT' }),
  getAvailablePartners: () => request<any[]>('/admin/lpg/partners/available'),
  getCylinderInventory: () => request<any[]>('/admin/lpg/inventory'),
  addCylinderInventory: (data: any) => request<any>('/admin/lpg/inventory', { method: 'POST', body: JSON.stringify(data) }),
  updateCylinderInventory: (id: string, data: any) => request<any>(`/admin/lpg/inventory/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getLpgInvoice: (id: string) => request<any>(`/admin/lpg/bookings/${id}/invoice`),
  getLpgApplications: () => request<any[]>('/admin/lpg/applications'),
  approveLpgApplication: (id: string) => request<any>(`/admin/lpg/applications/${id}/approve`, { method: 'PUT' }),
  rejectLpgApplication: (id: string) => request<any>(`/admin/lpg/applications/${id}/reject`, { method: 'PUT' }),

  // ─── Plastic Pickups ─────────────────────────────────────────────────────
  getPickups: (customerId?: string) => request<any[]>(`/pickups${customerId ? `?customerId=${customerId}` : ''}`),
  getPickupById: (id: string) => request<any>(`/pickups/${id}`),
  createPickup: (data: any) => request<any>('/pickups', { method: 'POST', body: JSON.stringify(data) }),
  updatePickup: (id: string, data: any) => request<any>(`/pickups/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  assignDriverPickup: (id: string, driverId: string, vehicleId: string) =>
    request<any>(`/pickups/${id}/assign?driverId=${driverId}&vehicleId=${vehicleId}`, { method: 'PATCH' }),
  completePickup: (id: string, actualWeight: number, pricePerKg?: number) =>
    request<any>(`/pickups/${id}/complete?actualWeight=${actualWeight}${pricePerKg ? `&pricePerKg=${pricePerKg}` : ''}`, { method: 'PATCH' }),

  // ─── Drivers ─────────────────────────────────────────────────────────────
  getDrivers: () => request<any[]>('/drivers'),
  getDriverById: (id: string) => request<any>(`/drivers/${id}`),
  createDriver: (data: any) => request<any>('/drivers', { method: 'POST', body: JSON.stringify(data) }),
  updateDriver: (id: string, data: any) => request<any>(`/drivers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDriver: (id: string) => request<any>(`/drivers/${id}`, { method: 'DELETE' }),
  updateDriverStatus: (id: string, status: string) =>
    request<any>(`/drivers/${id}/status?status=${status}`, { method: 'PATCH' }),

  // ─── Vehicles ────────────────────────────────────────────────────────────
  getVehicles: () => request<any[]>('/vehicles'),
  getVehicleById: (id: string) => request<any>(`/vehicles/${id}`),
  createVehicle: (data: any) => request<any>('/vehicles', { method: 'POST', body: JSON.stringify(data) }),
  updateVehicle: (id: string, data: any) => request<any>(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteVehicle: (id: string) => request<any>(`/vehicles/${id}`, { method: 'DELETE' }),
  updateVehicleStatus: (id: string, status: string) =>
    request<any>(`/vehicles/${id}/status?status=${status}`, { method: 'PATCH' }),

  // ─── Support Tickets ─────────────────────────────────────────────────────
  getSupportTickets: () => request<any[]>('/support-tickets'),
  getSupportTicketById: (id: string) => request<any>(`/support-tickets/${id}`),
  createSupportTicket: (data: any) => request<any>('/support-tickets', { method: 'POST', body: JSON.stringify(data) }),
  updateSupportTicket: (id: string, data: any) => request<any>(`/support-tickets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  resolveSupportTicket: (id: string, resolutionNotes: string, assignedTo?: string) =>
    request<any>(`/support-tickets/${id}/resolve?resolutionNotes=${encodeURIComponent(resolutionNotes)}${assignedTo ? `&assignedTo=${encodeURIComponent(assignedTo)}` : ''}`, { method: 'PATCH' }),

  // ─── Service Engineers ────────────────────────────────────────────────────
  getServiceEngineers: () => request<any[]>('/service-engineers'),
  createServiceEngineer: (data: any) => request<any>('/service-engineers', { method: 'POST', body: JSON.stringify(data) }),
  updateServiceEngineer: (id: string, data: any) => request<any>(`/service-engineers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteServiceEngineer: (id: string) => request<any>(`/service-engineers/${id}`, { method: 'DELETE' }),

  // ─── Transactions ─────────────────────────────────────────────────────────
  getTransactions: () => request<any[]>('/transactions'),
  getTransactionById: (id: string) => request<any>(`/transactions/${id}`),
  createTransaction: (data: any) => request<any>('/transactions', { method: 'POST', body: JSON.stringify(data) }),

  // ─── Invoices (Payments) ─────────────────────────────────────────────────
  getInvoices: () => request<any[]>('/invoices'),
  getInvoiceById: (id: string) => request<any>(`/invoices/${id}`),
  createInvoice: (data: any) => request<any>('/invoices', { method: 'POST', body: JSON.stringify(data) }),
  updateInvoice: (id: string, data: any) => request<any>(`/invoices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteInvoice: (id: string) => request<any>(`/invoices/${id}`, { method: 'DELETE' }),

  // ─── Refunds (Payments) ──────────────────────────────────────────────────
  getRefunds: () => request<any[]>('/refunds'),
  getRefundById: (id: string) => request<any>(`/refunds/${id}`),
  createRefund: (data: any) => request<any>('/refunds', { method: 'POST', body: JSON.stringify(data) }),
  updateRefund: (id: string, data: any) => request<any>(`/refunds/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  approveRefund: (id: string) => request<any>(`/refunds/${id}/approve`, { method: 'PATCH' }),
  rejectRefund: (id: string, reason: string) =>
    request<any>(`/refunds/${id}/reject?reason=${encodeURIComponent(reason)}`, { method: 'PATCH' }),

  // ─── Credit Profiles (Payments) ──────────────────────────────────────────
  getCreditProfiles: () => request<any[]>('/credit-profiles'),
  getCreditProfileById: (id: string) => request<any>(`/credit-profiles/${id}`),
  createCreditProfile: (data: any) => request<any>('/credit-profiles', { method: 'POST', body: JSON.stringify(data) }),
  updateCreditProfile: (id: string, data: any) => request<any>(`/credit-profiles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // ─── Subscriptions (Payments) ─────────────────────────────────────────────
  getSubscriptions: () => request<any[]>('/subscriptions'),
  getSubscriptionById: (id: string) => request<any>(`/subscriptions/${id}`),
  createSubscription: (data: any) => request<any>('/subscriptions', { method: 'POST', body: JSON.stringify(data) }),
  updateSubscription: (id: string, data: any) => request<any>(`/subscriptions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  cancelSubscription: (id: string) => request<any>(`/subscriptions/${id}/cancel`, { method: 'PATCH' }),

  // ─── Security Deposits (Payments) ─────────────────────────────────────────
  getSecurityDeposits: () => request<any[]>('/security-deposits'),
  createSecurityDeposit: (data: any) => request<any>('/security-deposits', { method: 'POST', body: JSON.stringify(data) }),
  updateSecurityDeposit: (id: string, data: any) => request<any>(`/security-deposits/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // ─── Reviews ─────────────────────────────────────────────────────────────
  getReviews: () => request<any[]>('/reviews'),
  getReviewById: (id: string) => request<any>(`/reviews/${id}`),
  updateReview: (id: string, data: any) => request<any>(`/reviews/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteReview: (id: string) => request<any>(`/reviews/${id}`, { method: 'DELETE' }),
  replyToReview: (id: string, reply: string) =>
    request<any>(`/reviews/${id}/reply`, { method: 'POST', body: JSON.stringify({ reply }) }),

  // ─── Service Areas ────────────────────────────────────────────────────────
  getServiceAreas: () => request<any[]>('/service-areas'),
  getServiceAreaById: (id: string) => request<any>(`/service-areas/${id}`),
  createServiceArea: (data: any) => request<any>('/service-areas', { method: 'POST', body: JSON.stringify(data) }),
  updateServiceArea: (id: string, data: any) => request<any>(`/service-areas/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteServiceArea: (id: string) => request<any>(`/service-areas/${id}`, { method: 'DELETE' }),

  // ─── Notifications ────────────────────────────────────────────────────────
  getNotifications: () => request<any[]>('/notifications'),
  markNotificationRead: (id: string) => request<any>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request<any>('/notifications/read-all', { method: 'PATCH' }),
  deleteNotification: (id: string) => request<any>(`/notifications/${id}`, { method: 'DELETE' }),

  // ─── Audit Logs ───────────────────────────────────────────────────────────
  getAuditLogs: () => request<any[]>('/audit-logs'),
  createAuditLog: (data: any) => request<any>('/audit-logs', { method: 'POST', body: JSON.stringify(data) }),

  // ─── CMS ─────────────────────────────────────────────────────────────────
  getFaqs: () => request<any[]>('/cms/faqs'),
  createFaq: (data: any) => request<any>('/cms/faqs', { method: 'POST', body: JSON.stringify(data) }),
  updateFaq: (id: string, data: any) => request<any>(`/cms/faqs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteFaq: (id: string) => request<any>(`/cms/faqs/${id}`, { method: 'DELETE' }),

  getBlogs: () => request<any[]>('/cms/blogs'),
  createBlog: (data: any) => request<any>('/cms/blogs', { method: 'POST', body: JSON.stringify(data) }),
  updateBlog: (id: string, data: any) => request<any>(`/cms/blogs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBlog: (id: string) => request<any>(`/cms/blogs/${id}`, { method: 'DELETE' }),

  getPromotions: () => request<any[]>('/cms/promotions'),
  createPromotion: (data: any) => request<any>('/cms/promotions', { method: 'POST', body: JSON.stringify(data) }),
  updatePromotion: (id: string, data: any) => request<any>(`/cms/promotions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePromotion: (id: string) => request<any>(`/cms/promotions/${id}`, { method: 'DELETE' }),

  getCmsServices: () => request<any[]>('/cms/services'),
  createCmsService: (data: any) => request<any>('/cms/services', { method: 'POST', body: JSON.stringify(data) }),
  updateCmsService: (id: string, data: any) => request<any>(`/cms/services/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCmsService: (id: string) => request<any>(`/cms/services/${id}`, { method: 'DELETE' }),

  getCmsHomepage: () => request<any>('/cms/homepage'),
  updateCmsHomepage: (data: any) => request<any>('/cms/homepage', { method: 'PUT', body: JSON.stringify(data) }),

  getCmsAbout: () => request<any>('/cms/about'),
  updateCmsAbout: (data: any) => request<any>('/cms/about', { method: 'PUT', body: JSON.stringify(data) }),

  getOnboardingSlides: () => request<any[]>('/cms/onboarding'),
  saveOnboardingSlides: (slides: any[]) => request<any[]>('/cms/onboarding', { method: 'POST', body: JSON.stringify(slides) }),

  getAppBranding: () => request<any>('/cms/app-branding'),
  saveAppBranding: (branding: any) => request<any>('/cms/app-branding', { method: 'POST', body: JSON.stringify(branding) }),

  // ─── Settings ─────────────────────────────────────────────────────────────
  getSettings: () => request<any>('/settings'),
  updateSettings: (data: any) => request<any>('/settings', { method: 'PUT', body: JSON.stringify(data) }),

  // ─── Users (Admin Staff) ──────────────────────────────────────────────────
  getUsers: () => request<any[]>('/users'),
  getUserById: (id: string) => request<any>(`/users/${id}`),
  createUser: (data: any) => request<any>('/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id: string, data: any) => request<any>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id: string) => request<any>(`/users/${id}`, { method: 'DELETE' }),
  resetUserPassword: (id: string, newPassword: string) =>
    request<any>(`/users/${id}/reset-password`, { method: 'PATCH', body: JSON.stringify({ newPassword }) }),
  updateUserStatus: (id: string, status: string) =>
    request<any>(`/users/${id}/status?status=${status}`, { method: 'PATCH' }),

  // ─── Roles & Permissions ──────────────────────────────────────────────────
  getSystemRoles: () => request<any[]>('/roles'),
  getRoleById: (id: string) => request<any>(`/roles/${id}`),
  createRole: (data: any) => request<any>('/roles', { method: 'POST', body: JSON.stringify(data) }),
  updateRole: (id: string, data: any) => request<any>(`/roles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateSystemRole: (id: string, data: any) => request<any>(`/roles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRole: (id: string) => request<any>(`/roles/${id}`, { method: 'DELETE' }),

  getDepartments: () => request<any[]>('/departments'),
  createDepartment: (data: any) => request<any>('/departments', { method: 'POST', body: JSON.stringify(data) }),
  updateDepartment: (id: string, data: any) => request<any>(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDepartment: (id: string) => request<any>(`/departments/${id}`, { method: 'DELETE' }),

  // ─── Logistics ────────────────────────────────────────────────────────────
  getDeliveryOrders: () => request<any[]>('/delivery-orders'),
  createDeliveryOrder: (data: any) => request<any>('/delivery-orders', { method: 'POST', body: JSON.stringify(data) }),
  updateDeliveryOrder: (id: string, data: any) => request<any>(`/delivery-orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  getFuelLogs: () => request<any[]>('/fuel-logs'),
  createFuelLog: (data: any) => request<any>('/fuel-logs', { method: 'POST', body: JSON.stringify(data) }),
  updateFuelLog: (id: string, data: any) => request<any>(`/fuel-logs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  getMaintenanceLogs: () => request<any[]>('/maintenance-logs'),
  createMaintenanceLog: (data: any) => request<any>('/maintenance-logs', { method: 'POST', body: JSON.stringify(data) }),
  updateMaintenanceLog: (id: string, data: any) => request<any>(`/maintenance-logs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  getReturnCylinders: () => request<any[]>('/return-cylinders'),
  createReturnCylinder: (data: any) => request<any>('/return-cylinders', { method: 'POST', body: JSON.stringify(data) }),
  updateReturnCylinder: (id: string, data: any) => request<any>(`/return-cylinders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  getRoutes: () => request<any[]>('/routes'),
  createRoute: (data: any) => request<any>('/routes', { method: 'POST', body: JSON.stringify(data) }),
  updateRoute: (id: string, data: any) => request<any>(`/routes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  getTrips: () => request<any[]>('/trips'),
  createTrip: (data: any) => request<any>('/trips', { method: 'POST', body: JSON.stringify(data) }),
  updateTrip: (id: string, data: any) => request<any>(`/trips/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // ─── Partner Applications ──────────────────────────────────────────────────
  getPartnerApplications: () => request<any[]>('/partner-applications'),
  createPartnerApplication: (data: any) => request<any>('/partner-applications', { method: 'POST', body: JSON.stringify(data) }),
  updatePartnerApplication: (id: string, data: any) =>
    request<any>(`/partner-applications/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updatePartnerApplicationStatus: (id: string, status: string) =>
    request<any>(`/partner-applications/${id}/status?status=${encodeURIComponent(status)}`, { method: 'PATCH' }),

  // ─── Financials & Transactions ──────────────────────────────────────────────
  getFinancialSummary: () => request<any>('/financials/summary'),
};
