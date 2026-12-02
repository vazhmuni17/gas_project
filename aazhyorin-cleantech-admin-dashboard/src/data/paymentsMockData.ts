import { 
  Invoice, 
  RefundRequest, 
  CreditProfile, 
  RecurringSubscription, 
  FinanceRolePermission, 
  NotificationLog,
  SecurityDeposit
} from '../types/payments';

// Unique localStorage Keys
const KEYS = {
  INVOICES: 'aaz_finance_invoices',
  REFUNDS: 'aaz_finance_refunds',
  CREDIT: 'aaz_finance_credit',
  SUBSCRIPTIONS: 'aaz_finance_subscriptions',
  PERMISSIONS: 'aaz_finance_permissions',
  NOTIFICATIONS: 'aaz_finance_notifications',
  DEPOSITS: 'aaz_finance_deposits'
};

// Seed Invoices
const seedInvoices: Invoice[] = [];

// Seed Refunds
const seedRefunds: RefundRequest[] = [];

// Seed Credit Profiles
const seedCreditProfiles: CreditProfile[] = [];

// Seed Subscriptions
const seedSubscriptions: RecurringSubscription[] = [];

const defaultRolePermissions: FinanceRolePermission[] = [
  {
    role: "Super Admin",
    canView: true,
    canCreate: true,
    canEdit: true,
    canDelete: true,
    canApprove: true,
    canExport: true,
    canPrint: true
  },
  {
    role: "Finance Admin",
    canView: true,
    canCreate: true,
    canEdit: true,
    canDelete: false,
    canApprove: true,
    canExport: true,
    canPrint: true
  },
  {
    role: "Accountant",
    canView: true,
    canCreate: true,
    canEdit: false,
    canDelete: false,
    canApprove: false,
    canExport: true,
    canPrint: true
  },
  {
    role: "Branch Manager",
    canView: true,
    canCreate: false,
    canEdit: false,
    canDelete: false,
    canApprove: false,
    canExport: true,
    canPrint: false
  }
];

// Seed Notification Logs
const seedNotificationLogs: NotificationLog[] = [];

// Generic LocalStorage Loader/Saver Helpers
const loadFromStorage = <T>(key: string, seed: T): T => {
  const data = localStorage.getItem(key);
  if (data) {
    try {
      return JSON.parse(data) as T;
    } catch {
      // Ignored
    }
  }
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
};

const saveToStorage = <T>(key: string, data: T) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Exports
export const getInvoices = (): Invoice[] => loadFromStorage(KEYS.INVOICES, seedInvoices);
export const saveInvoices = (data: Invoice[]) => saveToStorage(KEYS.INVOICES, data);

export const getRefunds = (): RefundRequest[] => loadFromStorage(KEYS.REFUNDS, seedRefunds);
export const saveRefunds = (data: RefundRequest[]) => saveToStorage(KEYS.REFUNDS, data);

export const getCreditProfiles = (): CreditProfile[] => loadFromStorage(KEYS.CREDIT, seedCreditProfiles);
export const saveCreditProfiles = (data: CreditProfile[]) => saveToStorage(KEYS.CREDIT, data);

export const getSubscriptions = (): RecurringSubscription[] => loadFromStorage(KEYS.SUBSCRIPTIONS, seedSubscriptions);
export const saveSubscriptions = (data: RecurringSubscription[]) => saveToStorage(KEYS.SUBSCRIPTIONS, data);

export const getRolePermissions = (): FinanceRolePermission[] => loadFromStorage(KEYS.PERMISSIONS, defaultRolePermissions);
export const saveRolePermissions = (data: FinanceRolePermission[]) => saveToStorage(KEYS.PERMISSIONS, data);

export const getNotificationLogs = (): NotificationLog[] => loadFromStorage(KEYS.NOTIFICATIONS, seedNotificationLogs);
export const saveNotificationLogs = (data: NotificationLog[]) => saveToStorage(KEYS.NOTIFICATIONS, data);

const seedSecurityDeposits: SecurityDeposit[] = [];

export const getSecurityDeposits = (): SecurityDeposit[] => loadFromStorage(KEYS.DEPOSITS, seedSecurityDeposits);
export const saveSecurityDeposits = (data: SecurityDeposit[]) => saveToStorage(KEYS.DEPOSITS, data);
