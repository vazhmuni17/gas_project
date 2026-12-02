export type UserRole =
  | 'Super Admin'
  | 'Admin'
  | 'Staff'
  | 'Manager'
  | 'Operations Manager'
  | 'Sales Executive'
  | 'Customer Support Executive'
  | 'Customer Support'
  | 'Delivery Executive'
  | 'Service Technician'
  | 'Plastic Collection Executive'
  | 'Inventory Manager'
  | 'Finance Executive'
  | 'Finance'
  | 'Website Content Manager'
  | 'Auditor'
  | 'Dispatcher'
  | 'Marketing'
  | 'Driver';

export interface Permission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
  export: boolean;
  manageUsers: boolean;
}

export interface LoginHistoryEntry {
  id: string;
  loginTime: string;
  logoutTime?: string;
  ipAddress: string;
  browser: string;
  device: string;
  location: string;
  status: 'Success' | 'Failed' | 'Locked';
}

export interface ModulePermissions {
  dashboard: { view: boolean };
  customers: { view: boolean; create: boolean; edit: boolean; delete: boolean; export: boolean };
  connections: { view: boolean; approve: boolean; reject: boolean };
  refills: { create: boolean; approve: boolean; assignDelivery: boolean; complete: boolean };
  support: { create: boolean; assign: boolean; resolve: boolean; close: boolean };
  payments: { createInvoice: boolean; recordPayment: boolean; processRefund: boolean };
  plasticCollection: { schedule: boolean; recordWeight: boolean; complete: boolean };
  cms: { managePages: boolean; publishContent: boolean };
  reports: { view: boolean; export: boolean };
  settings: { view: boolean; update: boolean };
  users: { create: boolean; edit: boolean; delete: boolean; assignRoles: boolean; resetPassword: boolean };
  auditLogs: { view: boolean };
}

export interface SystemRole {
  id: string;
  name: string;
  description: string;
  isSystem: boolean; // true = built-in, false = custom
  userCount: number;
  permissions: ModulePermissions;
  createdAt: string;
  createdBy: string;
}

export interface Department {
  id: string;
  name: string;
  head: string;
  memberCount: number;
  status: 'Active' | 'Inactive';
  description?: string;
}

export interface UserAuditEntry {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
  ipAddress: string;
}

export interface User {
  id: string;
  employeeId: string;
  name: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  mobile: string;
  alternateMobile?: string;
  role: UserRole;
  avatar?: string;
  status: 'Active' | 'Inactive' | 'Locked';
  password?: string;

  // Personal
  dob?: string;
  gender?: 'Male' | 'Female' | 'Other';

  // Address
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  district?: string;
  state?: string;
  pincode?: string;
  country?: string;

  // Employment
  department?: string;
  designation?: string;
  branch?: string;
  serviceArea?: string;
  reportingManager?: string;
  joiningDate?: string;
  employmentType?: 'Full-time' | 'Part-time' | 'Contract' | 'Intern';

  // Security
  isLocked?: boolean;
  twoFactorEnabled?: boolean;
  forcePasswordChange?: boolean;
  sessionTimeout?: number; // minutes
  passwordExpiry?: string;
  lastLogin?: string;
  loginCount?: number;
  failedLoginAttempts?: number;

  // History
  loginHistory?: LoginHistoryEntry[];
  auditLog?: UserAuditEntry[];

  // Notifications
  emailNotifications?: boolean;
  smsNotifications?: boolean;
  inAppNotifications?: boolean;

  createdAt?: string;
  createdBy?: string;
}

export interface Customer {
  id: string;
  customerType?: 'Domestic' | 'Commercial';
  name: string;
  email: string;
  phone: string;
  address: string;
  area: string;
  status: 'Active' | 'Suspended' | 'Pending' | 'Inactive' | 'Blocked';
  joinedDate: string;
  referralCode?: string;
  referredBy?: string;
  referralCount: number;
  walletBalance: number;
  
  // Basic Info Common
  alternatePhone?: string;
  
  // Common Address Components
  doorNo?: string;
  street?: string;
  landmark?: string;
  city?: string;
  district?: string;
  state?: string;
  pincode?: string;
  
  // Account
  assignedSalesExecutive?: string;
  notes?: string;
  
  // Domestic Customer fields
  aadhaarNumber?: string;
  dob?: string;
  occupation?: string;
  familyMembers?: number;
  preferredDeliveryTime?: string;
  cylinderType?: string;
  cylinderCapacity?: string;
  currentActiveCylinders?: number;
  depositAmount?: number;
  
  // Commercial Customer fields
  businessName?: string;
  businessType?: string;
  gstNumber?: string;
  panNumber?: string;
  tradeLicenseNumber?: string;
  contactPerson?: string;
  designation?: string;
  officeAddress?: string;
  deliveryAddress?: string;
  creditLimit?: number;
  paymentTerms?: string;
  monthlyCylinderRequirement?: number;
  billingCycle?: 'Monthly' | 'Bi-weekly' | 'Weekly';

  documents: {
    name: string;
    type: 'Aadhaar' | 'Address Proof' | 'GST Certificate' | 'Trade License' | 'PAN' | 'Business Registration' | 'ID Proof' | 'Business License';
    url: string;
    status: 'Verified' | 'Pending' | 'Rejected';
    uploadedAt?: string;
  }[];
  secondaryAddresses?: {
    id: string;
    address: string;
    area: string;
    isDefault: boolean;
  }[];
  subscription?: {
    planName: string;
    status: 'Active' | 'Inactive' | 'Expired';
    expiryDate: string;
    price: number;
  };
  activityLogs?: CustomerActivityLog[];
}

export interface CustomerActivityLog {
  user: string;
  date: string;
  time: string;
  action: string;
  details?: string;
}

export interface ConnectionApplication {
  id: string;
  applicantName: string;
  email: string;
  phone: string;
  address: string;
  area: string;
  appliedDate: string;
  customerType: 'Domestic' | 'Commercial';
  
  status: 'Submitted' | 'Under Review' | 'Documents Verification' | 'Payment Pending' | 'Payment Completed' | 'Approval Pending' | 'Approved' | 'Installation Scheduled' | 'Connection Completed' | 'Rejected';
  
  alternatePhone?: string;
  city?: string;
  district?: string;
  state?: string;
  pincode?: string;
  assignedSalesExecutive?: string;
  
  rejectionReason?: string;
  rejectedBy?: string;
  rejectedDate?: string;
  
  // Domestic fields
  aadhaarNumber?: string;
  dob?: string;
  occupation?: string;
  cylinderCapacity?: string;
  cylinderQuantity?: number;
  regulatorRequired?: boolean;
  stoveRequired?: boolean;
  preferredInstallationDate?: string;

  // Commercial fields
  businessName?: string;
  businessType?: string;
  gstNumber?: string;
  tradeLicenseNumber?: string;
  panNumber?: string;
  contactPerson?: string;
  designation?: string;
  monthlyConsumption?: number;
  deliveryFrequency?: string;
  creditRequirement?: number;

  documents: {
    name: string;
    type: 'Aadhaar Card' | 'Address Proof' | 'Passport Size Photo' | 'GST Certificate' | 'Trade License' | 'PAN Card' | 'Business Registration' | 'Authorized Signatory ID' | 'ID Proof' | 'Land Agreement';
    url: string;
    status: 'Verified' | 'Pending' | 'Rejected';
    remarks?: string;
    uploadedAt?: string;
  }[];

  payment?: {
    securityDeposit: number;
    connectionCharges: number;
    regulatorCharges: number;
    accessoriesCharges: number;
    totalAmount: number;
    amountPaid: number;
    paymentMethod: string;
    paymentReference: string;
    paymentStatus: 'Pending' | 'Completed';
    paidDate?: string;
  };

  installation?: {
    installationDate: string;
    installationTime: string;
    assignedTechnician: string;
    assignedVehicle: string;
    deliveryExecutive: string;
    status: 'Pending' | 'In Progress' | 'Completed';
  };

  timeline?: {
    user: string;
    date: string;
    time: string;
    action: string;
    remarks?: string;
  }[];

  wasteCategory?: string;
  assignedCylinderId?: string;
  source?: string;
}

export interface PartnerApplication {
  id: string;
  applicationNumber: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  city?: string;
  state?: string;
  partnershipType?: string;
  businessDetails?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | string;
  source?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CylinderBooking {
  id: string;
  customerId: string;
  customerName: string;
  cylinderSize: 'Small (10kg)' | 'Medium (20kg)' | 'Large (50kg)';
  quantity: number;
  bookingDate: string;
  deliveryDate?: string;
  amount: number;
  status: 'Received' | 'Assigned' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  assignedDriverId?: string;
  assignedVehicleId?: string;
  otp: string;
  otpVerified: boolean;
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  area?: string;
  city?: string;

  source?: string;
  bookingChannel?: 'Web' | 'App' | 'Phone' | 'Admin';
  customerType?: 'Domestic' | 'Commercial';
  mobileNumber?: string;
  cylinderType?: string;
  emptyCylindersExpected?: number;
  emptyCylindersCollected?: number;
  filledCylindersAllocated?: number;
  cylinderSerialNumbers?: string[];
  depositStatus?: 'Paid' | 'Unpaid' | 'Waived';
  deliveryExecutive?: string;
  deliveryVehicle?: string;
  route?: string;
  deliveryTimeSlot?: string;
  deliveryOTP?: string;
  
  refillPrice?: number;
  deliveryCharges?: number;
  taxes?: number;
  discount?: number;
  paymentMode?: string;
  paymentReference?: string;
  
  refillStage?: 'Booking Received' | 'Verification' | 'Stock Availability Check' | 'Approved' | 'Cylinder Allocated' | 'Delivery Assigned' | 'Out for Delivery' | 'Empty Cylinder Collected' | 'Filled Cylinder Delivered' | 'Payment Completed' | 'Refill Completed';
  
  signatureCaptured?: string;
  deliveryPhotoUploaded?: boolean;
  deliveryRemarks?: string;
  
  businessName?: string;
  monthlyAllocation?: number;
  bulkQuantity?: boolean;
  creditAccount?: boolean;
  deliverySchedule?: string;
  specialInstructions?: string;

  timeline?: {
    user: string;
    date: string;
    time: string;
    action: string;
    remarks?: string;
  }[];
}

export interface PickupRequest {
  id: string; // Collection ID
  customerId: string;
  customerName: string;
  address: string;
  area: string;
  wasteCategory: string; // e.g. PET (#1), HDPE (#2), LDPE (#4), PP (#5), Mixed Plastics
  estimatedWeight: number; // in kg
  actualWeight?: number;
  scheduledDate: string;
  scheduledSlot: string;
  status: 'Pending' | 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
  payoutStatus?: 'Pending' | 'Approved' | 'Rejected';
  assignedDriverId?: string;
  assignedVehicleId?: string;
  completedAt?: string;
  pricePerKg: number;
  totalCost?: number;

  customerType?: 'Domestic' | 'Commercial';
  mobileNumber?: string;
  alternateMobile?: string;
  email?: string;
  
  doorNo?: string;
  street?: string;
  landmark?: string;
  city?: string;
  district?: string;
  state?: string;
  pincode?: string;

  plasticCategory?: 
    | 'PET Bottles' 
    | 'HDPE' 
    | 'LDPE' 
    | 'PVC' 
    | 'PP' 
    | 'PS' 
    | 'Mixed Plastic' 
    | 'Plastic Containers' 
    | 'Plastic Packaging' 
    | 'Industrial Plastic Waste' 
    | 'Agricultural Plastic' 
    | 'Others';

  numberOfBags?: number;
  collectionMethod?: string;
  plasticCondition?: 'Clean & Dry' | 'Slightly Contaminated' | 'Dirty / Wet';
  segregated?: boolean;
  
  assignedExecutive?: string;
  collectionPriority?: 'Low' | 'Medium' | 'High' | 'Emergency';
  
  startTime?: string;
  arrivalTime?: string;
  signatureCaptured?: string;
  gpsCoordinates?: { lat: number; lng: number };
  
  // Payment Management
  plasticValue?: number;
  serviceCharge?: number;
  bonusIncentive?: number;
  paymentMethod?: 'Cash' | 'UPI' | 'Bank Transfer' | 'Wallet';
  paymentStatus?: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  transactionReference?: string;
  
  // Recycling Management
  batchNumber?: string;
  recyclingCenter?: string;
  dispatchDate?: string;
  recyclingStage?: 'Awaiting Sorting' | 'Sorted' | 'Sent for Recycling' | 'Recycled' | 'Disposed';
  recycledQuantity?: number;
  disposalMethod?: string;
  
  // Reward program
  rewardPointsEarned?: number;
  loyaltyLevel?: string;
  greenCertificateNumber?: string;

  attachments?: {
    name: string;
    type: 'Image' | 'Video' | 'Audio' | 'Document';
    url: string;
    uploadedAt: string;
  }[];

  timeline?: {
    user: string;
    date: string;
    time: string;
    action: string;
    remarks?: string;
  }[];

  communicationLog?: {
    date: string;
    time: string;
    user: string;
    type: 'Call' | 'Email' | 'SMS' | 'WhatsApp' | 'Internal Note';
    message: string;
  }[];
  source?: string;
}

export interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  status: 'Online' | 'Offline' | 'On Trip' | 'On Leave';
  attendanceStatus: 'Present' | 'Absent' | 'On Leave' | 'Not Checked In';
  rating: number;
  completedPickups: number;
  activeVehicleId?: string;
  currentLocation?: { lat: number; lng: number };
  documents: {
    name: string;
    type: 'Driving License' | 'Police Clearance';
    expiryDate: string;
    verified: boolean;
  }[];
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  model: string;
  type: 'Waste Compactor' | 'Dumper Truck' | 'Electric Pickup' | 'Cylinder Carrier';
  status: 'Active' | 'In Maintenance' | 'Idle' | 'Out of Service';
  fuelLevel: number; // Percentage
  maintenanceDue: string;
  insuranceExpiry: string;
  gpsCoordinates?: { lat: number; lng: number };
  currentDriverId?: string;
}

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  type: 'Booking Payment' | 'Pickup Payout' | 'Subscription' | 'Wallet Topup' | 'Refund';
  amount: number;
  method: 'Card' | 'Bank Transfer' | 'Mobile Money' | 'Wallet';
  status: 'Successful' | 'Pending' | 'Failed';
  timestamp: string;
  referenceId: string;
  invoiceId: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  module: string;
  details: string;
  ipAddress: string;
}

export interface CMSContent {
  homepage: {
    heroTitle: string;
    heroSubtitle: string;
    bannerImage: string;
    statistics: { label: string; count: string }[];
  };
  about: {
    title: string;
    content: string;
    vision: string;
    mission: string;
  };
  services: {
    id: string;
    title: string;
    description: string;
    icon: string;
    active: boolean;
  }[];
  faqs: {
    id: string;
    question: string;
    answer: string;
    category: string;
    searchKeywords: string[];
    sortOrder: number;
    isActive: boolean;
    relatedFaqIds?: string[];
  }[];
  blogs: {
    id: string;
    title: string;
    excerpt: string;
    content: string;
    author: string;
    publishedDate: string;
    image: string;
    status: 'Published' | 'Draft';
  }[];
  promotions: {
    id: string;
    type: 'Festival Offers' | 'Cashback Offers' | 'Referral Offers' | 'Coupon Campaigns' | 'Flash Sales' | 'Limited-Time Discounts';
    title: string;
    bannerUrl: string;
    mobileBannerUrl: string;
    thumbnailUrl: string;
    description: string;
    couponCode: string;
    discountType: 'Percentage' | 'Flat Rate' | 'Buy 1 Get 1';
    discountValue: number;
    minOrderValue: number;
    maxDiscount: number;
    priority: number;
    status: 'Active' | 'Inactive' | 'Archived' | 'Draft';
    termsAndConditions: string;
    startDate: string;
    endDate: string;
    autoPublish: boolean;
    autoExpire: boolean;
    eligibilityCriteria: {
      customerTiers: ('New Customers' | 'Existing Customers' | 'Premium Members' | 'Dealers' | 'Distributors' | 'Corporate Customers')[];
      products: string[];
      categories: string[];
      branches: string[];
      locations: string[];
    };
    analytics: {
      views: number;
      clicks: number;
      redemptions: number;
      revenue: number;
    };
    isActive: boolean;
  }[];
}

export interface AppSettings {
  company: {
    name: string;
    email: string;
    phone: string;
    address: string;
    currency: string;
    taxRate: number;
  };
  smtp: {
    host: string;
    port: number;
    user: string;
    secure: boolean;
  };
  sms: {
    provider: 'Twilio' | 'Plivo' | 'Infobip';
    apiKey: string;
    senderId: string;
  };
  firebase: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
  };
  googleMaps: {
    apiKey: string;
  };
  paymentGateways: {
    stripeEnabled: boolean;
    stripePublicKey: string;
    stripeWebhookSecret: string;
    paypalEnabled: boolean;
    paypalClientId: string;
  };
}

export interface ServiceEngineer {
  id: string;
  name: string;
  phone: string;
  email: string;
  specialty: string;
  status: 'Available' | 'On Field' | 'Inactive';
  rating: number;
}

export interface SupportTicket {
  id: string; // Ticket Number
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerType?: 'Domestic' | 'Commercial';
  alternateMobile?: string;
  email?: string;
  
  category: 
    | 'Cylinder Leakage' 
    | 'Gas Leakage' 
    | 'Cylinder Not Delivered' 
    | 'Late Delivery' 
    | 'Wrong Cylinder Delivered' 
    | 'Damaged Cylinder' 
    | 'Cylinder Replacement' 
    | 'Regulator Issue' 
    | 'Gas Stove Issue' 
    | 'Billing Issue' 
    | 'Payment Issue' 
    | 'Refund Request' 
    | 'New Connection Issue' 
    | 'Refill Booking Issue' 
    | 'Delivery Complaint' 
    | 'Commercial Supply Issue' 
    | 'Safety Inspection' 
    | 'Technical Support' 
    | 'General Inquiry' 
    | 'Feedback' 
    | 'Others';
  
  subcategory?: string;
  title: string; // Subject
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical' | 'Emergency';
  status: 
    | 'Open' 
    | 'Assigned' 
    | 'In Progress' 
    | 'Waiting for Customer' 
    | 'Waiting for Parts' 
    | 'Escalated' 
    | 'Resolved' 
    | 'Closed' 
    | 'Reopened';
    
  preferredContactMethod?: 'Email' | 'SMS' | 'Call' | 'WhatsApp';
  
  assignedExecutive?: string;
  assignedEngineerId?: string; // Technician ID
  assignedEngineerName?: string; // Technician Name
  assignedDate?: string;
  expectedResolutionDate?: string;
  
  slaDeadline: string;
  slaBreached: boolean;
  slaStatus?: 'Active' | 'Breached';
  
  escalationLevel: number; // 0: None, 1: Manager, 2: Director, 3: Executive VP
  escalationReason?: string;
  managerNotified?: boolean;
  
  // Service Visit Details
  serviceVisit?: {
    visitDate: string;
    visitTime: string;
    technicianName: string;
    inspectionNotes: string;
    workPerformed: string;
    partsReplaced: string;
    safetyChecksPassed: boolean;
    customerSignature: string;
  };
  
  // Resolution details
  resolutionDetails?: {
    summary: string;
    rootCause: string;
    correctiveAction: string;
    preventiveAction: string;
    resolvedBy: string;
    resolvedTimestamp: string;
    customerConfirmed: boolean;
  };
  
  createdTimestamp: string;
  updatedTimestamp: string;
  resolutionNotes?: string;
  resolvedTimestamp?: string;
  
  customerFeedback?: {
    rating: number; // Service Rating (1-5)
    technicianRating?: number; // 1-5
    comment?: string;
    wouldRecommend?: 'Yes' | 'No';
  };
  
  attachments?: {
    name: string;
    type: 'Image' | 'Video' | 'Audio' | 'Document';
    url: string;
    uploadedAt: string;
  }[];
  
  communicationLog?: {
    date: string;
    time: string;
    user: string;
    type: 'Call' | 'Email' | 'SMS' | 'WhatsApp' | 'Internal Note';
    message: string;
  }[];
  
  timeline?: {
    user: string;
    date: string;
    time: string;
    action: string;
    remarks?: string;
  }[];
  source?: string;
}

export interface Review {
  id: string;
  customerId: string;
  customerName: string;
  name?: string;
  customerEmail: string;
  customerPhone?: string;
  rating: number; // 1 to 5
  comment?: string;
  reviewText?: string;
  date: string; // "YYYY-MM-DD" or ISO
  status: 'Pending' | 'Approved' | 'Rejected' | 'Hidden';
  source?: string;
  flagged: boolean;
  flagReason?: string;
  isSpam: boolean;
  publicReply?: {
    message: string;
    repliedBy: string;
    repliedAt: string; // YYYY-MM-DD HH:mm
  };
  privateMessages?: {
    sender: string;
    message: string;
    sentAt: string; // YYYY-MM-DD HH:mm
  }[];
  issueResolved: boolean;
  resolvedAt?: string;
  escalatedToSupport: boolean;
  escalatedTicketId?: string;
  responseTimeMs?: number; // to calculate response times (in ms or minutes)
  deviceType?: 'Android' | 'Web' | 'iOS' | 'Unknown';
}

export interface ServiceArea {
  id: string;
  name: string;
  code: string;
  description: string;
  status: 'Active' | 'Inactive';
  
  // Location Details
  country: string;
  state: string;
  district: string;
  city: string;
  locality: string;
  pincode: string;
  
  // Branch Assignment
  assignedBranch: string;
  assignedWarehouse: string;
  
  // Service Configuration
  deliveryAvailable: boolean;
  cylinderRefillAvailable: boolean;
  installationAvailable: boolean;
  maintenanceServiceAvailable: boolean;
  emergencyServiceAvailable: boolean;
  
  // Delivery Configuration
  deliveryCharge: number;
  freeDeliveryThreshold: number;
  estimatedDeliveryTime: string;
  sameDayDelivery: boolean;
  expressDelivery: boolean;
  
  // Operating Schedule
  workingDays: string[];
  openingTime: string;
  closingTime: string;
  holidayAvailability: boolean;
  
  // Meta/Tracking Info
  createdDate: string;
  lastUpdatedBy: string;
  lastUpdatedDate: string;

  // Extended coverage details
  zoneName?: string;
  pincodesCovered?: string[];
  localities?: string[];
  villages?: string[];
  landmarks?: string[];

  // Employee Assigned
  assignedManager?: string;
  assignedDeliveryExecutives?: string[];
  assignedTechnicians?: string[];
  assignedCollectionExecutives?: string[];

  // Service Configuration Switches
  newConnectionsEnabled: boolean;
  refillDeliveryEnabled: boolean;
  emergencyDeliveryEnabled: boolean;
  complaintSupportEnabled: boolean;
  technicianVisitEnabled: boolean;
  safetyInspectionEnabled: boolean;
  plasticCollectionEnabled: boolean;
  amcEnabled?: boolean;
  equipmentRentalEnabled?: boolean;
  bulkSupplyEnabled?: boolean;

  // Delivery Configuration pricing
  emergencyDeliveryCharge: number;
  minimumOrderValue: number;
  maxDailyDeliveries: number;
  timeSlots: string[];

  // Operating availability schedule
  workingHoursStart: string;
  workingHoursEnd: string;
  sundayEmergencyOnly: boolean;

  // Customer coverage cache count
  domesticCustCount?: number;
  commercialCustCount?: number;

  timeline?: {
    user: string;
    date: string;
    time: string;
    action: string;
    remarks?: string;
  }[];
}

export interface ProofOfDelivery {
  signature?: string;
  photoUrl?: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  customerRemarks?: string;
  driverRemarks?: string;
  otpVerified: boolean;
}

export interface DeliveryOrder {
  id: string;
  salesOrderId: string;
  customerId: string;
  customerName: string;
  address: string;
  contactPerson: string;
  phone: string;
  deliveryDate: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  assignedVehicleId?: string;
  assignedDriverId?: string;
  status: 'Pending' | 'Assigned' | 'Loading' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  remarks?: string;
  cylinders: { type: 'Small (10kg)' | 'Medium (20kg)' | 'Large (50kg)'; quantity: number }[];
  deliveryCharges: number;
  pod?: ProofOfDelivery;
}

export interface FuelLog {
  id: string;
  vehicleId: string;
  date: string;
  quantity: number; // in Liters
  cost: number;
  odometer: number;
  driverId: string;
}

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  date: string;
  type: 'Routine Service' | 'Tyre Replacement' | 'Battery Replacement' | 'Repair' | 'Inspection';
  description: string;
  cost: number;
  performedBy: string;
}

export interface ReturnCylinder {
  id: string;
  cylinderId: string;
  qrCode: string;
  type: 'Small (10kg)' | 'Medium (20kg)' | 'Large (50kg)';
  condition: 'Good' | 'Damaged' | 'Hydro Test Due' | 'Scrap';
  customerId: string;
  dateCollected: string;
}

export interface LogisticsRoute {
  id: string;
  name: string;
  stops: { address: string; lat: number; lng: number }[];
  distanceKm: number;
  etaMinutes: number;
  optimized: boolean;
}

export interface LogisticsTrip {
  id: string;
  vehicleId: string;
  driverId: string;
  routeId: string;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
  startTime?: string;
  endTime?: string;
  currentLocation?: { lat: number; lng: number };
  alerts: string[];
}

