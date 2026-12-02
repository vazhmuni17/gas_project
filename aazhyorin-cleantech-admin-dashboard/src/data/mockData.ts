import { 
  User,
  Customer, 
  ConnectionApplication, 
  CylinderBooking, 
  PickupRequest, 
  Driver, 
  Vehicle, 
  Transaction, 
  AuditLog, 
  CMSContent, 
  AppSettings,
  UserRole,
  ServiceEngineer,
  SupportTicket,
  Review,
  ServiceArea,
  DeliveryOrder,
  FuelLog,
  MaintenanceLog,
  ReturnCylinder,
  LogisticsRoute,
  LogisticsTrip
} from '../types';

// ==========================================
// 1. SEED DATA (CLEARED TO EMPTY ARRAYS)
// ==========================================

const seedCustomers: Customer[] = [];
const seedApplications: ConnectionApplication[] = [];
const seedBookings: CylinderBooking[] = [];
const seedPickups: PickupRequest[] = [];
const seedDrivers: Driver[] = [
  {
    id: "DRV-101",
    name: "Arun Kumar",
    email: "arun.driver@aazhyorin.com",
    phone: "9876500001",
    licenseNumber: "TN38-2018-00912",
    status: "Online",
    attendanceStatus: "Present",
    rating: 4.9,
    completedPickups: 38,
    activeVehicleId: "VEH-1001",
    currentLocation: { lat: 13.0827, lng: 80.2707 },
    documents: [
      { name: "Driving License", type: "Driving License", expiryDate: "2029-05-15", verified: true },
      { name: "Police Clearance", type: "Police Clearance", expiryDate: "2027-01-10", verified: true }
    ]
  },
  {
    id: "DRV-102",
    name: "Karthik Raja",
    email: "karthik.driver@aazhyorin.com",
    phone: "9876500002",
    licenseNumber: "TN01-2019-00451",
    status: "Online",
    attendanceStatus: "Present",
    rating: 4.8,
    completedPickups: 27,
    activeVehicleId: "VEH-1002",
    currentLocation: { lat: 13.0500, lng: 80.2100 },
    documents: [
      { name: "Driving License", type: "Driving License", expiryDate: "2028-11-20", verified: true }
    ]
  },
  {
    id: "DRV-103",
    name: "Suresh Mani",
    email: "suresh.driver@aazhyorin.com",
    phone: "9876500003",
    licenseNumber: "TN37-2020-00873",
    status: "Online",
    attendanceStatus: "Present",
    rating: 4.7,
    completedPickups: 19,
    activeVehicleId: "VEH-1003",
    currentLocation: { lat: 13.0100, lng: 80.2200 },
    documents: [
      { name: "Driving License", type: "Driving License", expiryDate: "2030-03-12", verified: true }
    ]
  }
];

const seedVehicles: Vehicle[] = [
  {
    id: "VEH-1001",
    plateNumber: "TN-38-BZ-4921",
    model: "Tata Ace Electric",
    type: "Electric Pickup",
    status: "Active",
    fuelLevel: 88,
    maintenanceDue: "2026-12-15",
    insuranceExpiry: "2027-04-10",
    gpsCoordinates: { lat: 13.0827, lng: 80.2707 },
    currentDriverId: "DRV-101"
  },
  {
    id: "VEH-1002",
    plateNumber: "TN-01-EV-2048",
    model: "Mahindra Treo Zor EV",
    type: "Electric Pickup",
    status: "Active",
    fuelLevel: 94,
    maintenanceDue: "2026-11-20",
    insuranceExpiry: "2027-02-18",
    gpsCoordinates: { lat: 13.0500, lng: 80.2100 },
    currentDriverId: "DRV-102"
  },
  {
    id: "VEH-1003",
    plateNumber: "TN-37-CY-1102",
    model: "Ashok Leyland Bada Dost",
    type: "Cylinder Carrier",
    status: "Active",
    fuelLevel: 76,
    maintenanceDue: "2026-12-01",
    insuranceExpiry: "2027-06-25",
    gpsCoordinates: { lat: 13.0100, lng: 80.2200 },
    currentDriverId: "DRV-103"
  },
  {
    id: "VEH-1004",
    plateNumber: "TN-66-PW-9812",
    model: "Eicher Pro 2049",
    type: "Waste Compactor",
    status: "Active",
    fuelLevel: 65,
    maintenanceDue: "2027-01-10",
    insuranceExpiry: "2027-05-14",
    gpsCoordinates: { lat: 13.0700, lng: 80.2400 },
    currentDriverId: "DRV-101"
  },
  {
    id: "VEH-1005",
    plateNumber: "TN-09-EV-3319",
    model: "Piaggio Ape E-Xtra",
    type: "Electric Pickup",
    status: "Active",
    fuelLevel: 90,
    maintenanceDue: "2027-02-05",
    insuranceExpiry: "2027-08-30",
    gpsCoordinates: { lat: 13.0300, lng: 80.2500 },
    currentDriverId: "DRV-102"
  }
];
const seedTransactions: Transaction[] = [];
const seedAuditLogs: AuditLog[] = [];

const seedCMS: CMSContent = {
  homepage: {
    heroTitle: "Revolutionizing Cleantech & Recycling in Emerging Markets",
    heroSubtitle: "Aazhyorin Cleantech matches real-time operational efficiency with smart gas cylinder logistics and carbon-negative waste reclamation systems.",
    bannerImage: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=1200",
    statistics: [
      { label: "Active Customers", count: "0" },
      { label: "Waste Diverted (Tons)", count: "0" },
      { label: "CO₂ Displaced (Tons)", count: "0" },
      { label: "Logistics On-time Rate", count: "100%" }
    ]
  },
  about: {
    title: "Who We Are",
    content: "Aazhyorin Cleantech provides clean gas cylinder logistics and plastic waste reclamation systems.",
    vision: "To eliminate landfill piling through systematic plastic reclamation systems.",
    mission: "Deploy durable cleantech hubs combining LPG-alternative cylinders and automated plastic pickups."
  },
  services: [],
  faqs: [],
  blogs: [],
  promotions: []
};

const seedSettings: AppSettings = {
  company: {
    name: "Aazhyorin Cleantech Ltd",
    email: "operations@aazhyorin.com",
    phone: "+91 98765 43210",
    address: "Coimbatore, Tamil Nadu, India",
    currency: "INR (₹)",
    taxRate: 18.0
  },
  smtp: {
    host: "mail.aazhyorin.com",
    port: 465,
    user: "no-reply@aazhyorin.com",
    secure: true
  },
  sms: {
    provider: "Twilio",
    apiKey: "MOCK_KEY",
    senderId: "AAZ_CLEAN"
  },
  firebase: {
    apiKey: "MOCK_KEY",
    authDomain: "auth.aazhyorin-app.com",
    projectId: "aazhyorin-prod",
    storageBucket: "aazhyorin-prod.appspot.com"
  },
  googleMaps: {
    apiKey: "MOCK_KEY"
  },
  paymentGateways: {
    stripeEnabled: true,
    stripePublicKey: "MOCK_KEY",
    stripeWebhookSecret: "MOCK_KEY",
    paypalEnabled: false,
    paypalClientId: "MOCK_KEY"
  }
};

// ==========================================
// 2. LOCALSTORAGE PERSISTENT DATABASE ENGINE
// ==========================================

const KEYS = {
  USERS: 'aaz_db_users',
  CUSTOMERS: 'aaz_db_customers',
  APPLICATIONS: 'aaz_db_applications',
  BOOKINGS: 'aaz_db_bookings',
  PICKUPS: 'aaz_db_pickups',
  DRIVERS: 'aaz_db_drivers',
  VEHICLES: 'aaz_db_vehicles',
  TRANSACTIONS: 'aaz_db_transactions',
  AUDIT_LOGS: 'aaz_db_audit_logs',
  CMS: 'aaz_db_cms',
  SETTINGS: 'aaz_db_settings',
  ACTIVE_USER: 'aaz_db_active_user',
  ROLES: 'aaz_db_roles',
  SUPPORT_TICKETS: 'aaz_db_support_tickets',
  SERVICE_ENGINEERS: 'aaz_db_service_engineers',
  REVIEWS: 'aaz_db_reviews',
  SERVICE_AREAS: 'aaz_db_service_areas',
  NOTIFICATIONS: 'aaz_db_notifications',
  DELIVERY_ORDERS: 'aaz_db_delivery_orders',
  FUEL_LOGS: 'aaz_db_fuel_logs',
  MAINTENANCE_LOGS: 'aaz_db_maintenance_logs',
  RETURN_CYLINDERS: 'aaz_db_return_cylinders',
  ROUTES: 'aaz_db_routes',
  TRIPS: 'aaz_db_trips',
  SYSTEM_ROLES: 'aaz_db_system_roles',
  DEPARTMENTS: 'aaz_db_departments',
};

const seedRoles = [
  {
    role: 'Super Admin' as UserRole,
    permissions: {
      canManageCustomers: true,
      canManageBookings: true,
      canManageLogistics: true,
      canManageFinance: true,
      canManageCMS: true,
      canManageSettings: true
    }
  },
  {
    role: 'Admin' as UserRole,
    permissions: {
      canManageCustomers: true,
      canManageBookings: true,
      canManageLogistics: true,
      canManageFinance: false, // View only finance in PDF
      canManageCMS: true,
      canManageSettings: false // No settings access in PDF
    }
  },
  {
    role: 'Staff' as UserRole,
    permissions: {
      canManageCustomers: true, // View/Edit
      canManageBookings: true, // View/Edit Assigned
      canManageLogistics: true, // Update Assigned
      canManageFinance: false, // No access
      canManageCMS: false, // No access
      canManageSettings: false // No access
    }
  }
];

const loadOrSet = <T>(key: string, seed: T): T => {
  const item = localStorage.getItem(key);
  if (item) {
    try {
      return JSON.parse(item) as T;
    } catch {
      // fallback
    }
  }
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
};

export const getCustomers = (): Customer[] => loadOrSet(KEYS.CUSTOMERS, seedCustomers);
export const saveCustomers = (data: Customer[]) => localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(data));

export const getApplications = (): ConnectionApplication[] => loadOrSet(KEYS.APPLICATIONS, seedApplications);
export const saveApplications = (data: ConnectionApplication[]) => localStorage.setItem(KEYS.APPLICATIONS, JSON.stringify(data));

export const getBookings = (): CylinderBooking[] => loadOrSet(KEYS.BOOKINGS, seedBookings);
export const saveBookings = (data: CylinderBooking[]) => localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(data));

export const getPickups = (): PickupRequest[] => loadOrSet(KEYS.PICKUPS, seedPickups);
export const savePickups = (data: PickupRequest[]) => localStorage.setItem(KEYS.PICKUPS, JSON.stringify(data));

export const getDrivers = (): Driver[] => loadOrSet(KEYS.DRIVERS, seedDrivers);
export const saveDrivers = (data: Driver[]) => localStorage.setItem(KEYS.DRIVERS, JSON.stringify(data));

export const getVehicles = (): Vehicle[] => loadOrSet(KEYS.VEHICLES, seedVehicles);
export const saveVehicles = (data: Vehicle[]) => localStorage.setItem(KEYS.VEHICLES, JSON.stringify(data));

export const getTransactions = (): Transaction[] => loadOrSet(KEYS.TRANSACTIONS, seedTransactions);
export const saveTransactions = (data: Transaction[]) => localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(data));

export const getAuditLogs = (): AuditLog[] => loadOrSet(KEYS.AUDIT_LOGS, seedAuditLogs);
export const saveAuditLogs = (data: AuditLog[]) => localStorage.setItem(KEYS.AUDIT_LOGS, JSON.stringify(data));

export const getCMSContent = (): CMSContent => {
  const content = loadOrSet(KEYS.CMS, seedCMS);
  if (!content.promotions) {
    content.promotions = [];
    localStorage.setItem(KEYS.CMS, JSON.stringify(content));
  }
  return content;
};
export const saveCMSContent = (data: CMSContent) => localStorage.setItem(KEYS.CMS, JSON.stringify(data));

export const getAppSettings = (): AppSettings => loadOrSet(KEYS.SETTINGS, seedSettings);
export const saveAppSettings = (data: AppSettings) => localStorage.setItem(KEYS.SETTINGS, JSON.stringify(data));

export const getRolesAndPermissions = () => loadOrSet(KEYS.ROLES, seedRoles);
export const saveRolesAndPermissions = (data: typeof seedRoles) => localStorage.setItem(KEYS.ROLES, JSON.stringify(data));

const seedUsers: User[] = [];

const seedSystemRoles: any[] = [];

const seedDepartments: any[] = [];

export const getUsers = (): User[] => loadOrSet(KEYS.USERS, seedUsers);
export const saveUsers = (_data: User[]) => { /* no-op: use adminApi */ };

export const getSystemRoles = () => loadOrSet(KEYS.SYSTEM_ROLES, seedSystemRoles);
export const saveSystemRoles = (_data: typeof seedSystemRoles) => { /* no-op: use adminApi */ };

export const getDepartments = () => loadOrSet(KEYS.DEPARTMENTS, seedDepartments);
export const saveDepartments = (_data: typeof seedDepartments) => { /* no-op: use adminApi */ };

// Seeding Customer Support
const seedServiceEngineers: ServiceEngineer[] = [];
const seedSupportTickets: SupportTicket[] = [];

export const getSupportTickets = (): SupportTicket[] => loadOrSet(KEYS.SUPPORT_TICKETS, seedSupportTickets);
export const saveSupportTickets = (_data: SupportTicket[]) => { /* no-op: use adminApi */ };

export const getServiceEngineers = (): ServiceEngineer[] => loadOrSet(KEYS.SERVICE_ENGINEERS, seedServiceEngineers);
export const saveServiceEngineers = (_data: ServiceEngineer[]) => { /* no-op: use adminApi */ };

export interface ActiveUser {
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

const defaultUser: ActiveUser = {
  name: "Tharun Ravi",
  email: "tharunravi1305@gmail.com",
  role: "Super Admin",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
};

export const getActiveUser = (): ActiveUser => loadOrSet(KEYS.ACTIVE_USER, defaultUser);
export const saveActiveUser = (_user: ActiveUser) => { /* no-op: use adminApi */ };

export const logAction = (_module: string, _action: string, _details: string) => {
  /* no-op: audit logging is handled server-side via adminApi */
};

// ==========================================
// 3. UTILITY CHART CALCULATORS (MOCK RECHARTS COUPLING)
// ==========================================

export const getRevenueAnalytics = () => {
  return [];
};

export const getWasteCollectionStats = () => {
  return [];
};

export const getMonthlyGrowth = () => {
  return [];
};

const seedReviews: Review[] = [];

export const getReviews = (): Review[] => loadOrSet(KEYS.REVIEWS, seedReviews);
export const saveReviews = (_data: Review[]) => { /* no-op: use adminApi */ };

// ==========================================
// 4. SERVICE AREAS & PERSISTENT NOTIFICATIONS SEED DATA
// ==========================================

const seedServiceAreas: ServiceArea[] = [];
const seedNotifications: any[] = [];

export const getServiceAreas = (): ServiceArea[] => loadOrSet(KEYS.SERVICE_AREAS, seedServiceAreas);
export const saveServiceAreas = (data: ServiceArea[]) => localStorage.setItem(KEYS.SERVICE_AREAS, JSON.stringify(data));

export const getNotifications = () => loadOrSet(KEYS.NOTIFICATIONS, seedNotifications);
export const saveNotifications = (data: any[]) => localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(data));

// ==========================================
// 5. DELIVERY & LOGISTICS SEED DATA
// ==========================================

const seedDeliveryOrders: DeliveryOrder[] = [];
const seedFuelLogs: FuelLog[] = [];
const seedMaintenanceLogs: MaintenanceLog[] = [];
const seedReturnCylinders: ReturnCylinder[] = [];
const seedRoutes: LogisticsRoute[] = [
  {
    id: "RT-101",
    name: "North Chennai Cylinder Refill Loop",
    stops: [
      { address: "Anna Nagar Depot", lat: 13.0827, lng: 80.2707 },
      { address: "Kilpauk Garden", lat: 13.0780, lng: 80.2400 },
      { address: "Shenoy Nagar Station", lat: 13.0720, lng: 80.2250 },
      { address: "Aminjikarai Market", lat: 13.0690, lng: 80.2180 }
    ],
    distanceKm: 18.5,
    etaMinutes: 45,
    optimized: true
  },
  {
    id: "RT-102",
    name: "South Chennai Express Distribution",
    stops: [
      { address: "Adyar Hub", lat: 13.0012, lng: 80.2565 },
      { address: "Besant Nagar Beach Rd", lat: 12.9980, lng: 80.2680 },
      { address: "Thiruvanmiyur RTO", lat: 12.9850, lng: 80.2600 },
      { address: "Velachery Main Rd", lat: 12.9780, lng: 80.2200 }
    ],
    distanceKm: 24.0,
    etaMinutes: 55,
    optimized: true
  },
  {
    id: "RT-103",
    name: "Central Hub Commercial Route",
    stops: [
      { address: "T. Nagar Depot", lat: 13.0418, lng: 80.2341 },
      { address: "Nungambakkam High Rd", lat: 13.0580, lng: 80.2420 },
      { address: "Kodambakkam Station", lat: 13.0520, lng: 80.2280 }
    ],
    distanceKm: 14.2,
    etaMinutes: 35,
    optimized: true
  },
  {
    id: "RT-104",
    name: "Coimbatore Industrial Plastic Collection",
    stops: [
      { address: "RS Puram Hub", lat: 11.0080, lng: 76.9520 },
      { address: "Gandhipuram Market", lat: 11.0180, lng: 76.9680 },
      { address: "Peelamedu Tech Park", lat: 11.0280, lng: 77.0150 }
    ],
    distanceKm: 22.8,
    etaMinutes: 50,
    optimized: true
  }
];
const seedTrips: LogisticsTrip[] = [];

export const getDeliveryOrders = (): DeliveryOrder[] => loadOrSet(KEYS.DELIVERY_ORDERS, seedDeliveryOrders);
export const saveDeliveryOrders = (data: DeliveryOrder[]) => localStorage.setItem(KEYS.DELIVERY_ORDERS, JSON.stringify(data));

export const getFuelLogs = (): FuelLog[] => loadOrSet(KEYS.FUEL_LOGS, seedFuelLogs);
export const saveFuelLogs = (data: FuelLog[]) => localStorage.setItem(KEYS.FUEL_LOGS, JSON.stringify(data));

export const getMaintenanceLogs = (): MaintenanceLog[] => loadOrSet(KEYS.MAINTENANCE_LOGS, seedMaintenanceLogs);
export const saveMaintenanceLogs = (data: MaintenanceLog[]) => localStorage.setItem(KEYS.MAINTENANCE_LOGS, JSON.stringify(data));

export const getReturnCylinders = (): ReturnCylinder[] => loadOrSet(KEYS.RETURN_CYLINDERS, seedReturnCylinders);
export const saveReturnCylinders = (data: ReturnCylinder[]) => localStorage.setItem(KEYS.RETURN_CYLINDERS, JSON.stringify(data));

export const getRoutes = (): LogisticsRoute[] => loadOrSet(KEYS.ROUTES, seedRoutes);
export const saveRoutes = (data: LogisticsRoute[]) => localStorage.setItem(KEYS.ROUTES, JSON.stringify(data));

export const getTrips = (): LogisticsTrip[] => loadOrSet(KEYS.TRIPS, seedTrips);
export const saveTrips = (data: LogisticsTrip[]) => localStorage.setItem(KEYS.TRIPS, JSON.stringify(data));

// ==========================================
// PAYMENT SHIMS — NO-OP WRAPPERS
// These prevent local localStorage writes for payment data;
// real persistence is handled server-side via adminApi.
// ==========================================
export const saveInvoices = (_data: any[]) => { /* no-op: use adminApi */ };
export const saveRefunds = (_data: any[]) => { /* no-op: use adminApi */ };
export const saveCreditProfiles = (_data: any[]) => { /* no-op: use adminApi */ };
export const saveNotificationLogs = (_data: any[]) => { /* no-op: use adminApi */ };
export const saveSecurityDeposits = (_data: any[]) => { /* no-op: use adminApi */ };
