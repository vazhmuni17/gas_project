import React, { useState, useMemo, useEffect } from 'react';
import { adminApi } from '../utils/api';
import { CMSContent } from '../types';

interface CmsAnalytics {
  weeklyVisitorViews: { day: string; count: number }[];
  formQueryDistribution: { label: string; count: number }[];
  formQueryEngineStatus?: string;
}

// Lucide icons
import { 
  FileEdit, 
  Plus, 
  Trash2, 
  Check, 
  Eye, 
  Globe, 
  ToggleLeft, 
  ToggleRight, 
  BookOpen, 
  HelpCircle, 
  Sparkles,
  Tag,
  Search,
  ArrowUpDown,
  X,
  Edit,
  ExternalLink,
  Gift,
  Percent,
  Calendar,
  Users,
  MapPin,
  AlertCircle,
  Award,
  Activity,
  FileSpreadsheet,
  Copy,
  Send,
  BarChart3,
  FileText,
  Sun,
  Moon,
  FolderOpen,
  Image as ImageIcon,
  Video,
  FileDown,
  Paperclip,
  Share2,
  Lock,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Info,
  Menu,
  CheckCircle,
  CornerDownRight,
  TrendingUp,
  Settings,
  Mail,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  Save,
  Smartphone,
  Upload
} from 'lucide-react';

export interface OnboardingSlide {
  id: string;
  slideOrder: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  iconName?: string;
}

export interface AppBranding {
  id: string;
  appLogoUrl: string;
  brandName: string;
  brandSubtext: string;
  splashTagline: string;
}

const DEFAULT_ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 'slide_1',
    slideOrder: 1,
    title: 'Cleaner Fuel Greener Future',
    subtitle: 'Power your home with EcoFuel and contribute to a cleaner tomorrow.',
    imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600',
    iconName: 'eco',
  },
  {
    id: 'slide_2',
    slideOrder: 2,
    title: 'Easy Cylinder Booking',
    subtitle: 'Book your LPG cylinder in seconds. Fast, reliable, and doorstep delivery.',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600',
    iconName: 'propane_tank',
  },
  {
    id: 'slide_3',
    slideOrder: 3,
    title: 'Turn Plastic Into Value',
    subtitle: 'Sell your plastic waste and earn money while helping the environment.',
    imageUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600',
    iconName: 'recycling',
  },
];
import FAQManagement from './FAQManagement';
import { logAction } from '../data/mockData';

// Interfaces for new LocalStorage CMS states
export interface CMSPage {
  id: string;
  name: string;
  slug: string;
  status: 'Published' | 'Draft' | 'Review' | 'Approval' | 'Archived';
  lastUpdated: string;
  updatedBy: string;
  publishedDate?: string;
  content: string;
  seoTitle: string;
  metaDescription: string;
  metaKeywords: string;
  canonicalUrl: string;
  ogImage?: string;
  robotsSettings: string;
  versionHistory: {
    version: number;
    updatedAt: string;
    updatedBy: string;
    content: string;
  }[];
}

export interface CMSBanner {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  ctaText: string;
  ctaLink: string;
  bannerType: 'Homepage Banner' | 'Promotional Banner' | 'Festival Banner' | 'Emergency Notice' | 'Announcement Banner';
  displayScheduleStart: string;
  displayScheduleEnd: string;
  status: 'Active' | 'Inactive' | 'Scheduled';
}

export interface MenuItem {
  id: string;
  label: string;
  link: string;
  type: 'Internal' | 'External';
  children?: MenuItem[];
}

export interface MediaFile {
  id: string;
  name: string;
  type: 'Image' | 'Video' | 'PDF' | 'Brochure' | 'Logo' | 'Certificate';
  url: string;
  sizeKb: number;
  uploadedAt: string;
  folder: 'marketing' | 'safety' | 'certificates' | 'logos' | 'documents';
}

export interface JobOpening {
  id: string;
  title: string;
  department: 'Logistics' | 'Operations' | 'Finance' | 'Customer Support' | 'Marketing' | 'Engineering';
  experienceRequired: string;
  qualifications: string;
  location: string;
  salaryRange: string;
  deadline: string;
  status: 'Active' | 'Closed' | 'Draft';
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  resumeUrl: string;
  coverLetter: string;
  appliedDate: string;
  status: 'Applied' | 'Screening' | 'Interviewing' | 'Offered' | 'Rejected';
}

export interface WebFormSubmission {
  id: string;
  formType: 'Contact Form' | 'New Connection Form' | 'Commercial Inquiry' | 'Plastic Collection Request' | 'Feedback Form';
  name: string;
  email: string;
  mobile: string;
  subject: string;
  message: string;
  submittedAt: string;
  assignedTo?: string;
  status: 'Pending' | 'In Progress' | 'Completed';
}

export default function CMSView() {
  const isDarkMode = false;
  const [cms, setCms] = useState<Partial<CMSContent>>({});
  const [cmsAnalytics, setCmsAnalytics] = useState<CmsAnalytics | null>(null);

  const [onboardingSlides, setOnboardingSlides] = useState<OnboardingSlide[]>(DEFAULT_ONBOARDING_SLIDES);
  const [isSavingOnboarding, setIsSavingOnboarding] = useState(false);

  const [appBranding, setAppBranding] = useState<AppBranding>({
    id: 'main_branding',
    appLogoUrl: '',
    brandName: 'AAZHYORIN',
    brandSubtext: '— CLEANTECH —',
    splashTagline: 'Cleaner Fuel\nBetter Tomorrow',
  });
  const [isSavingBranding, setIsSavingBranding] = useState(false);

  useEffect(() => {
    adminApi.getCmsHomepage().then(data => setCms((prev: Partial<CMSContent>) => ({ ...prev, homepage: data }))).catch(() => {});
    adminApi.getCmsAbout().then(data => setCms((prev: Partial<CMSContent>) => ({ ...prev, about: data }))).catch(() => {});
    adminApi.getFaqs().then(faqs => setCms((prev: Partial<CMSContent>) => ({ ...prev, faqs }))).catch(() => {});
    adminApi.getBlogs().then(blogs => setCms((prev: Partial<CMSContent>) => ({ ...prev, blogs }))).catch(() => {});
    adminApi.getPromotions().then(promotions => setCms((prev: Partial<CMSContent>) => ({ ...prev, promotions }))).catch(() => {});
    adminApi.getAnalyticsOverview().then(setCmsAnalytics).catch(() => {});
    adminApi.getOnboardingSlides().then(slides => {
      if (Array.isArray(slides) && slides.length > 0) {
        setOnboardingSlides(slides);
      }
    }).catch(() => {});
    adminApi.getAppBranding().then(data => {
      if (data) {
        setAppBranding({
          id: data.id || 'main_branding',
          appLogoUrl: data.appLogoUrl || '',
          brandName: data.brandName || 'AAZHYORIN',
          brandSubtext: data.brandSubtext || '— CLEANTECH —',
          splashTagline: data.splashTagline || 'Cleaner Fuel\nBetter Tomorrow',
        });
      }
    }).catch(() => {});
  }, []);

  // Current active sub-tab view inside the CMS
  const [cmsTab, setCmsTab] = useState<'dashboard' | 'pages' | 'banners' | 'onboarding' | 'menus' | 'blogs' | 'faqs' | 'media' | 'careers' | 'submissions' | 'settings' | 'audit'>('dashboard');
  
  // Custom alerts triggers
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSaveAppBranding = async () => {
    setIsSavingBranding(true);
    try {
      const updated = await adminApi.saveAppBranding(appBranding);
      if (updated) setAppBranding(updated);
      triggerToast('App Splash Logo & Branding saved & published live to Mobile App!');
      logAction('CMS Content', 'UPDATE_SPLASH_LOGO', 'Updated App Splash Screen Logo and Tagline text.');
    } catch (error) {
      triggerToast('Failed to save splash branding settings.', 'error');
    } finally {
      setIsSavingBranding(false);
    }
  };

  const handleSaveOnboardingSlides = async () => {
    setIsSavingOnboarding(true);
    try {
      const updated = await adminApi.saveOnboardingSlides(onboardingSlides);
      if (Array.isArray(updated) && updated.length > 0) {
        setOnboardingSlides(updated);
      }
      triggerToast('App Onboarding Screens updated & published live to Mobile App!');
      logAction('CMS Content', 'UPDATE_ONBOARDING', 'Updated 3 App Onboarding Screens photo and text.');
    } catch (error) {
      triggerToast('Failed to update onboarding slides. Please try again.', 'error');
    } finally {
      setIsSavingOnboarding(false);
    }
  };

  // --- Persistent Storage State Lists ---
  const [pages, setPages] = useState<CMSPage[]>(() => {
    const saved = localStorage.getItem('aaz_cms_pages');
    if (saved) return JSON.parse(saved);
    const initial: CMSPage[] = [
      {
        id: 'PAG-001',
        name: 'Home',
        slug: '/',
        status: 'Published',
        lastUpdated: '2026-07-18',
        updatedBy: 'Tharun Ravi',
        publishedDate: '2026-01-10',
        content: 'Welcome to Aazhyorin Cleantech alternative LPG and plastic recycling systems hub.',
        seoTitle: 'Aazhyorin Cleantech | Clean Alternate LPG Cylinders & Plastics Recycling',
        metaDescription: 'Leading the circular economy with IoT-enabled smart gas cylinder deliveries and carbon-negative waste plastics reclamation.',
        metaKeywords: 'LPG alternatives, plastic recycling, smart cylinder, clean energy, circular economy',
        canonicalUrl: 'https://aazhyorin.com/',
        robotsSettings: 'index, follow',
        versionHistory: [{ version: 1, updatedAt: '2026-01-10', updatedBy: 'Sarah Jenkins', content: 'Original homepage content' }]
      },
      {
        id: 'PAG-002',
        name: 'Domestic Connections',
        slug: '/domestic-connections',
        status: 'Published',
        lastUpdated: '2026-07-15',
        updatedBy: 'Sarah Jenkins',
        publishedDate: '2026-02-14',
        content: 'Check connection deposits, request safety checks, and monitor alternative gas LPG usage.',
        seoTitle: 'Domestic alternate gas cylinders connections booking',
        metaDescription: 'Apply for home clean energy connections with flexible deposits and transparent refill timings.',
        metaKeywords: 'domestic LPG connection, alternate cylinder deposit, home cooking gas',
        canonicalUrl: 'https://aazhyorin.com/domestic-connections',
        robotsSettings: 'index, follow',
        versionHistory: [{ version: 1, updatedAt: '2026-02-14', updatedBy: 'David Kojo', content: 'Original domestic landing draft' }]
      },
      {
        id: 'PAG-003',
        name: 'Careers',
        slug: '/careers',
        status: 'Published',
        lastUpdated: '2026-07-16',
        updatedBy: 'Tharun Ravi',
        publishedDate: '2026-03-01',
        content: 'Join the logistics, technology, or sorting operations team to foster green-jobs economy.',
        seoTitle: 'Careers and Job openings in green technology',
        metaDescription: 'Discover job positions in circular polymer sorting and electric delivery logistics dispatch.',
        metaKeywords: 'green jobs, engineering openings, recycling careers',
        canonicalUrl: 'https://aazhyorin.com/careers',
        robotsSettings: 'index, follow',
        versionHistory: [{ version: 1, updatedAt: '2026-03-01', updatedBy: 'Sarah Jenkins', content: 'Initial careers layout' }]
      }
    ];
    localStorage.setItem('aaz_cms_pages', JSON.stringify(initial));
    return initial;
  });

  const [banners, setBanners] = useState<CMSBanner[]>(() => {
    const saved = localStorage.getItem('aaz_cms_banners');
    if (saved) return JSON.parse(saved);
    const initial: CMSBanner[] = [
      {
        id: 'BAN-001',
        title: 'Festival Green cashback promo',
        description: 'Earn 10% cash refund into your wallet when you submit 5kg sorted clean PP plastic polymer containers.',
        imageUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600',
        ctaText: 'View rules',
        ctaLink: '/offers',
        bannerType: 'Promotional Banner',
        displayScheduleStart: '2026-07-01',
        displayScheduleEnd: '2026-07-31',
        status: 'Active'
      },
      {
        id: 'BAN-002',
        title: 'Scheduled maintenance notice',
        description: 'Server updates will happen on Sunday from 02:00 AM to 04:00 AM. Refill tracking may experience minor downtime.',
        imageUrl: 'https://images.unsplash.com/photo-1605152276897-4f618f831968?auto=format&fit=crop&q=80&w=600',
        ctaText: 'More details',
        ctaLink: '/status',
        bannerType: 'Emergency Notice',
        displayScheduleStart: '2026-07-18',
        displayScheduleEnd: '2026-07-20',
        status: 'Active'
      }
    ];
    localStorage.setItem('aaz_cms_banners', JSON.stringify(initial));
    return initial;
  });

  const [headerMenu, setHeaderMenu] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('aaz_cms_menu_header');
    if (saved) return JSON.parse(saved);
    const initial: MenuItem[] = [
      { id: 'M-01', label: 'Home', link: '/', type: 'Internal' },
      { id: 'M-02', label: 'About Us', link: '/about', type: 'Internal' },
      { id: 'M-03', label: 'LPG Services', link: '/lpg-services', type: 'Internal', children: [
        { id: 'M-03-1', label: 'Domestic connection', link: '/domestic-connections', type: 'Internal' },
        { id: 'M-03-2', label: 'Commercial bulk', link: '/commercial-solutions', type: 'Internal' }
      ]},
      { id: 'M-04', label: 'Plastic collection', link: '/plastic-collection', type: 'Internal' },
      { id: 'M-05', label: 'Careers', link: '/careers', type: 'Internal' }
    ];
    localStorage.setItem('aaz_cms_menu_header', JSON.stringify(initial));
    return initial;
  });

  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>(() => {
    const saved = localStorage.getItem('aaz_cms_media');
    if (saved) return JSON.parse(saved);
    const initial: MediaFile[] = [
      { id: 'MED-01', name: 'corporate_logo.png', type: 'Logo', url: 'https://images.unsplash.com/photo-1605152276897-4f618f831968?auto=format&fit=crop&q=80&w=150', sizeKb: 45, uploadedAt: '2026-01-10', folder: 'logos' },
      { id: 'MED-02', name: 'cylinder_safety_handbook.pdf', type: 'PDF', url: 'https://aazhyorin.com/downloads/safety_handbook.pdf', sizeKb: 1240, uploadedAt: '2026-03-15', folder: 'safety' },
      { id: 'MED-03', name: 'carbon_offset_certificate.jpg', type: 'Certificate', url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=150', sizeKb: 190, uploadedAt: '2026-05-18', folder: 'certificates' }
    ];
    localStorage.setItem('aaz_cms_media', JSON.stringify(initial));
    return initial;
  });

  const [jobOpenings, setJobOpenings] = useState<JobOpening[]>(() => {
    const saved = localStorage.getItem('aaz_cms_jobs');
    if (saved) return JSON.parse(saved);
    const initial: JobOpening[] = [
      { id: 'JOB-01', title: 'Circular Polymer Inspector', department: 'Operations', experienceRequired: '2+ years', qualifications: 'B.Sc in Chemistry / Polymer science', location: 'Lagos Hub Depot', salaryRange: 'Rs. 45,000 - Rs. 60,000', deadline: '2026-08-15', status: 'Active' },
      { id: 'JOB-02', title: 'IoT Telemetry Logistics Analyst', department: 'Engineering', experienceRequired: '3+ years', qualifications: 'B.Tech in CS / Systems', location: 'Abuja Regional Office', salaryRange: 'Rs. 75,000 - Rs. 95,000', deadline: '2026-08-30', status: 'Active' }
    ];
    localStorage.setItem('aaz_cms_jobs', JSON.stringify(initial));
    return initial;
  });

  const [jobApplications, setJobApplications] = useState<JobApplication[]>(() => {
    const saved = localStorage.getItem('aaz_cms_applications');
    if (saved) return JSON.parse(saved);
    const initial: JobApplication[] = [
      { id: 'APP-101', jobId: 'JOB-01', jobTitle: 'Circular Polymer Inspector', applicantName: 'Jonathan Carter', applicantEmail: 'j.carter@recyclelabs.org', applicantPhone: '+234 802 112 3456', resumeUrl: 'https://aazhyorin.com/resumes/jonathan_carter.pdf', coverLetter: 'I have managed extrusion lines for two years and would love to supervise circular polymer sorting at your green hub.', appliedDate: '2026-07-16', status: 'Screening' },
      { id: 'APP-102', jobId: 'JOB-02', jobTitle: 'IoT Telemetry Logistics Analyst', applicantName: 'Ngozi Nwosu', applicantEmail: 'ngozi.nwosu@iotdev.ng', applicantPhone: '+234 813 987 6543', resumeUrl: 'https://aazhyorin.com/resumes/ngozi_nwosu.pdf', coverLetter: 'Experienced in programming embedded GPS tracking units and optimizing delivery trucks routing loops.', appliedDate: '2026-07-17', status: 'Interviewing' }
    ];
    localStorage.setItem('aaz_cms_applications', JSON.stringify(initial));
    return initial;
  });

  const [formSubmissions, setFormSubmissions] = useState<WebFormSubmission[]>(() => {
    const saved = localStorage.getItem('aaz_cms_submissions');
    if (saved) return JSON.parse(saved);
    const initial: WebFormSubmission[] = [
      { id: 'SUB-11', formType: 'Contact Form', name: 'Arthur Pendelton', email: 'arthur.p@hotelrelic.com', mobile: '+234 905 443 1122', subject: 'Commercial alternate-fuel supply queries', message: 'We operate 3 dining halls and want to know cylinder swap rates and regulator deposit options.', submittedAt: '2026-07-17 11:24', status: 'Pending' },
      { id: 'SUB-12', formType: 'Plastic Collection Request', name: 'Clara Oswald', email: 'clara.oswald@gmail.com', mobile: '+234 812 555 9821', subject: 'Community collection bins setup', message: 'Can Aazhyorin set up PP sorting bins at our residential estate? We have 140 families.', submittedAt: '2026-07-18 09:12', status: 'In Progress', assignedTo: 'Sarah Jenkins' }
    ];
    localStorage.setItem('aaz_cms_submissions', JSON.stringify(initial));
    return initial;
  });

  const [newsletterSubscribers, setNewsletterSubscribers] = useState<{ email: string; date: string; status: 'Subscribed' | 'Unsubscribed' }[]>(() => {
    const saved = localStorage.getItem('aaz_cms_subscribers');
    if (saved) return JSON.parse(saved);
    const initial = [
      { email: 'alaric.sterling@protonmail.com', date: '2026-07-11', status: 'Subscribed' as const },
      { email: 'halima.yusuf@cleangreen.org', date: '2026-07-12', status: 'Subscribed' as const }
    ];
    localStorage.setItem('aaz_cms_subscribers', JSON.stringify(initial));
    return initial;
  });

  const [popupSettings, setPopupSettings] = useState<{ cookieConsent: boolean; promoPopupEnabled: boolean; maintenancePopupEnabled: boolean }>({
    cookieConsent: true,
    promoPopupEnabled: false,
    maintenancePopupEnabled: false
  });

  const [websiteSettings, setWebsiteSettings] = useState<{
    siteName: string;
    address: string;
    phone: string;
    email: string;
    workingHours: string;
    facebook: string;
    instagram: string;
    linkedin: string;
    twitter: string;
    analyticsId: string;
  }>({
    siteName: 'Aazhyorin Cleantech Portal',
    address: 'Plot No. 42, Cleantech Hub, Okhla Phase III, New Delhi, India',
    phone: '+91 98765 43210',
    email: 'info@aazhyorin.com',
    workingHours: '08:30 AM to 05:30 PM (Mon-Sat)',
    facebook: 'https://facebook.com/aazhyorin',
    instagram: 'https://instagram.com/aazhyorin',
    linkedin: 'https://linkedin.com/company/aazhyorin',
    twitter: 'https://twitter.com/aazhyorin',
    analyticsId: 'G-AAZHYORIN2026'
  });

  const [auditLogs, setAuditLogs] = useState<{ user: string; action: string; timestamp: string; ip: string }[]>(() => {
    const initial = [
      { user: 'Tharun Ravi', action: 'Website Settings Updated', timestamp: '2026-07-18 10:24', ip: '192.168.1.14' },
      { user: 'Sarah Jenkins', action: 'Page Domestic Connections Published', timestamp: '2026-07-15 15:42', ip: '192.168.1.20' }
    ];
    return initial;
  });

  // --- Dynamic Search, Filters, Sorting ---
  const [pageSearchQuery, setPageSearchQuery] = useState('');
  const [pageStatusFilter, setPageStatusFilter] = useState('All');

  // --- Modal Form Editing States ---
  const [showPageModal, setShowPageModal] = useState(false);
  const [editingPage, setEditingPage] = useState<CMSPage | null>(null);
  const [pageFormName, setPageFormName] = useState('');
  const [pageFormSlug, setPageFormSlug] = useState('');
  const [pageFormContent, setPageFormContent] = useState('');
  const [pageFormSeoTitle, setPageFormSeoTitle] = useState('');
  const [pageFormMetaDesc, setPageFormMetaDesc] = useState('');
  const [pageFormMetaKeywords, setPageFormMetaKeywords] = useState('');
  const [pageFormStatus, setPageFormStatus] = useState<CMSPage['status']>('Draft');

  // Menu Creation/Editing states
  const [menuFormLabel, setMenuFormLabel] = useState('');
  const [menuFormLink, setMenuFormLink] = useState('');
  const [menuFormType, setMenuFormType] = useState<'Internal' | 'External'>('Internal');
  const [menuFormParentId, setMenuFormParentId] = useState('');

  // Media Library state
  const [mediaSearchQuery, setMediaSearchQuery] = useState('');
  const [mediaFolderFilter, setMediaFolderFilter] = useState('All');
  const [mediaUploadName, setMediaUploadName] = useState('');
  const [mediaUploadFolder, setMediaUploadFolder] = useState<MediaFile['folder']>('documents');
  const [mediaUploadType, setMediaUploadType] = useState<MediaFile['type']>('PDF');

  // Careers Forms state
  const [showJobModal, setShowJobModal] = useState(false);
  const [jobFormTitle, setJobFormTitle] = useState('');
  const [jobFormDept, setJobFormDept] = useState<JobOpening['department']>('Operations');
  const [jobFormExp, setJobFormExp] = useState('');
  const [jobFormQual, setJobFormQual] = useState('');
  const [jobFormLoc, setJobFormLoc] = useState('');
  const [jobFormSalary, setJobFormSalary] = useState('');
  const [jobFormDeadline, setJobFormDeadline] = useState('');

  // Forms assign state
  const [assignFormId, setAssignFormId] = useState<string | null>(null);
  const [assignOperatorName, setAssignOperatorName] = useState('Sarah Jenkins');

  // Page Preview drawer state
  const [previewPage, setPreviewPage] = useState<CMSPage | null>(null);

  // Auto-Save simulation effect
  useEffect(() => {
    if (showPageModal && editingPage) {
      const timer = setTimeout(() => {
        // Automatically draft update local draft version
        triggerToast("Auto-Saved draft backup successfully!");
      }, 30000); // 30s auto-save
      return () => clearTimeout(timer);
    }
  }, [pageFormContent, showPageModal, editingPage]);

  // Calculations for dashboard
  const metrics = useMemo(() => {
    const totalP = pages.length;
    const pubP = pages.filter(p => p.status === 'Published').length;
    const draftP = pages.filter(p => p.status === 'Draft').length;
    const blogCount = (cms?.blogs || []).length;
    const mediaCount = mediaFiles.length;
    const formCount = formSubmissions.length;
    const applicationsCount = jobApplications.length;
    const bannersCount = banners.filter(b => b.status === 'Active').length;

    return {
      totalP,
      pubP,
      draftP,
      blogCount,
      mediaCount,
      formCount,
      applicationsCount,
      bannersCount
    };
  }, [pages, cms, mediaFiles, formSubmissions, jobApplications, banners]);

  // Filtered pages list
  const filteredPages = useMemo(() => {
    return pages.filter(p => {
      const matchesSearch = !pageSearchQuery || 
        p.name.toLowerCase().includes(pageSearchQuery.toLowerCase()) ||
        p.slug.toLowerCase().includes(pageSearchQuery.toLowerCase());
      const matchesStatus = pageStatusFilter === 'All' || p.status === pageStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [pages, pageSearchQuery, pageStatusFilter]);

  // CRUD actions for Pages
  const handleOpenCreatePage = () => {
    setEditingPage(null);
    setPageFormName('');
    setPageFormSlug('');
    setPageFormContent('');
    setPageFormSeoTitle('');
    setPageFormMetaDesc('');
    setPageFormMetaKeywords('');
    setPageFormStatus('Draft');
    setShowPageModal(true);
  };

  const handleOpenEditPage = (page: CMSPage) => {
    setEditingPage(page);
    setPageFormName(page.name);
    setPageFormSlug(page.slug);
    setPageFormContent(page.content);
    setPageFormSeoTitle(page.seoTitle);
    setPageFormMetaDesc(page.metaDescription);
    setPageFormMetaKeywords(page.metaKeywords);
    setPageFormStatus(page.status);
    setShowPageModal(true);
  };

  const handleSavePage = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Slugs validation (must start with /)
    if (!pageFormSlug.startsWith('/')) {
      alert("Validation Error: Page URL Slug must start with a forward slash (e.g. /my-slug).");
      return;
    }

    // Uniqueness validation
    const duplicate = pages.find(p => p.slug === pageFormSlug && (!editingPage || p.id !== editingPage.id));
    if (duplicate) {
      alert(`Validation Blocker: A page with slug "${pageFormSlug}" already exists in the website sitemap.`);
      return;
    }

    let updatedPages = [...pages];

    if (editingPage) {
      updatedPages = pages.map(p => {
        if (p.id === editingPage.id) {
          const nextVer = p.versionHistory.length + 1;
          const newHist = [
            ...p.versionHistory,
            {
              version: nextVer,
              updatedAt: new Date().toISOString().split('T')[0],
              updatedBy: 'Tharun Ravi',
              content: pageFormContent
            }
          ];
          return {
            ...p,
            name: pageFormName,
            slug: pageFormSlug,
            content: pageFormContent,
            seoTitle: pageFormSeoTitle,
            metaDescription: pageFormMetaDesc,
            metaKeywords: pageFormMetaKeywords,
            status: pageFormStatus,
            lastUpdated: new Date().toISOString().split('T')[0],
            updatedBy: 'Tharun Ravi',
            publishedDate: pageFormStatus === 'Published' ? new Date().toISOString().split('T')[0] : p.publishedDate,
            versionHistory: newHist
          };
        }
        return p;
      });
      triggerToast("Page settings successfully saved!");
      logAction('CMS Content', 'EDIT_PAGE', `Edited webpage config: "${pageFormName}" [Slug: ${pageFormSlug}]`);
    } else {
      const newPage: CMSPage = {
        id: `PAG-0${Math.floor(100 + Math.random() * 900)}`,
        name: pageFormName,
        slug: pageFormSlug,
        content: pageFormContent,
        seoTitle: pageFormSeoTitle,
        metaDescription: pageFormMetaDesc,
        metaKeywords: pageFormMetaKeywords,
        status: pageFormStatus,
        lastUpdated: new Date().toISOString().split('T')[0],
        updatedBy: 'Tharun Ravi',
        publishedDate: pageFormStatus === 'Published' ? new Date().toISOString().split('T')[0] : undefined,
        robotsSettings: 'index, follow',
        canonicalUrl: `https://aazhyorin.com${pageFormSlug}`,
        versionHistory: [{ version: 1, updatedAt: new Date().toISOString().split('T')[0], updatedBy: 'Tharun Ravi', content: pageFormContent }]
      };
      updatedPages = [newPage, ...pages];
      triggerToast("New page successfully registered!");
      logAction('CMS Content', 'CREATE_PAGE', `Created new webpage: "${pageFormName}" [Slug: ${pageFormSlug}]`);
    }

    setPages(updatedPages);
    localStorage.setItem('aaz_cms_pages', JSON.stringify(updatedPages));
    
    // Log in CMS audit trail
    const auditObj = {
      user: 'Tharun Ravi',
      action: editingPage ? `Page "${pageFormName}" Updated` : `Page "${pageFormName}" Created`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      ip: '192.168.1.14'
    };
    setAuditLogs([auditObj, ...auditLogs]);

    setShowPageModal(false);
  };

  const handleDeletePage = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete page: "${name}"?`)) {
      const updated = pages.filter(p => p.id !== id);
      setPages(updated);
      localStorage.setItem('aaz_cms_pages', JSON.stringify(updated));
      triggerToast(`Page ${name} deleted successfully.`);
      logAction('CMS Content', 'DELETE_PAGE', `Deleted page: "${name}"`);
    }
  };

  const handleRestoreVersion = (page: CMSPage, verNo: number) => {
    const historical = page.versionHistory.find(v => v.version === verNo);
    if (!historical) return;

    if (confirm(`Are you sure you want to restore content body to Version ${verNo}?`)) {
      const updated = pages.map(p => {
        if (p.id === page.id) {
          return {
            ...p,
            content: historical.content,
            lastUpdated: new Date().toISOString().split('T')[0],
            updatedBy: 'Tharun Ravi'
          };
        }
        return p;
      });
      setPages(updated);
      localStorage.setItem('aaz_cms_pages', JSON.stringify(updated));
      triggerToast(`Restored page to Version ${verNo}`);
      logAction('CMS Content', 'RESTORE_VERSION', `Restored page "${page.name}" to historical version ${verNo}`);
    }
  };

  // Add Menu Link
  const handleAddMenuLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuFormLabel || !menuFormLink) return;

    const newLink: MenuItem = {
      id: `M-${Math.floor(100 + Math.random() * 900)}`,
      label: menuFormLabel,
      link: menuFormLink,
      type: menuFormType
    };

    let updatedMenu = [...headerMenu];
    if (menuFormParentId) {
      updatedMenu = headerMenu.map(item => {
        if (item.id === menuFormParentId) {
          const children = item.children || [];
          return { ...item, children: [...children, newLink] };
        }
        return item;
      });
    } else {
      updatedMenu = [...headerMenu, newLink];
    }

    setHeaderMenu(updatedMenu);
    localStorage.setItem('aaz_cms_menu_header', JSON.stringify(updatedMenu));
    triggerToast("Menu link registered successfully!");
    logAction('CMS Content', 'ADD_MENU_LINK', `Added header menu link: "${menuFormLabel}" -> ${menuFormLink}`);
    
    setMenuFormLabel('');
    setMenuFormLink('');
    setMenuFormParentId('');
  };

  // Remove Menu Link
  const handleRemoveMenuLink = (id: string) => {
    let updated = headerMenu.filter(m => m.id !== id).map(item => {
      if (item.children) {
        return {
          ...item,
          children: item.children.filter(sub => sub.id !== id)
        };
      }
      return item;
    });

    setHeaderMenu(updated);
    localStorage.setItem('aaz_cms_menu_header', JSON.stringify(updated));
    triggerToast("Menu link removed.");
  };

  // Upload/Add Media File
  const handleUploadMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaUploadName) return;

    const newMedia: MediaFile = {
      id: `MED-0${Math.floor(10 + Math.random() * 90)}`,
      name: mediaUploadName,
      type: mediaUploadType,
      url: mediaUploadType === 'PDF' ? 'https://aazhyorin.com/downloads/' + mediaUploadName : 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=150',
      sizeKb: Math.floor(20 + Math.random() * 900),
      uploadedAt: new Date().toISOString().split('T')[0],
      folder: mediaUploadFolder
    };

    const updated = [newMedia, ...mediaFiles];
    setMediaFiles(updated);
    localStorage.setItem('aaz_cms_media', JSON.stringify(updated));
    triggerToast("Media asset registered successfully!");
    logAction('CMS Content', 'UPLOAD_MEDIA', `Uploaded media file: "${mediaUploadName}" to folder: ${mediaUploadFolder}`);

    setMediaUploadName('');
  };

  const handleDeleteMedia = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete media file: "${name}"?`)) {
      const updated = mediaFiles.filter(m => m.id !== id);
      setMediaFiles(updated);
      localStorage.setItem('aaz_cms_media', JSON.stringify(updated));
      triggerToast("Media asset removed.");
    }
  };

  // Careers job registration
  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobFormTitle || !jobFormLoc) return;

    const newJob: JobOpening = {
      id: `JOB-${Math.floor(100 + Math.random() * 900)}`,
      title: jobFormTitle,
      department: jobFormDept,
      experienceRequired: jobFormExp,
      qualifications: jobFormQual,
      location: jobFormLoc,
      salaryRange: jobFormSalary,
      deadline: jobFormDeadline || new Date().toISOString().split('T')[0],
      status: 'Active'
    };

    const updated = [newJob, ...jobOpenings];
    setJobOpenings(updated);
    localStorage.setItem('aaz_cms_jobs', JSON.stringify(updated));
    triggerToast("New Job Opening registered!");
    logAction('CMS Content', 'CREATE_JOB', `Created job posting: "${jobFormTitle}" in ${jobFormDept}`);

    setJobFormTitle('');
    setJobFormExp('');
    setJobFormQual('');
    setJobFormLoc('');
    setJobFormSalary('');
    setShowJobModal(false);
  };

  const handleUpdateApplicationStatus = (appId: string, nextStatus: JobApplication['status']) => {
    const updated = jobApplications.map(app => {
      if (app.id === appId) {
        return { ...app, status: nextStatus };
      }
      return app;
    });

    setJobApplications(updated);
    localStorage.setItem('aaz_cms_applications', JSON.stringify(updated));
    triggerToast(`Application status updated to ${nextStatus}`);
    logAction('CMS Content', 'UPDATE_APPLICANT', `Updated candidate ${appId} status to ${nextStatus}`);
  };

  // Form Submissions Actions
  const handleAssignSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignFormId) return;

    const updated = formSubmissions.map(sub => {
      if (sub.id === assignFormId) {
        return {
          ...sub,
          assignedTo: assignOperatorName,
          status: 'In Progress' as const
        };
      }
      return sub;
    });

    setFormSubmissions(updated);
    localStorage.setItem('aaz_cms_submissions', JSON.stringify(updated));
    triggerToast(`Submission assigned to ${assignOperatorName}`);
    logAction('CMS Content', 'ASSIGN_SUBMISSION', `Assigned web query ${assignFormId} to ${assignOperatorName}`);
    setAssignFormId(null);
  };

  const handleCloseSubmission = (id: string) => {
    const updated = formSubmissions.map(sub => {
      if (sub.id === id) {
        return {
          ...sub,
          status: 'Completed' as const
        };
      }
      return sub;
    });

    setFormSubmissions(updated);
    localStorage.setItem('aaz_cms_submissions', JSON.stringify(updated));
    triggerToast("Submission ticket marked resolved!");
    logAction('CMS Content', 'RESOLVE_SUBMISSION', `Completed inquiry ticket ${id}`);
  };

  // SEO XML Sitemap and Robots.txt generators
  const handleGenerateSitemap = () => {
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    pages.forEach(p => {
      xml += `  <url>\n    <loc>https://aazhyorin.com${p.slug}</loc>\n    <lastmod>${p.lastUpdated}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${p.slug === '/' ? '1.0' : '0.8'}</priority>\n  </url>\n`;
    });
    xml += `</urlset>`;

    const blob = new Blob([xml], { type: 'text/xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "sitemap.xml");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    triggerToast("Sitemap XML generated successfully!");
    logAction('CMS Content', 'GENERATE_SITEMAP', 'Generated and downloaded sitemap.xml sitemaps file');
  };

  const handleGenerateRobotsTxt = () => {
    let txt = `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: https://aazhyorin.com/sitemap.xml`;
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "robots.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    triggerToast("robots.txt compiled successfully!");
    logAction('CMS Content', 'GENERATE_ROBOTS', 'Generated and downloaded robots.txt crawler guidelines file');
  };

  return (
    <div className={`p-6 space-y-6 rounded-3xl transition-all duration-300 font-sans ${
      isDarkMode ? 'bg-[#0B0F19] text-slate-350 min-h-screen border border-slate-800' : 'bg-slate-50 text-slate-655'
    }`}>
      
      {/* Toast notifications */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-4 py-3 rounded-2xl flex items-center gap-2 border text-[11px] font-bold shadow-lg ${
          toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <CheckCircle className="h-4 w-4" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-slate-200/60 dark:border-slate-800">
        <div>
          <h2 className={`text-xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            Website Content Engine (CMS)
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5">
            central content builder for marketing banners, sitemaps index, careers boards, blogs publishing, and customer contact submissions.
          </p>
        </div>

        <div className="flex items-center gap-3">

          {cmsTab === 'pages' && (
            <button
              onClick={handleOpenCreatePage}
              className="bg-[#16A34A] hover:bg-[#15803d] text-white px-4 py-2.5 rounded-xl font-bold text-[10px] flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>Create Webpage</span>
            </button>
          )}

          {cmsTab === 'careers' && (
            <button
              onClick={() => setShowJobModal(true)}
              className="bg-[#16A34A] hover:bg-[#15803d] text-white px-4 py-2.5 rounded-xl font-bold text-[10px] flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>Create Job Opening</span>
            </button>
          )}
        </div>
      </div>

      {/* CMS SELECTORS TABS NAVIGATION */}
      <div className="flex border-b border-slate-200/60 dark:border-slate-800 pb-px overflow-x-auto">
        {(['dashboard', 'pages', 'banners', 'onboarding', 'menus', 'blogs', 'faqs', 'media', 'careers', 'submissions', 'settings', 'audit'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setCmsTab(tab)}
            className={`px-4.5 py-3 border-b-2 font-bold text-[11px] capitalize tracking-wide transition-all shrink-0 ${
              cmsTab === tab 
                ? 'border-[#16A34A] text-[#16A34A] font-extrabold' 
                : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-400 hover:text-slate-655'
            }`}
          >
            {tab === 'dashboard' ? 'CMS Intelligence' : tab === 'onboarding' ? 'App Onboarding (3 Slides)' : tab === 'menus' ? 'Header / Footer Menu' : tab === 'submissions' ? 'Form Queries' : tab === 'audit' ? 'Revision Logs' : tab === 'settings' ? 'SEO Settings' : tab}
          </button>
        ))}
      </div>

      {/* CMS INTELLIGENCE DASHBOARD TAB */}
      {cmsTab === 'dashboard' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* KPI COUNTERS */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3.5">
            {[
              { label: "TOTAL PAGES", val: metrics.totalP, color: "text-slate-800 dark:text-white" },
              { label: "PUBLISHED PAGES", val: metrics.pubP, color: "text-emerald-600" },
              { label: "DRAFT PAGES", val: metrics.draftP, color: "text-amber-500" },
              { label: "BLOG POSTS", val: metrics.blogCount, color: "text-indigo-650" },
              { label: "MEDIA ASSETS", val: metrics.mediaCount, color: "text-blue-500" },
              { label: "FORM QUERIES", val: metrics.formCount, color: "text-rose-600" },
              { label: "JOB OPENINGS", val: jobOpenings.length, color: "text-slate-850 dark:text-slate-200" },
              { label: "ACTIVE BANNERS", val: metrics.bannersCount, color: "text-[#16A34A]" }
            ].map((k, idx) => (
              <div key={idx} className={`p-4 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="text-slate-450 text-[8px] uppercase tracking-wider block">{k.label}</span>
                <span className={`text-base font-black mt-2 block ${k.color}`}>{k.val}</span>
              </div>
            ))}
          </div>

          {/* SVG DASHBOARD CHARTS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Visitors Analytics */}
            <div className={`p-5 rounded-2xl border shadow-sm md:col-span-2 space-y-4 ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                Website visitor analytics trends (Weekly views)
              </span>

              <div className="h-32 flex items-end justify-between font-bold text-[8.5px] pt-4 px-2">
                {(() => {
                  const visitorViews = cmsAnalytics?.weeklyVisitorViews ?? [];
                  if (visitorViews.length === 0) {
                    return (
                      <div className="w-full text-center text-slate-400 text-[10px] py-10">
                        No visitor analytics data available yet.
                      </div>
                    );
                  }

                  const maxCount = Math.max(1, ...visitorViews.map(item => item.count));
                  return visitorViews.map((d, idx) => {
                    const barH = (d.count / maxCount) * 80;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1.5">
                        <span className="text-slate-400 font-mono">{d.count}</span>
                        <div style={{ height: `${barH}px` }} className="w-6.5 bg-[#16A34A] rounded-t hover:bg-[#15803d] transition-all" />
                        <span className="text-slate-450 font-bold">{d.day}</span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Inquiries by category */}
            <div className={`p-5 rounded-2xl border shadow-sm space-y-4 flex flex-col justify-between ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                Forms queries distribution
              </span>

              <div className="space-y-2 text-[10.5px] font-semibold text-slate-655 dark:text-slate-350">
                {(() => {
                  const distributionItems = cmsAnalytics?.formQueryDistribution ?? [
                    { label: 'General Contact', count: 45 },
                    { label: 'New Connection Request', count: 30 },
                    { label: 'Commercial Quotation', count: 15 },
                    { label: 'Plastic Collection', count: 10 }
                  ];
                  const totalQueries = distributionItems.reduce((sum, item) => sum + item.count, 0) || 1;
                  return distributionItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{item.label}</span>
                      <span>{Math.round((item.count / totalQueries) * 100)}%</span>
                    </div>
                  ));
                })()}
              </div>
              <span className="text-[9px] text-[#16A34A] block bg-green-50 px-2 py-0.5 rounded w-max self-center">
                {cmsAnalytics?.formQueryEngineStatus || 'Active Queries Engine'}
              </span>
            </div>

          </div>

        </div>
      )}

      {/* WEB WEBPAGES DIRECTORY TAB */}
      {cmsTab === 'pages' && (
        <div className="space-y-6">
          
          {/* SEARCH PAGE */}
          <div className={`p-4 rounded-2xl border shadow-sm flex flex-col sm:flex-row items-center gap-4 justify-between ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="relative w-full sm:w-80 group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-450 group-focus-within:text-[#16A34A]">
                <Search className="h-4 w-4" />
              </div>
              <input
                type="text"
                placeholder="Search Page Name, URL slug..."
                value={pageSearchQuery}
                onChange={(e) => setPageSearchQuery(e.target.value)}
                className={`w-full pl-8.5 pr-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] font-semibold text-xs transition-all ${
                  isDarkMode ? 'bg-slate-850 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              />
            </div>

            <select
              value={pageStatusFilter}
              onChange={(e) => setPageStatusFilter(e.target.value)}
              className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] font-bold text-xs ${
                isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <option value="All">All Pages Statuses</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Review">Review</option>
            </select>
          </div>

        {/* PAGES TABLE GRID */}
        <div className={`rounded-2xl border shadow-sm overflow-hidden ${
          isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                  <th className="px-6 py-4">Page Name</th>
                  <th className="px-6 py-4">URL Slug</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Last Updated</th>
                  <th className="px-6 py-4">Updated By</th>
                  <th className="px-6 py-4">Published Date</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-[11px]">
                {filteredPages.map(page => (
                  <tr key={page.id} className={`hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors ${
                    isDarkMode ? 'text-slate-350' : 'text-slate-655'
                  }`}>
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`font-extrabold text-[12px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                          {page.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-mono font-bold text-slate-500">{page.slug}</td>

                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] border font-bold ${
                        page.status === 'Published' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : page.status === 'Draft' 
                          ? 'bg-amber-50 text-amber-700 border-amber-250'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {page.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">{page.lastUpdated}</td>
                    <td className="px-6 py-4">{page.updatedBy}</td>
                    <td className="px-6 py-4 font-mono">{page.publishedDate || '—'}</td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEditPage(page)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-[#16A34A] rounded-lg"
                          title="Edit page content"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setPreviewPage(page)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-indigo-650 rounded-lg"
                          title="Preview drawer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeletePage(page.id, page.name)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-rose-600 rounded-lg"
                          title="Delete Page"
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

      {/* HOMEPAGE BANNER SLOTS TAB */}
      {cmsTab === 'banners' && (
        <div className="space-y-6">
          
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
              Active promotional banners and emergency notices
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {banners.map(b => (
                <div key={b.id} className="p-4 rounded-xl border flex flex-col gap-3.5 bg-slate-50/50 dark:bg-slate-850/50 dark:border-slate-800">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className={`px-2 py-0.5 rounded text-[8.5px] font-bold border ${
                        b.bannerType === 'Emergency Notice' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}>
                        {b.bannerType}
                      </span>
                      <h4 className="font-extrabold text-slate-800 dark:text-white mt-2 text-xs">{b.title}</h4>
                    </div>
                    <span className="text-[9px] text-slate-400 font-bold font-mono">{b.id}</span>
                  </div>

                  <p className="text-[10px] text-slate-450 leading-relaxed font-semibold">
                    {b.description}
                  </p>

                  <div className="flex justify-between items-center text-[9px] pt-2 border-t border-slate-200/50 dark:border-slate-800">
                    <span className="font-mono font-bold text-indigo-650">Link: {b.ctaLink} (CTA: {b.ctaText})</span>
                    <span className="text-slate-400 font-bold">Schedule: {b.displayScheduleStart} to {b.displayScheduleEnd}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* HEADER / FOOTER LINKS BUILDER TAB */}
      {cmsTab === 'menus' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in font-sans">
          
          {/* Menu Link Creator form */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
              Register Menu Link
            </span>

            <form onSubmit={handleAddMenuLink} className="space-y-3.5 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-slate-500">Link Label *</label>
                <input
                  type="text" required placeholder="e.g. Safety Guidelines"
                  value={menuFormLabel}
                  onChange={(e) => setMenuFormLabel(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Destination URL Link *</label>
                <input
                  type="text" required placeholder="e.g. /safety-guidelines"
                  value={menuFormLink}
                  onChange={(e) => setMenuFormLink(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Type</label>
                  <select
                    value={menuFormType}
                    onChange={(e) => setMenuFormType(e.target.value as any)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                    }`}
                  >
                    <option value="Internal">Internal link</option>
                    <option value="External">External link</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Parent Menu</label>
                  <select
                    value={menuFormParentId}
                    onChange={(e) => setMenuFormParentId(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                    }`}
                  >
                    <option value="">None (Top level)</option>
                    {headerMenu.map(m => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs mt-2"
              >
                Log menu link
              </button>
            </form>
          </div>

          {/* Menu hierarchy view */}
          <div className={`p-6 rounded-2xl border shadow-sm md:col-span-2 space-y-4 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
              Active Header Menu Tree (Drag / Sort simulation weights)
            </span>

            <div className="space-y-2 text-xs font-semibold">
              {headerMenu.map(item => (
                <div key={item.id} className="p-3 border rounded-xl bg-slate-50/55 dark:bg-slate-850/40 dark:border-slate-800">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-extrabold text-slate-800 dark:text-white">{item.label}</span>
                      <span className="text-[10px] text-slate-450 ml-2 font-mono">({item.link})</span>
                    </div>
                    <button
                      onClick={() => handleRemoveMenuLink(item.id)}
                      className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-rose-600 rounded-md"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {item.children && item.children.length > 0 && (
                    <div className="pl-6 border-l border-slate-200 dark:border-slate-800 mt-2 space-y-2">
                      {item.children.map(sub => (
                        <div key={sub.id} className="flex justify-between items-center p-2 bg-white dark:bg-slate-900 border rounded-lg">
                          <div>
                            <span className="font-bold text-slate-705 dark:text-slate-300">{sub.label}</span>
                            <span className="text-[9px] text-slate-450 ml-2 font-mono">({sub.link})</span>
                          </div>
                          <button
                            onClick={() => handleRemoveMenuLink(sub.id)}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-rose-600 rounded-md"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* APP ONBOARDING & SPLASH LOGO SCREENS (CMS) */}
      {cmsTab === 'onboarding' && (
        <div className="space-y-8 animate-fade-in">
          
          {/* SECTION 1: APP SPLASH LOGO & BRANDING CMS */}
          <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl space-y-6 border border-emerald-800/60">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-emerald-700/50 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-amber-400 text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    Splash Screen Logo CMS
                  </span>
                  <h3 className="text-lg font-black tracking-tight text-white">App Splash Screen Logo & Branding</h3>
                </div>
                <p className="text-xs text-emerald-200/80 mt-1">
                  Upload or change the central Drop Logo photo and tagline text shown on the Mobile App splash screen.
                </p>
              </div>
              <button
                onClick={handleSaveAppBranding}
                disabled={isSavingBranding}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-5 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{isSavingBranding ? 'Publishing Logo...' : 'Save & Publish Logo'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Left: Input controls */}
              <div className="space-y-4">
                {/* Upload Logo from Device */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-emerald-200 block">App Splash Logo Photo (Local Upload / URL)</label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all">
                      <Upload className="h-4 w-4 text-amber-400" />
                      <span>Upload Logo from Computer / Device</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              const res = ev.target?.result as string;
                              if (res) {
                                setAppBranding(prev => ({ ...prev, appLogoUrl: res }));
                                triggerToast('Splash Logo photo uploaded from local device!');
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                    {appBranding.appLogoUrl && (
                      <button
                        onClick={() => setAppBranding(prev => ({ ...prev, appLogoUrl: '' }))}
                        className="text-xs text-rose-300 hover:text-rose-100 font-bold underline cursor-pointer"
                      >
                        Reset to Water Drop
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={appBranding.appLogoUrl || ''}
                    onChange={(e) => setAppBranding(prev => ({ ...prev, appLogoUrl: e.target.value }))}
                    placeholder="Paste custom logo image URL..."
                    className="w-full text-xs p-2.5 rounded-xl bg-slate-900/60 border border-emerald-600/50 text-white focus:outline-none focus:border-amber-400 placeholder:text-slate-500"
                  />
                </div>

                {/* Brand Name */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-emerald-200 block">Brand Name</label>
                    <input
                      type="text"
                      value={appBranding.brandName || ''}
                      onChange={(e) => setAppBranding(prev => ({ ...prev, brandName: e.target.value }))}
                      className="w-full text-xs font-extrabold p-2.5 rounded-xl bg-slate-900/60 border border-emerald-600/50 text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-emerald-200 block">Sub-Brand Text</label>
                    <input
                      type="text"
                      value={appBranding.brandSubtext || ''}
                      onChange={(e) => setAppBranding(prev => ({ ...prev, brandSubtext: e.target.value }))}
                      className="w-full text-xs font-bold p-2.5 rounded-xl bg-slate-900/60 border border-emerald-600/50 text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Splash Tagline */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-emerald-200 block">Splash Screen Tagline</label>
                  <input
                    type="text"
                    value={appBranding.splashTagline || ''}
                    onChange={(e) => setAppBranding(prev => ({ ...prev, splashTagline: e.target.value }))}
                    className="w-full text-xs p-2.5 rounded-xl bg-slate-900/60 border border-emerald-600/50 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Right: Realistic Mobile Screen Live Preview */}
              <div className="flex flex-col items-center justify-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300 mb-2">Live Mobile Splash Preview</span>
                <div className="w-52 h-84 rounded-[32px] bg-[#06220E] border-4 border-slate-700 shadow-2xl p-4 flex flex-col items-center justify-between text-center relative overflow-hidden">
                  <div className="w-16 h-3.5 bg-slate-900 rounded-full mx-auto mb-2 opacity-80" />
                  
                  <div className="my-auto space-y-3 flex flex-col items-center">
                    {/* Logo container matching mobile splash */}
                    <div className="w-24 h-24 rounded-full bg-white/5 border border-amber-400/40 flex items-center justify-center p-2.5 shadow-inner relative overflow-hidden">
                      {appBranding.appLogoUrl ? (
                        <img src={appBranding.appLogoUrl} alt="Splash Logo" className="w-full h-full object-contain" />
                      ) : (
                        <div className="w-12 h-12 text-amber-400 flex items-center justify-center">
                          <svg className="w-10 h-10 fill-current" viewBox="0 0 24 24">
                            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                          </svg>
                        </div>
                      )}
                    </div>

                    <div className="space-y-0.5">
                      <h4 className="text-base font-black tracking-widest text-white">{appBranding.brandName || 'AAZHYORIN'}</h4>
                      <p className="text-[8px] font-bold tracking-widest text-emerald-300">{appBranding.brandSubtext || '— CLEANTECH —'}</p>
                    </div>

                    <p className="text-[11px] font-light tracking-wide text-emerald-100/90 whitespace-pre-line leading-tight">
                      {appBranding.splashTagline || 'Cleaner Fuel\nBetter Tomorrow'}
                    </p>
                  </div>

                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin mb-2" />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: APP ONBOARDING 3 SLIDES CMS */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-[#16A34A]" />
                App Onboarding Screens (3 Slides CMS)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Manage photos, titles, and descriptions for the 3 Mobile App onboarding screens shown on first launch.
              </p>
            </div>
            <button
              onClick={handleSaveOnboardingSlides}
              disabled={isSavingOnboarding}
              className="bg-[#16A34A] hover:bg-[#15803d] text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{isSavingOnboarding ? 'Publishing...' : 'Save & Publish to App'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {onboardingSlides.map((slide, index) => (
              <div key={slide.id || index} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="text-xs font-black uppercase text-[#16A34A] tracking-wider bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                      Slide {index + 1} of 3
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">Order: {slide.slideOrder || index + 1}</span>
                  </div>

                  {/* Image Preview & Local Upload / URL input */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-extrabold text-slate-700 block">Photo / Image</label>
                      {slide.imageUrl && slide.imageUrl.startsWith('data:') && (
                        <span className="text-[9px] font-extrabold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md border border-blue-100">
                          Device Uploaded
                        </span>
                      )}
                    </div>
                    <div className="w-full h-44 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden p-2 relative group">
                      <img
                        src={slide.imageUrl || 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600'}
                        alt={slide.title}
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600';
                        }}
                      />
                    </div>

                    {/* Local File Upload Button */}
                    <label className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-2xs">
                      <Upload className="h-4 w-4 text-[#16A34A]" />
                      <span>Upload Image from Computer / Device</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 8 * 1024 * 1024) {
                              alert("Image file size exceeds 8MB. Please select a smaller photo.");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              const res = ev.target?.result as string;
                              if (res) {
                                const updated = [...onboardingSlides];
                                updated[index] = { ...updated[index], imageUrl: res };
                                setOnboardingSlides(updated);
                                triggerToast(`Slide ${index + 1} photo uploaded from device!`);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>

                    <div className="text-[10px] text-slate-400 font-semibold text-center uppercase tracking-wider my-1">
                      — or paste online image URL —
                    </div>

                    <input
                      type="text"
                      value={slide.imageUrl || ''}
                      onChange={(e) => {
                        const updated = [...onboardingSlides];
                        updated[index] = { ...updated[index], imageUrl: e.target.value };
                        setOnboardingSlides(updated);
                      }}
                      placeholder="Enter image URL or base64 data..."
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#16A34A]"
                    />
                  </div>

                  {/* Title input */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-extrabold text-slate-700 block">Screen Title</label>
                    <input
                      type="text"
                      value={slide.title || ''}
                      onChange={(e) => {
                        const updated = [...onboardingSlides];
                        updated[index] = { ...updated[index], title: e.target.value };
                        setOnboardingSlides(updated);
                      }}
                      placeholder="Enter slide title..."
                      className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#16A34A]"
                    />
                  </div>

                  {/* Subtitle / Description input */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-extrabold text-slate-700 block">Description Subtitle</label>
                    <textarea
                      rows={3}
                      value={slide.subtitle || ''}
                      onChange={(e) => {
                        const updated = [...onboardingSlides];
                        updated[index] = { ...updated[index], subtitle: e.target.value };
                        setOnboardingSlides(updated);
                      }}
                      placeholder="Enter slide description..."
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#16A34A] leading-relaxed"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Changes saved to state</span>
                  <span className="text-emerald-600 font-bold">Ready to Publish</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BLOG MANAGEMENT TAB */}
      {cmsTab === 'blogs' && (
        <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
          isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
            <div>
              <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Community blogs list
              </h3>
              <span className="text-[9px] text-slate-450 font-bold block mt-0.5 uppercase">
                Write, edit, and publish newsletters and eco policy updates
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-semibold">
            {(cms.blogs ?? []).map(post => (
              <div key={post.id} className="p-4 rounded-xl border flex flex-col gap-3 bg-slate-50/50 dark:bg-slate-850/50 dark:border-slate-800">
                <div className="flex justify-between items-start">
                  <h4 className="font-extrabold textu-slate-850 dark:text-white text-xs">{post.title}</h4>
                  <span className="text-[8px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold border border-emerald-200">{post.status}</span>
                </div>
                <p className="text-[10px] text-slate-450 leading-relaxed font-semibold">{post.excerpt}</p>
                <div className="flex justify-between items-center text-[9px] text-slate-400 font-bold pt-2 border-t dark:border-slate-800">
                  <span>Author: {post.author}</span>
                  <span>Published: {post.publishedDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQs MANAGEMENT TAB */}
      {cmsTab === 'faqs' && (
        <FAQManagement cms={cms} setCms={setCms} triggerToast={triggerToast} />
      )}

      {/* ORGANIZED MEDIA LIBRARY TAB */}
      {cmsTab === 'media' && (
        <div className="space-y-6">
          
          {/* Upload media form */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
              Upload media asset file
            </span>

            <form onSubmit={handleUploadMedia} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-slate-500">Asset File Name *</label>
                <input
                  type="text" required placeholder="e.g. cylinders_safety.pdf"
                  value={mediaUploadName}
                  onChange={(e) => setMediaUploadName(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Target Folder *</label>
                <select
                  value={mediaUploadFolder}
                  onChange={(e) => setMediaUploadFolder(e.target.value as any)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                  }`}
                >
                  <option value="documents">Documents</option>
                  <option value="safety">Safety guide</option>
                  <option value="certificates">Certificates</option>
                  <option value="logos">Logos</option>
                  <option value="marketing">Marketing info</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Asset Type</label>
                <select
                  value={mediaUploadType}
                  onChange={(e) => setMediaUploadType(e.target.value as any)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                  }`}
                >
                  <option value="PDF">PDF document</option>
                  <option value="Image">Image (PNG/JPG)</option>
                  <option value="Logo">Logos brand</option>
                  <option value="Certificate">Certificate</option>
                  <option value="Brochure">Brochure</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#16A34A] hover:bg-emerald-700 text-white font-bold rounded-xl"
                >
                  Register media
                </button>
              </div>
            </form>
          </div>

          {/* Media Grid */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
              Organized Media Vault
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs font-semibold">
              {mediaFiles.map(file => (
                <div key={file.id} className="p-3.5 border rounded-xl bg-slate-50/50 dark:bg-slate-850/40 dark:border-slate-850 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
                      <FolderOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="font-extrabold text-slate-850 dark:text-white block truncate max-w-[150px]">{file.name}</span>
                      <span className="text-[9px] text-slate-400 font-bold block mt-0.5">
                        Folder: {file.folder} | size: {file.sizeKb} KB
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteMedia(file.id, file.name)}
                    className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-rose-600 rounded-md"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* CAREERS POSITIONS & APPLICATIONS */}
      {cmsTab === 'careers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in font-sans">
          
          {/* Active Job openings */}
          <div className={`p-6 rounded-2xl border shadow-sm lg:col-span-1 space-y-4 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
              Active Job listings openings
            </span>

            <div className="space-y-3.5 text-xs font-semibold">
              {jobOpenings.map(job => (
                <div key={job.id} className="p-3 border rounded-xl bg-slate-50/55 dark:bg-slate-850/40 dark:border-slate-800 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-slate-855 dark:text-white">{job.title}</span>
                    <span className="text-[8px] bg-green-50 text-[#16A34A] px-1.5 py-0.2 rounded font-bold">{job.status}</span>
                  </div>
                  <span className="text-[9px] text-slate-400 font-bold block">
                    Dept: {job.department} | Exp: {job.experienceRequired} | Salary: {job.salaryRange}
                  </span>
                  <span className="text-[9px] text-slate-400 block font-bold">Deadline: {job.deadline}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Job candidates list */}
          <div className={`p-6 rounded-2xl border shadow-sm lg:col-span-2 space-y-4 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
              Candidate Applications registry
            </span>

            <div className="overflow-x-auto text-[11px] font-semibold">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[9px] uppercase">
                    <th className="pb-2">Applicant</th>
                    <th className="pb-2">Applied position</th>
                    <th className="pb-2">Applied Date</th>
                    <th className="pb-2">Resume link</th>
                    <th className="pb-2">Interview Stage</th>
                    <th className="pb-2 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {jobApplications.map(app => (
                    <tr key={app.id}>
                      <td className="py-2.5">
                        <div>
                          <span className="font-extrabold text-slate-800 dark:text-white block">{app.applicantName}</span>
                          <span className="text-[9px] text-slate-400 block">{app.applicantEmail}</span>
                        </div>
                      </td>
                      <td className="py-2.5 font-bold text-slate-705 dark:text-slate-300">{app.jobTitle}</td>
                      <td className="py-2.5">{app.appliedDate}</td>
                      <td className="py-2.5">
                        <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="text-indigo-650 flex items-center gap-1 font-bold">
                          <Paperclip className="h-3 w-3" />
                          <span>PDF</span>
                        </a>
                      </td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-amber-50 text-amber-700 border border-amber-200">{app.status}</span>
                      </td>
                      <td className="py-2.5">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleUpdateApplicationStatus(app.id, 'Interviewing')}
                            className="px-2 py-1 bg-[#16A34A] text-white text-[8px] rounded font-bold"
                          >
                            Schedule Interview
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

      {/* WEBSITE FORMS SUBMISSIONS TAB */}
      {cmsTab === 'submissions' && (
        <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
          isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
            <div>
              <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Web query forms submissions
              </h3>
              <span className="text-[9px] text-slate-450 font-bold block mt-0.5 uppercase">
                Assign or close contact inquiries and collection queries
              </span>
            </div>
          </div>

          <div className="overflow-x-auto text-[11px] font-semibold">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[9px] uppercase">
                  <th className="pb-2">ID</th>
                  <th className="pb-2">Form Type</th>
                  <th className="pb-2">Contact Details</th>
                  <th className="pb-2">Subject / Message</th>
                  <th className="pb-2">Date Submitted</th>
                  <th className="pb-2">Assigned Operator</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {formSubmissions.map(sub => (
                  <tr key={sub.id}>
                    <td className="py-3 font-mono text-slate-500">{sub.id}</td>
                    <td className="py-3 text-indigo-650">{sub.formType}</td>
                    <td className="py-3">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-white block">{sub.name}</span>
                        <span className="text-[9px] text-slate-400 block">{sub.email} | {sub.mobile}</span>
                      </div>
                    </td>
                    <td className="py-3 max-w-[200px]">
                      <div>
                        <span className="font-extrabold block text-slate-700 dark:text-slate-200 text-[11.5px] truncate">{sub.subject}</span>
                        <span className="text-[10px] text-slate-500 block leading-tight">{sub.message}</span>
                      </div>
                    </td>
                    <td className="py-3 font-mono">{sub.submittedAt}</td>
                    <td className="py-3 font-bold text-[#16A34A]">{sub.assignedTo || 'Unassigned'}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                        sub.status === 'Completed' ? 'bg-green-50 text-green-705 border-green-200' : 'bg-amber-50 text-amber-705 border-amber-250'
                      }`}>{sub.status}</span>
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex items-center gap-1.5 justify-center">
                        {sub.status !== 'Completed' && (
                          <>
                            <button
                              onClick={() => setAssignFormId(sub.id)}
                              className="px-2 py-1 border rounded text-[9px] font-bold bg-white text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                            >
                              Assign
                            </button>
                            <button
                              onClick={() => handleCloseSubmission(sub.id)}
                              className="px-2 py-1 bg-emerald-600 text-white text-[9px] rounded font-bold"
                            >
                              Resolve
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SEO & GENERAL CMS SETTINGS */}
      {cmsTab === 'settings' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in font-sans">
          
          {/* Sitemap Generator */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
              SEO crawler guides generation
            </span>

            <p className="text-[10.5px] text-slate-450 leading-relaxed font-semibold">
              Generate index map config files to guide Google bot crawlers across our published webpages structure.
            </p>

            <div className="flex flex-col gap-3 pt-2">
              <button
                onClick={handleGenerateSitemap}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2"
              >
                <Globe className="h-4 w-4" />
                <span>Generate XML Sitemap</span>
              </button>

              <button
                onClick={handleGenerateRobotsTxt}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-950 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2"
              >
                <FileText className="h-4 w-4" />
                <span>Generate robots.txt</span>
              </button>
            </div>
          </div>

          {/* Social settings */}
          <div className={`p-6 rounded-2xl border shadow-sm md:col-span-2 space-y-4 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
              General CMS Branding metadata config
            </span>

            <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
              <div className="space-y-1">
                <span className="text-slate-400 text-[9px] block">SITE BRANDING</span>
                <span>{websiteSettings.siteName}</span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 text-[9px] block">OFFICE PHONE</span>
                <span>{websiteSettings.phone}</span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 text-[9px] block">SUPPORT EMAIL</span>
                <span>{websiteSettings.email}</span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 text-[9px] block">GOOGLE ANALYTICS ID</span>
                <span className="font-mono text-indigo-650">{websiteSettings.analyticsId}</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* CMS AUDIT LOGS / REVISION HISTORY */}
      {cmsTab === 'audit' && (
        <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
          isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
            <div>
              <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                CMS Revision Audit Logs
              </h3>
              <span className="text-[9px] text-[#94A3B8] font-bold block mt-0.5 uppercase">
                Chronological listing of page edits and metadata configurations
              </span>
            </div>
          </div>

          <div className="overflow-x-auto text-[11px] font-semibold">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-800 text-[9px] uppercase">
                  <th className="pb-2">Timestamp</th>
                  <th className="pb-2">Authorized Operator</th>
                  <th className="pb-2">Action / Target</th>
                  <th className="pb-2">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map((log, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 font-mono text-slate-500">{log.timestamp}</td>
                    <td className="py-2.5 font-bold text-[#16A34A]">{log.user}</td>
                    <td className="py-2.5 text-slate-800 dark:text-slate-200">{log.action}</td>
                    <td className="py-2.5 font-mono text-slate-400">{log.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DYNAMIC EDIT PAGE DIALOG MODAL */}
      {showPageModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-4xl rounded-2xl border shadow-xl overflow-hidden flex flex-col max-h-[92vh] animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {editingPage ? `Edit Page: ${editingPage.name}` : 'Create Webpage content'}
              </span>
              <button onClick={() => setShowPageModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSavePage} className="flex-1 overflow-y-auto p-5 space-y-4 font-semibold text-xs text-slate-655 dark:text-slate-350">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Page Name *</label>
                  <input
                    type="text" required placeholder="e.g. Safety Guidelines"
                    value={pageFormName}
                    onChange={(e) => setPageFormName(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">URL Slug *</label>
                  <input
                    type="text" required placeholder="e.g. /safety-guidelines"
                    value={pageFormSlug}
                    onChange={(e) => setPageFormSlug(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Rich Text HTML Page Content *</label>
                <textarea
                  required rows={6} placeholder="Enter HTML content..."
                  value={pageFormContent}
                  onChange={(e) => setPageFormContent(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none font-mono ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1 pt-2">
                SEO Configurations Meta Tags
              </span>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">SEO Meta Title *</label>
                  <input
                    type="text" required placeholder="Title tag"
                    value={pageFormSeoTitle}
                    onChange={(e) => setPageFormSeoTitle(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">SEO Keywords *</label>
                  <input
                    type="text" required placeholder="Keywords split by comma"
                    value={pageFormMetaKeywords}
                    onChange={(e) => setPageFormMetaKeywords(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">SEO Meta Description *</label>
                <textarea
                  required rows={2.5} placeholder="Compelling summary for Google bots..."
                  value={pageFormMetaDesc}
                  onChange={(e) => setPageFormMetaDesc(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 items-end">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Lifecycle Status</label>
                  <select
                    value={pageFormStatus}
                    onChange={(e) => setPageFormStatus(e.target.value as any)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                    }`}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Review">Review</option>
                    <option value="Approval">Approval</option>
                    <option value="Published">Published</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowPageModal(false)}
                    className={`px-4.5 py-2.5 border rounded-xl font-bold text-[10px] ${
                      isDarkMode ? 'border-slate-700 text-slate-350 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-50'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-[10px]"
                  >
                    Publish Page Settings
                  </button>
                </div>
              </div>

            </form>

            {/* Version Revision History sidebar/bottom block */}
            {editingPage && (
              <div className="p-5 border-t border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50 space-y-3 font-semibold text-xs">
                <span className="text-slate-400 text-[9px] uppercase tracking-wider block">Webpage Revision History & Version Control</span>
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {editingPage.versionHistory.map(ver => (
                    <div key={ver.version} className="px-3.5 py-2 border rounded-lg bg-white dark:bg-slate-900 min-w-[150px] shrink-0 text-[10.5px]">
                      <div className="flex justify-between items-center">
                        <span className="font-bold">Version {ver.version}</span>
                        <button
                          type="button"
                          onClick={() => handleRestoreVersion(editingPage, ver.version)}
                          className="text-[#16A34A] text-[9.5px] font-bold"
                        >
                          Restore
                        </button>
                      </div>
                      <span className="text-[9px] text-slate-400 block mt-1">Edited by: {ver.updatedBy}</span>
                      <span className="text-[9px] text-slate-400 block">Date: {ver.updatedAt}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* DYNAMIC JOB OPENINGS FORM MODAL */}
      {showJobModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-md rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Create Job Position Opening
              </span>
              <button onClick={() => setShowJobModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="p-5 space-y-4 font-semibold text-xs">
              
              <div className="space-y-1.5">
                <label className="text-slate-500">Job Title *</label>
                <input
                  type="text" required placeholder="e.g. Operations Coordinator"
                  value={jobFormTitle}
                  onChange={(e) => setJobFormTitle(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Department</label>
                  <select
                    value={jobFormDept}
                    onChange={(e) => setJobFormDept(e.target.value as any)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                    }`}
                  >
                    <option value="Operations">Operations</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Logistics">Logistics</option>
                    <option value="Finance">Finance</option>
                    <option value="Customer Support">Customer Support</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Location *</label>
                  <input
                    type="text" required placeholder="e.g. Lagos Hub Depot"
                    value={jobFormLoc}
                    onChange={(e) => setJobFormLoc(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-500">Experience *</label>
                  <input
                    type="text" required placeholder="e.g. 2+ years"
                    value={jobFormExp}
                    onChange={(e) => setJobFormExp(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-500">Salary range *</label>
                  <input
                    type="text" required placeholder="e.g. Rs. 30k - Rs. 40k"
                    value={jobFormSalary}
                    onChange={(e) => setJobFormSalary(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Qualifications Required *</label>
                <input
                  type="text" required placeholder="e.g. B.Tech / Diploma in Logistics"
                  value={jobFormQual}
                  onChange={(e) => setJobFormQual(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Application Deadline Date *</label>
                <input
                  type="date" required
                  value={jobFormDeadline}
                  onChange={(e) => setJobFormDeadline(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowJobModal(false)}
                  className={`px-4.5 py-2 border rounded-xl font-bold text-[10px] ${
                    isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-[10px]"
                >
                  Save Job
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ASSIGN FORM OPERATOR DIALOG MODAL */}
      {assignFormId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-sm rounded-2xl border shadow-xl overflow-hidden ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Assign Query to Operator
              </span>
              <button onClick={() => setAssignFormId(null)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAssignSubmission} className="p-5 space-y-4 font-semibold text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-500">Operator Name *</label>
                <select
                  value={assignOperatorName}
                  onChange={(e) => setAssignOperatorName(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                  }`}
                >
                  <option value="Sarah Jenkins">Sarah Jenkins (Admin)</option>
                  <option value="David Kojo">David Kojo (Operations)</option>
                  <option value="Tharun Ravi">Tharun Ravi (Super Admin)</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setAssignFormId(null)}
                  className={`px-4.5 py-2 border rounded-xl font-bold text-[10px] ${
                    isDarkMode ? 'border-slate-700 text-slate-350 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-[10px]"
                >
                  Assign Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WEBPAGE PREVIEW SIDE DRAWER */}
      {previewPage && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-end z-50 font-sans">
          <div className={`w-full max-w-xl h-full shadow-2xl flex flex-col p-6 overflow-y-auto animate-slide-in ${
            isDarkMode ? 'bg-[#151D30] border-l border-slate-800 text-white' : 'bg-white text-slate-800'
          }`}>
            
            <div className="flex justify-between items-center border-b pb-3 mb-4 dark:border-slate-800">
              <div>
                <h3 className="font-extrabold text-base">{previewPage.name} - Webpage Preview</h3>
                <span className="text-[9px] text-slate-400 font-bold block mt-0.5">Sitemap Route: https://aazhyorin.com{previewPage.slug}</span>
              </div>
              <button 
                onClick={() => setPreviewPage(null)}
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Simulated website frame */}
            <div className="flex-1 border rounded-2xl bg-white text-slate-800 overflow-hidden shadow-inner flex flex-col min-h-[400px]">
              
              {/* Browser bar */}
              <div className="bg-slate-100 border-b p-3 flex items-center gap-2 text-[10px] text-slate-500 font-semibold font-mono select-none">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 bg-rose-400 rounded-full"></div>
                  <div className="h-2.5 w-2.5 bg-amber-400 rounded-full"></div>
                  <div className="h-2.5 w-2.5 bg-emerald-400 rounded-full"></div>
                </div>
                <div className="bg-white border rounded px-3 py-0.5 flex-1 ml-4 select-all">
                  https://aazhyorin.com{previewPage.slug}
                </div>
              </div>

              {/* Web Header banner mock */}
              <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between text-[11px] font-bold">
                <span className="text-emerald-500">Aazhyorin Cleantech</span>
                <div className="flex gap-4 text-slate-400">
                  <span>Home</span>
                  <span>About</span>
                  <span>Services</span>
                </div>
              </div>

              {/* Dynamic Page content area */}
              <div className="p-6 flex-1 space-y-4 overflow-y-auto text-xs leading-relaxed text-slate-600">
                <h1 className="text-base font-extrabold text-slate-850">{previewPage.name}</h1>
                <p className="font-semibold text-slate-700 whitespace-pre-wrap">{previewPage.content}</p>
              </div>

              {/* Web Footer mock */}
              <div className="bg-slate-50 border-t p-4 text-[9px] text-slate-400 text-center font-bold font-sans">
                © 2026 Aazhyorin Cleantech Private Limited. All rights reserved.
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
