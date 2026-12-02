import React, { useState, useMemo, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { adminApi } from '../utils/api';
import { dedupeById } from '../utils/helpers';
import { saveSupportTickets, saveServiceEngineers, logAction } from '../data/mockData';
import { SupportTicket, ServiceEngineer, Customer } from '../types';
import SourceBadge from './SourceBadge';

import { 
  LifeBuoy, 
  Search, 
  Filter, 
  Plus, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  User, 
  Phone, 
  Mail, 
  Wrench, 
  AlertCircle, 
  Check, 
  X, 
  Star, 
  ChevronRight, 
  ArrowUpRight, 
  UserCheck, 
  ShieldAlert, 
  HelpCircle, 
  ArrowRight,
  Sparkles,
  BarChart3,
  Sun,
  Moon,
  ChevronLeft,
  Calendar,
  FileText,
  FileSpreadsheet,
  Download,
  Trash2,
  Paperclip,
  Send,
  MessageSquare,
  Bookmark,
  Eye
} from 'lucide-react';

export default function SupportView() {
  // Theme state
  const isDarkMode = false;

  // Core Entity Database States
  const [tickets, setTickets] = useState<any[]>([]);
  const [engineers, setEngineers] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);

  useEffect(() => {
    adminApi.getSupportTickets().then(data => setTickets(dedupeById(data))).catch(() => {});
    adminApi.getServiceEngineers().then(data => setEngineers(dedupeById(data))).catch(() => {});
    adminApi.getCustomers().then(data => setCustomers(dedupeById(data))).catch(() => {});
  }, []);

  // Navigation states
  const [viewTab, setViewTab] = useState<'tickets' | 'roster' | 'reports'>('tickets');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [activeDetailsTab, setActiveDetailsTab] = useState<'details' | 'customer' | 'assignment' | 'visit' | 'escalation' | 'resolution' | 'attachments' | 'timeline' | 'communication'>('details');

  // Search & Multi-Filter States
  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [slaFilter, setSlaFilter] = useState('All'); // All, Active, Breached

  // Pagination & Sorting States
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<string>('createdTimestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const itemsPerPage = 8;

  // Real-Time SLA Refresh Countdown State
  const [timeTicker, setTimeTicker] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeTicker(prev => prev + 1);
    }, 15000); // refresh every 15s for SLA clock countdown precision
    return () => clearInterval(interval);
  }, []);

  // Modals state
  const [showAddTicketModal, setShowAddTicketModal] = useState(false);
  const [showAddEngineerModal, setShowAddEngineerModal] = useState(false);

  // Walk-in Ticket Form states
  const [formCustId, setFormCustId] = useState('');
  const [formCategory, setFormCategory] = useState<SupportTicket['category']>('General Inquiry');
  const [formSubcategory, setFormSubcategory] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPriority, setFormPriority] = useState<SupportTicket['priority']>('Medium');
  const [formAlternatePhone, setFormAlternatePhone] = useState('');
  const [formPreferredContact, setFormPreferredContact] = useState<'Email' | 'SMS' | 'Call' | 'WhatsApp'>('Call');
  const [formError, setFormError] = useState<string | null>(null);

  // New Engineer Roster Form states
  const [engName, setEngName] = useState('');
  const [engPhone, setEngPhone] = useState('');
  const [engEmail, setEngEmail] = useState('');
  const [engSpecialty, setEngSpecialty] = useState('LPG Leakage');

  // Action input states
  const [assignExecInput, setAssignExecInput] = useState('Sarah Jenkins');
  const [assignTechIdInput, setAssignTechIdInput] = useState('ENG-801');
  const [extendSlaHours, setExtendSlaHours] = useState<number>(12);
  const [escalateReasonInput, setEscalateReasonInput] = useState('');

  // Service Visit Form states
  const [visitDateInput, setVisitDateInput] = useState('');
  const [visitTimeInput, setVisitTimeInput] = useState('10:00 AM');
  const [visitNotesInput, setVisitNotesInput] = useState('');
  const [visitWorkInput, setVisitWorkInput] = useState('');
  const [visitPartsInput, setVisitPartsInput] = useState('');
  const [visitSafetyChecksPassed, setVisitSafetyChecksPassed] = useState<boolean>(true);
  const [visitSignatureInput, setVisitSignatureInput] = useState('');

  // Ticket Resolution Form states
  const [resolutionSummaryInput, setResolutionSummaryInput] = useState('');
  const [resolutionRootCauseInput, setResolutionRootCauseInput] = useState('');
  const [resolutionCorrectiveInput, setResolutionCorrectiveInput] = useState('');
  const [resolutionPreventiveInput, setResolutionPreventiveInput] = useState('');
  
  // Feedback Form states
  const [feedServiceRating, setFeedServiceRating] = useState<number>(5);
  const [feedTechnicianRating, setFeedTechnicianRating] = useState<number>(5);
  const [feedComment, setFeedComment] = useState('');
  const [feedRecommend, setFeedRecommend] = useState<'Yes' | 'No'>('Yes');

  // Attachment Form states
  const [attachmentNameInput, setAttachmentNameInput] = useState('');
  const [attachmentTypeInput, setAttachmentTypeInput] = useState<'Image' | 'Video' | 'Audio' | 'Document'>('Image');

  // Communication Form states
  const [commTypeInput, setCommTypeInput] = useState<'Call' | 'Email' | 'SMS' | 'WhatsApp' | 'Internal Note'>('Internal Note');
  const [commMsgInput, setCommMsgInput] = useState('');

  // Toast Notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const currentAdmin = { name: 'Admin', role: 'Super Admin' };

  const activeSearchTerm = useMemo(() => {
    return localSearch.trim().toLowerCase();
  }, [localSearch]);

  // Compute dashboard metrics
  const stats = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter(t => t.status === 'Open').length;
    const inProgress = tickets.filter(t => t.status === 'In Progress').length;
    const pendingCustomer = tickets.filter(t => t.status === 'Waiting for Customer').length;
    const escalated = tickets.filter(t => t.status === 'Escalated').length;
    const resolvedToday = tickets.filter(t => t.status === 'Resolved').length;
    const closed = tickets.filter(t => t.status === 'Closed').length;

    // Check SLA breach
    const breached = tickets.filter(t => {
      if (t.status === 'Resolved' || t.status === 'Closed') return t.slaBreached;
      return new Date(t.slaDeadline).getTime() < Date.now();
    }).length;

    // CSAT average rating
    const ratedList = tickets.filter(t => t.customerFeedback?.rating !== undefined);
    const avgCsat = ratedList.length > 0 
      ? Number((ratedList.reduce((sum, t) => sum + (t.customerFeedback?.rating || 0), 0) / ratedList.length).toFixed(1))
      : 4.6;

    return {
      total,
      open,
      inProgress,
      pendingCustomer,
      escalated,
      resolvedToday,
      closed,
      breached,
      avgCsat
    };
  }, [tickets, timeTicker]);

  // SLA deadline countdown calculator
  const getSlaDeadlineText = (ticket: SupportTicket) => {
    if (!ticket || !ticket.slaDeadline) return 'SLA unknown';
    if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
      return ticket.slaBreached ? 'Breached before resolution' : 'Resolved within SLA';
    }
    const slaDate = new Date(ticket.slaDeadline);
    if (isNaN(slaDate.getTime())) return 'SLA unknown';
    const msDiff = slaDate.getTime() - Date.now();
    if (msDiff < 0) {
      return `SLA Breached (${Math.abs(Math.round(msDiff / (1000 * 60 * 60)))} hrs ago)`;
    }
    const totalMins = Math.round(msDiff / (1000 * 60));
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return `${hrs}h ${mins}m remaining`;
  };

  // Filtered & Sorted Tickets
  const filteredAndSortedTickets = useMemo(() => {
    let result = tickets.map(t => {
      let rawStatus = String(t.status || 'Open').trim();
      const statusUpper = rawStatus.toUpperCase();
      if (statusUpper === 'OPEN') rawStatus = 'Open';
      else if (statusUpper === 'IN_PROGRESS' || statusUpper === 'IN PROGRESS') rawStatus = 'In Progress';
      else if (statusUpper === 'RESOLVED') rawStatus = 'Resolved';
      else if (statusUpper === 'CLOSED') rawStatus = 'Closed';

      let rawPriority = String(t.priority || 'Medium').trim();
      const priorityUpper = rawPriority.toUpperCase();
      if (priorityUpper === 'HIGH') rawPriority = 'High';
      else if (priorityUpper === 'CRITICAL') rawPriority = 'Critical';
      else if (priorityUpper === 'MEDIUM') rawPriority = 'Medium';
      else if (priorityUpper === 'LOW') rawPriority = 'Low';

      const isBreachedNow = t.slaDeadline ? new Date(t.slaDeadline).getTime() < Date.now() : false;
      const derivedBreached = (rawStatus === 'Resolved' || rawStatus === 'Closed') ? (t.slaBreached || false) : isBreachedNow;

      return {
        ...t,
        id: String(t.id || t.ticketNumber || `TCK-${Math.floor(1000 + Math.random() * 9000)}`),
        ticketNumber: String(t.ticketNumber || t.id || ''),
        title: String(t.title || t.subject || 'Support Request'),
        subject: String(t.subject || t.title || 'Support Request'),
        description: String(t.description || t.details || t.subject || 'No details provided'),
        customerName: String(t.customerName || t.name || 'Customer'),
        customerId: String(t.customerId || 'CUST-GUEST'),
        status: rawStatus,
        priority: rawPriority,
        customerType: t.customerType || 'Domestic',
        derivedBreached
      };
    }).filter(t => {
      // Exclude Complaints from Customer Support view (they belong on Complaints page)
      const catUpper = String(t.category || '').toUpperCase();
      const titleUpper = String(t.title || t.subject || '').toUpperCase();
      const isComplaint = catUpper === 'COMPLAINT' || catUpper.includes('COMPLAINT') || titleUpper.includes('COMPLAINT');
      if (isComplaint) return false;

      const searchStr = String(activeSearchTerm || '').toLowerCase().trim();
      const matchesSearch = !searchStr || 
        (t.id || '').toLowerCase().includes(searchStr) ||
        (t.ticketNumber || '').toLowerCase().includes(searchStr) ||
        (t.customerId || '').toLowerCase().includes(searchStr) ||
        (t.customerName || '').toLowerCase().includes(searchStr) ||
        (t.title || '').toLowerCase().includes(searchStr) ||
        (t.subject || '').toLowerCase().includes(searchStr) ||
        (t.description || '').toLowerCase().includes(searchStr);

      const matchesStatus = statusFilter === 'All' || t.status.toLowerCase() === statusFilter.toLowerCase();
      const matchesPriority = priorityFilter === 'All' || t.priority.toLowerCase() === priorityFilter.toLowerCase();
      const matchesCategory = categoryFilter === 'All' || (t.category && String(t.category).toLowerCase() === categoryFilter.toLowerCase());
      const matchesType = typeFilter === 'All' || t.customerType === typeFilter;

      let matchesSla = true;
      if (slaFilter === 'Breached') {
        matchesSla = t.derivedBreached;
      } else if (slaFilter === 'Active') {
        matchesSla = !t.derivedBreached;
      }

      const srcNorm = (t.source || '').toUpperCase();
      let matchesSource = true;
      if (sourceFilter === 'Website') {
        matchesSource = srcNorm === 'WEBSITE' || srcNorm === 'WEB';
      } else if (sourceFilter === 'Mobile App') {
        matchesSource = srcNorm === 'MOBILE_APP' || srcNorm === 'APP';
      }

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesType && matchesSla && matchesSource;
    });

    // Sorting
    result.sort((a, b) => {
      let valA: any = a[sortBy as keyof typeof a];
      let valB: any = b[sortBy as keyof typeof b];

      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;

      if (typeof valA === 'string') {
        return sortOrder === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        return sortOrder === 'asc' 
          ? valA - valB 
          : valB - valA;
      }
    });

    return result;
  }, [tickets, activeSearchTerm, statusFilter, priorityFilter, categoryFilter, typeFilter, slaFilter, sourceFilter, sortBy, sortOrder, timeTicker]);

  // Slice paginated tickets
  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedTickets.slice(start, start + itemsPerPage);
  }, [filteredAndSortedTickets, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedTickets.length / itemsPerPage);

  const selectedTicket = useMemo(() => {
    if (!selectedTicketId) return null;
    const coreTkt = tickets.find(t => t.id === selectedTicketId);
    if (!coreTkt) return null;

    const cust = customers.find(c => c.id === coreTkt.customerId);
    return {
      ...coreTkt,
      customerType: coreTkt.customerType || cust?.customerType || 'Domestic',
      alternateMobile: coreTkt.alternateMobile || 'N/A',
      email: coreTkt.email || cust?.email || 'N/A',
      outstandingPayments: cust?.outstandingPayments || 0,
      activeConnection: cust?.status === 'Active' ? 'Active Setup' : 'No Connection / Suspended',
      cylinderDetails: cust?.cylinderSizePreference || 'Standard 20kg',
      refillCount: 8,
      notes: cust?.notes || 'No customer notes saved.'
    };
  }, [tickets, selectedTicketId, customers]);

  // Timeline Notification Simulation
  const pushTimelineAndNotify = (ticket: SupportTicket, action: string, remarks: string) => {
    const updated = tickets.map(t => {
      if (t.id === ticket.id) {
        const timeLog = t.timeline || [];
        const newTimeLog = [
          ...timeLog,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action,
            remarks
          }
        ];
        return { ...t, timeline: newTimeLog, updatedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16) };
      }
      return t;
    });

    setTickets(updated);
    saveSupportTickets(updated);

    // Simulated alerts logs
    const alertUpdated = updated.find(t => t.id === ticket.id);
    if (alertUpdated) {
      const comms = alertUpdated.communicationLog || [];
      const newComms = [
        ...comms,
        {
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          user: "Notification Engine",
          type: "WhatsApp" as const,
          message: `Auto-alert sent: "Ticket ${ticket.id} updated with action '${action}'. Description: ${remarks}"`
        }
      ];
      const secondUpdated = updated.map(t => {
        if (t.id === ticket.id) {
          return { ...t, communicationLog: newComms };
        }
        return t;
      });
      setTickets(secondUpdated);
      saveSupportTickets(secondUpdated);
    }
  };

  // Walk-in Ticket Creation Submission
  const handleSaveTicket = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const targetCust = customers.find(c => c.id === formCustId);
    if (!targetCust) {
      setFormError('Validation Error: Active customer ID not found in database.');
      return;
    }

    if (!formSubject.trim() || !formDescription.trim()) {
      setFormError('Validation Error: Subject and Description are mandatory fields.');
      return;
    }

    // Duplicate prevention checks (check open/assigned/in progress tickets for same customer and category)
    const duplicateExists = tickets.some(t => 
      t.customerId === formCustId && 
      t.category === formCategory && 
      ['Open', 'Assigned', 'In Progress', 'Escalated'].includes(t.status)
    );
    if (duplicateExists) {
      setFormError(`Duplicate Complaint Block: An active support ticket for category '${formCategory}' is already open for this customer.`);
      return;
    }

    const tktId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    
    // SLA deadline duration based on priority
    let durationHrs = 24;
    if (formPriority === 'Emergency') durationHrs = 2;
    else if (formPriority === 'Critical') durationHrs = 4;
    else if (formPriority === 'High') durationHrs = 12;
    else if (formPriority === 'Medium') durationHrs = 24;
    else durationHrs = 48;

    const newTicket: SupportTicket = {
      id: tktId,
      customerId: formCustId,
      customerName: targetCust.name,
      customerPhone: targetCust.phone,
      customerType: targetCust.customerType,
      alternateMobile: formAlternatePhone,
      email: targetCust.email,
      category: formCategory,
      subcategory: formSubcategory || 'General',
      title: formSubject,
      description: formDescription,
      priority: formPriority,
      status: 'Open',
      preferredContactMethod: formPreferredContact,
      slaDeadline: new Date(Date.now() + durationHrs * 60 * 60 * 1000).toISOString(),
      slaBreached: false,
      slaStatus: 'Active',
      escalationLevel: 0,
      createdTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      updatedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      timeline: [
        { 
          user: currentAdmin.name, 
          date: new Date().toISOString().split('T')[0], 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
          action: 'Ticket Created', 
          remarks: `New ${formPriority} priority support ticket logged via Admin Panel. Description: ${formDescription}` 
        }
      ],
      communicationLog: [
        {
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          user: currentAdmin.name,
          type: 'Internal Note',
          message: 'Support ticket successfully registered.'
        }
      ]
    };

    // Auto-assignment for Emergency priorities
    if (formPriority === 'Emergency') {
      const availableTech = engineers.find(eng => eng.status === 'Available');
      if (availableTech) {
        newTicket.status = 'Assigned';
        newTicket.assignedEngineerId = availableTech.id;
        newTicket.assignedEngineerName = availableTech.name;
        newTicket.assignedExecutive = currentAdmin.name;
        newTicket.timeline.push({
          user: "SLA Automator",
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: "Assigned",
          remarks: `Emergency ticket auto-assigned immediately to technician ${availableTech.name}.`
        });
      }
    }

    const updatedList = [newTicket, ...tickets];
    setTickets(updatedList);
    saveSupportTickets(updatedList);

    logAction('Support Desk', 'CREATE_TICKET', `Created support ticket ${tktId} for customer ${targetCust.name}`);
    triggerToast(`Ticket ${tktId} registered successfully!`);
    
    // Simulate notification WhatsApp log
    pushTimelineAndNotify(newTicket, "Notification: Ticket Created", `Hello ${targetCust.name}, support ticket ${tktId} has been registered.`);

    setShowAddTicketModal(false);
  };

  // Assign Ticket Executive / Technician
  const handleAssignTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    const techObj = engineers.find(eng => eng.id === assignTechIdInput);

    const updated = tickets.map(t => {
      if (t.id === selectedTicket.id) {
        const timeLog = t.timeline || [];
        const newTimeLog = [
          ...timeLog,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Assigned',
            remarks: `Assigned support executive ${assignExecInput} and technician ${techObj?.name}`
          }
        ];
        return {
          ...t,
          status: 'Assigned' as const,
          assignedExecutive: assignExecInput,
          assignedEngineerId: assignTechIdInput,
          assignedEngineerName: techObj?.name,
          assignedDate: new Date().toISOString().split('T')[0],
          timeline: newTimeLog,
          updatedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
      }
      return t;
    });

    setTickets(updated);
    saveSupportTickets(updated);
    logAction('Support Desk', 'ASSIGN_TICKET', `Assigned ticket ${selectedTicket.id} to technician ${techObj?.name}`);
    
    const targetTicket = updated.find(t => t.id === selectedTicket.id);
    if (targetTicket) {
      pushTimelineAndNotify(targetTicket, "Notification: Technician Assigned", `Technician ${techObj?.name} has been assigned to inspect complaint ${selectedTicket.id}.`);
    }

    triggerToast("Assignments completed!");
  };

  // Record service visits
  const handleLogServiceVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    const updated = tickets.map(t => {
      if (t.id === selectedTicket.id) {
        const timeLog = t.timeline || [];
        const newTimeLog = [
          ...timeLog,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Visit Completed',
            remarks: `Service visit logged. Technician Notes: ${visitNotesInput}. Work: ${visitWorkInput}. Safety Checks: ${visitSafetyChecksPassed ? 'Passed' : 'Failed'}`
          }
        ];

        return {
          ...t,
          status: 'In Progress' as const,
          serviceVisit: {
            visitDate: visitDateInput,
            visitTime: visitTimeInput,
            technicianName: t.assignedEngineerName || 'Field Representative',
            inspectionNotes: visitNotesInput,
            workPerformed: visitWorkInput,
            partsReplaced: visitPartsInput,
            safetyChecksPassed: visitSafetyChecksPassed,
            customerSignature: visitSignatureInput
          },
          timeline: newTimeLog,
          updatedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
      }
      return t;
    });

    setTickets(updated);
    saveSupportTickets(updated);
    logAction('Support Desk', 'RECORD_SERVICE_VISIT', `Logged technician service visit inspection details for ticket ${selectedTicket.id}`);
    
    const targetTicket = updated.find(t => t.id === selectedTicket.id);
    if (targetTicket) {
      pushTimelineAndNotify(targetTicket, "Notification: Visit Scheduled", `Visit inspection logs resolved on ${visitDateInput}. Safety: ${visitSafetyChecksPassed ? 'Pass' : 'Requires adjustment'}`);
    }

    triggerToast("Service visit logged!");
  };

  // Escalation flow
  const handleEscalateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    const updated = tickets.map(t => {
      if (t.id === selectedTicket.id) {
        const nextEsc = Math.min((t.escalationLevel || 0) + 1, 3);
        const timeLog = t.timeline || [];
        const newTimeLog = [
          ...timeLog,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Escalated',
            remarks: `Ticket escalated to Level ${nextEsc}. Reason: ${escalateReasonInput}. SLA extended by ${extendSlaHours} hours.`
          }
        ];

        // Extend SLA deadline calculations
        const currentDeadline = new Date(t.slaDeadline).getTime();
        const newDeadline = new Date(currentDeadline + extendSlaHours * 60 * 60 * 1000).toISOString();

        return {
          ...t,
          status: 'Escalated' as const,
          escalationLevel: nextEsc,
          escalationReason: escalateReasonInput,
          slaDeadline: newDeadline,
          managerNotified: true,
          timeline: newTimeLog,
          updatedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
      }
      return t;
    });

    setTickets(updated);
    saveSupportTickets(updated);
    logAction('Support Desk', 'ESCALATE_TICKET', `Escalated support ticket ${selectedTicket.id} to level level`);
    
    const targetTicket = updated.find(t => t.id === selectedTicket.id);
    if (targetTicket) {
      pushTimelineAndNotify(targetTicket, "Notification: Ticket Escalated", `Support ticket ${selectedTicket.id} escalated to Level ${targetTicket.escalationLevel}. Extending SLA by ${extendSlaHours} hours.`);
    }

    triggerToast("Ticket escalated to next level manager!");
  };

  // Resolve ticket
  const handleResolveTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    const isSlaBreached = new Date(selectedTicket.slaDeadline).getTime() < Date.now();

    const updated = tickets.map(t => {
      if (t.id === selectedTicket.id) {
        const timeLog = t.timeline || [];
        const newTimeLog = [
          ...timeLog,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Resolved',
            remarks: `Ticket marked as Resolved. Summary: ${resolutionSummaryInput}. Cause: ${resolutionRootCauseInput}`
          }
        ];

        return {
          ...t,
          status: 'Resolved' as const,
          slaBreached: isSlaBreached,
          resolutionNotes: resolutionSummaryInput,
          resolvedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          resolutionDetails: {
            summary: resolutionSummaryInput,
            rootCause: resolutionRootCauseInput,
            correctiveAction: resolutionCorrectiveInput,
            preventiveAction: resolutionPreventiveInput,
            resolvedBy: currentAdmin.name,
            resolvedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            customerConfirmed: true
          },
          timeline: newTimeLog,
          updatedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
      }
      return t;
    });

    setTickets(updated);
    saveSupportTickets(updated);
    adminApi.updateSupportTicket(selectedTicket.id, { status: 'RESOLVED', resolutionNotes: resolutionSummaryInput }).catch(() => {});
    logAction('Support Desk', 'RESOLVE_TICKET', `Resolved support ticket ${selectedTicket.id}`);
    
    const targetTicket = updated.find(t => t.id === selectedTicket.id);
    if (targetTicket) {
      pushTimelineAndNotify(targetTicket, "Notification: Ticket Resolved", `Support ticket ${selectedTicket.id} resolved. Summary: ${resolutionSummaryInput}`);
    }

    triggerToast("Ticket resolved!");
  };

  // Close ticket with CSAT feedback collection
  const handleCloseTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    const updated = tickets.map(t => {
      if (t.id === selectedTicket.id) {
        const timeLog = t.timeline || [];
        const newTimeLog = [
          ...timeLog,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Closed',
            remarks: `Ticket Closed. CSAT Rating: ${feedServiceRating}/5. Feedback comment: ${feedComment}`
          }
        ];

        return {
          ...t,
          status: 'Closed' as const,
          customerFeedback: {
            rating: feedServiceRating,
            technicianRating: feedTechnicianRating,
            comment: feedComment,
            wouldRecommend: feedRecommend
          },
          timeline: newTimeLog,
          updatedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
      }
      return t;
    });

    setTickets(updated);
    saveSupportTickets(updated);
    logAction('Support Desk', 'CLOSE_TICKET', `Closed support ticket ${selectedTicket.id} with satisfaction feedback.`);
    
    const targetTicket = updated.find(t => t.id === selectedTicket.id);
    if (targetTicket) {
      pushTimelineAndNotify(targetTicket, "Notification: Ticket Closed", `Your ticket ${selectedTicket.id} is closed. Thank you for rating our service.`);
    }

    triggerToast("Ticket closed successfully!");
  };

  // Reopen resolved/closed ticket
  const handleReopenTicket = () => {
    if (!selectedTicket) return;
    if (!confirm(`Are you sure you want to reopen ticket ${selectedTicket.id}?`)) return;

    const updated = tickets.map(t => {
      if (t.id === selectedTicket.id) {
        const timeLog = t.timeline || [];
        const newTimeLog = [
          ...timeLog,
          {
            user: currentAdmin.name,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: 'Reopened',
            remarks: "Ticket reopened by support operator."
          }
        ];
        return {
          ...t,
          status: 'Reopened' as const,
          timeline: newTimeLog,
          updatedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
      }
      return t;
    });

    setTickets(updated);
    saveSupportTickets(updated);
    logAction('Support Desk', 'REOPEN_TICKET', `Reopened support ticket ${selectedTicket.id}`);
    triggerToast("Ticket status reopened!", "success");
  };

  // Delete ticket override
  const handleDeleteTicket = (ticket: SupportTicket) => {
    if (!confirm(`CAUTION: Are you absolutely sure you want to delete support ticket ${ticket.id}?`)) return;

    const updated = tickets.filter(t => t.id !== ticket.id);
    setTickets(updated);
    saveSupportTickets(updated);
    logAction('Support Desk', 'DELETE_TICKET', `Deleted support ticket ${ticket.id}`);
    triggerToast("Ticket permanently deleted.", "error");
    setSelectedTicketId(null);
  };

  // Add simulated attachment
  const handleAddAttachment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !attachmentNameInput.trim()) return;

    const updated = tickets.map(t => {
      if (t.id === selectedTicket.id) {
        const fileList = t.attachments || [];
        const newFileList = [
          ...fileList,
          {
            name: attachmentNameInput,
            type: attachmentTypeInput,
            url: "#",
            uploadedAt: new Date().toISOString().split('T')[0]
          }
        ];
        const timelineList = t.timeline || [];
        timelineList.push({
          user: currentAdmin.name,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'Updated',
          remarks: `Uploaded attachment file: ${attachmentNameInput} (${attachmentTypeInput})`
        });
        return { ...t, attachments: newFileList, timeline: timelineList };
      }
      return t;
    });

    setTickets(updated);
    saveSupportTickets(updated);
    triggerToast("Attachment uploaded!");
    setAttachmentNameInput('');
  };

  // Record manual communication log message
  const handleAddCommLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !commMsgInput.trim()) return;

    const updated = tickets.map(t => {
      if (t.id === selectedTicket.id) {
        const logList = t.communicationLog || [];
        const newLogList = [
          ...logList,
          {
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            user: currentAdmin.name,
            type: commTypeInput,
            message: commMsgInput
          }
        ];
        return { ...t, communicationLog: newLogList };
      }
      return t;
    });

    setTickets(updated);
    saveSupportTickets(updated);
    triggerToast("Communication log updated!");
    setCommMsgInput('');
  };

  // Roster Management - Add service engineer
  const handleSaveEngineer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!engName.trim() || !engPhone.trim()) return;

    const newEng: ServiceEngineer = {
      id: `ENG-${Math.floor(800 + Math.random() * 100)}`,
      name: engName,
      phone: engPhone,
      email: engEmail,
      specialty: engSpecialty,
      status: 'Available',
      rating: 5.0
    };

    const updated = [...engineers, newEng];
    setEngineers(updated);
    saveServiceEngineers(updated);
    logAction('Support Desk', 'CREATE_ENGINEER', `Added technician ${engName} to available roster specialty`);
    
    triggerToast("Service technician added to active roster!");
    setShowAddEngineerModal(false);
  };

  // EXPORTS
  const handleExportCSV = () => {
    let headers = 'Ticket ID,Customer Name,Type,Category,Priority,Status,Created Date,SLA Status\n';
    let rows = filteredAndSortedTickets.map(t => 
      `"${t.id}","${t.customerName}","${t.customerType}","${t.category}","${t.priority}","${t.status}","${t.createdTimestamp}","${t.derivedBreached ? 'Breached' : 'Active'}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `tickets_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('Support Desk', 'EXPORT_CSV', 'Exported support tickets grid to CSV sheet');
  };

  const handleExportExcel = () => {
    let tabSeparated = 'Ticket Number\tCustomer Name\tCustomer Type\tCategory\tPriority\tStatus\tCreated Timestamp\tSLA Breach Status\n';
    filteredAndSortedTickets.forEach(t => {
      tabSeparated += `${t.id}\t${t.customerName}\t${t.customerType}\t${t.category}\t${t.priority}\t${t.status}\t${t.createdTimestamp}\t${t.derivedBreached ? 'Breached' : 'Active'}\n`;
    });

    const blob = new Blob([tabSeparated], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `tickets_export_${new Date().toISOString().split('T')[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logAction('Support Desk', 'EXPORT_EXCEL', 'Exported tickets matrix to XLS spreadsheet');
  };

  const handlePrintTicket = () => {
    if (!selectedTicket) return;
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Aazhyorin Cleantech Hub", 20, 20);
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("Customer Support Service Report", 20, 30);
    doc.line(20, 35, 190, 35);

    doc.setFont("helvetica", "bold");
    doc.text("Ticket Specifications:", 20, 45);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Ticket Number: ${selectedTicket.id}`, 20, 55);
    doc.text(`Complaint Date: ${selectedTicket.createdTimestamp}`, 20, 63);
    doc.text(`Category: ${selectedTicket.category}`, 20, 71);
    doc.text(`Priority Level: ${selectedTicket.priority}`, 20, 79);
    doc.text(`Current Status: ${selectedTicket.status}`, 20, 87);

    doc.setFont("helvetica", "bold");
    doc.text("Customer Details:", 20, 105);
    doc.setFont("helvetica", "normal");
    doc.text(`Customer ID: ${selectedTicket.customerId}`, 20, 115);
    doc.text(`Customer Name: ${selectedTicket.customerName} (${selectedTicket.customerType})`, 20, 123);
    doc.text(`Mobile Phone: ${selectedTicket.customerPhone}`, 20, 131);
    doc.text(`Subject: ${selectedTicket.title}`, 20, 139);

    doc.text("Description:", 20, 155);
    doc.text(doc.splitTextToSize(selectedTicket.description, 160), 20, 163);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.text(`Generated on: ${new Date().toLocaleString()} | Dispatch operator: ${currentAdmin.name}`, 20, 260);

    doc.save(`ticket_report_${selectedTicket.id}.pdf`);
    logAction('Support Desk', 'PRINT_TICKET', `Downloaded printable ticket sheet PDF for complaint ${selectedTicket.id}`);
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  const handleOpenAdd = () => {
    setFormCustId('');
    setFormCategory('General Inquiry');
    setFormSubcategory('');
    setFormSubject('');
    setFormDescription('');
    setFormPriority('Medium');
    setFormAlternatePhone('');
    setFormPreferredContact('Call');
    setFormError(null);
    setShowAddTicketModal(true);
  };

  const getPriorityBadge = (prio: SupportTicket['priority']) => {
    switch (prio) {
      case 'Emergency':
        return 'bg-rose-50 text-rose-800 border-rose-250 animate-pulse';
      case 'Critical':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'High':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Medium':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-50 text-slate-650 border-slate-200';
    }
  };

  const getStatusBadge = (stat: SupportTicket['status']) => {
    switch (stat) {
      case 'Resolved':
      case 'Closed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-250';
      case 'Open':
      case 'Reopened':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Assigned':
      case 'In Progress':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Escalated':
        return 'bg-rose-50 text-rose-700 border-rose-200 font-bold';
      default:
        return 'bg-slate-50 text-slate-655 border-slate-200';
    }
  };

  return (
    <div className={`p-6 space-y-6 rounded-3xl transition-all duration-300 font-sans ${
      isDarkMode ? 'bg-[#0B0F19] text-slate-350 min-h-screen border border-slate-800' : 'bg-slate-50 text-slate-600'
    }`}>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-4 py-3.5 rounded-2xl flex items-center gap-2.5 shadow-lg border text-[11px] font-bold animate-bounce-slow ${
          toast.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <Check className="h-4 w-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* HEADER CONTROL */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-slate-200/60 dark:border-slate-800">
        <div>
          <h2 className={`text-xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            Support Desk & Complaints Console
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
            Register complaints, configure engineer rosters, escalate emergency calls, track SLAs, and log on-site visits.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {selectedTicketId && (
            <button
              onClick={() => setSelectedTicketId(null)}
              className={`px-3 py-2 rounded-xl border font-bold text-[10px] flex items-center gap-2 transition-all ${
                isDarkMode ? 'border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Back to Tickets</span>
            </button>
          )}


          {!selectedTicketId && (
            <>
              <button
                onClick={() => setShowAddEngineerModal(true)}
                className={`px-3.5 py-2.5 rounded-xl border font-bold text-[10px] flex items-center gap-1.5 transition-all ${
                  isDarkMode ? 'border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-200' : 'border-slate-250 bg-white hover:bg-slate-50 text-slate-750'
                }`}
              >
                <Plus className="h-4 w-4 text-[#16A34A]" />
                <span>Add Roster Tech</span>
              </button>

              <button
                onClick={handleOpenAdd}
                className="bg-[#16A34A] hover:bg-[#15803d] text-white px-4 py-2.5 rounded-xl font-bold text-[10px] flex items-center justify-center gap-2 shadow-md transition-all w-full sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                <span>New Ticket</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* MODULE MAIN NAVIGATION TABS */}
      {!selectedTicketId && (
        <div className="flex border-b border-slate-200/60 dark:border-slate-800 pb-px">
          {(['tickets', 'roster', 'reports'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => {
                setViewTab(tab);
                setCurrentPage(1);
              }}
              className={`px-5 py-3 border-b-2 font-bold text-[11px] capitalize tracking-wide transition-all ${
                viewTab === tab 
                  ? 'border-[#16A34A] text-[#16A34A] font-extrabold' 
                  : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-400 hover:text-slate-655'
              }`}
            >
              {tab === 'tickets' ? 'Tickets Directory' : tab === 'roster' ? 'Engineers Roster' : 'Complaints Analytics'}
            </button>
          ))}
        </div>
      )}

      {/* RENDER ACTIVE SCREEN */}
      {selectedTicket ? (
        // ==========================================
        // TICKET DETAILS SIDECAR VIEW
        // ==========================================
        <div className="space-y-6 animate-fade-in">
          
          {/* PROFILE SUMMARY BAR */}
          <div className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl flex items-center justify-center bg-green-50 text-[#16A34A]">
                <LifeBuoy className="h-8 w-8 animate-spin-slow" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Ticket {selectedTicket.id}: {selectedTicket.title}
                  </h3>
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                    selectedTicket.customerType === 'Commercial' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-green-50 text-[#16A34A] border-green-200'
                  }`}>
                    {selectedTicket.customerType}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1 font-mono font-bold">
                  Cust ID: {selectedTicket.customerId} | Name: {selectedTicket.customerName} | Phone: {selectedTicket.customerPhone}
                </span>
                <span className="text-[10px] text-indigo-650 font-bold block mt-0.5">
                  Category: {selectedTicket.category} / {selectedTicket.subcategory || 'General'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <SourceBadge source={selectedTicket.source} />
              <span className={`px-3 py-1.5 rounded-full border text-[10px] font-bold ${getStatusBadge(selectedTicket.status)}`}>
                State: {selectedTicket.status}
              </span>
              <span className={`px-3 py-1.5 rounded-full border text-[10px] font-bold ${getPriorityBadge(selectedTicket.priority)}`}>
                Priority: {selectedTicket.priority}
              </span>
              
              <button
                onClick={handlePrintTicket}
                className={`px-3 py-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                  isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Service Report</span>
              </button>
            </div>
          </div>

          {/* SIDE DETAILS VIEW NAVIGATION */}
          <div className="flex border-b border-slate-200/60 dark:border-slate-800 overflow-x-auto pb-px">
            {(['details', 'customer', 'assignment', 'visit', 'escalation', 'resolution', 'attachments', 'timeline', 'communication'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveDetailsTab(tab)}
                className={`px-5 py-3.5 border-b-2 font-bold text-[11px] capitalize tracking-wide transition-all shrink-0 ${
                  activeDetailsTab === tab 
                    ? 'border-[#16A34A] text-[#16A34A] font-extrabold' 
                    : isDarkMode ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-400 hover:text-slate-655'
                }`}
              >
                {tab === 'communication' ? 'Comms Log' : tab}
              </button>
            ))}
          </div>

          {/* SIDECAR DETAILED TABS CONTENT PANEL */}
          <div className={`p-6 rounded-2xl border shadow-sm min-h-[300px] ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            {/* DETAILS TAB */}
            {activeDetailsTab === 'details' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-semibold">
                
                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                    Complaint parameters
                  </span>
                  
                  <div className="grid grid-cols-2 gap-y-3 text-slate-655 dark:text-slate-350">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Ticket number</span>
                      <span className="font-mono text-[10px] text-slate-500 font-bold">{selectedTicket.id}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">File date</span>
                      <span>{selectedTicket.createdTimestamp}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Priority level</span>
                      <span className="font-bold">{selectedTicket.priority}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Preferred contact method</span>
                      <span>{selectedTicket.preferredContactMethod || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Last Updated</span>
                      <span>{selectedTicket.updatedTimestamp}</span>
                    </div>
                    {selectedTicket.alternateMobile && (
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">Alt Mobile Phone</span>
                        <span>{selectedTicket.alternateMobile}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-1">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                      SLA countdown clock
                    </span>
                    <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                      selectedTicket.derivedBreached ? 'bg-rose-50 text-rose-700' : 'bg-green-50 text-[#16A34A]'
                    }`}>
                      {selectedTicket.derivedBreached ? 'Breached' : 'Active'}
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl border flex items-center gap-3.5 ${
                    selectedTicket.derivedBreached ? 'bg-rose-50/20 border-rose-100' : 'bg-slate-50 dark:bg-slate-850 border-slate-150 dark:border-slate-800'
                  }`}>
                    <Clock className={`h-5 w-5 ${selectedTicket.derivedBreached ? 'text-rose-500 animate-bounce' : 'text-indigo-600'}`} />
                    <div>
                      <span className="text-slate-400 text-[9px] block">REMAINING RESOLUTION SLA</span>
                      <span className={`text-[12px] font-black block mt-0.5 ${selectedTicket.derivedBreached ? 'text-rose-600' : 'text-slate-800 dark:text-white'}`}>
                        {getSlaDeadlineText(selectedTicket)}
                      </span>
                      <span className="text-[8px] text-slate-450 block mt-0.5">Deadline: {selectedTicket.slaDeadline ? selectedTicket.slaDeadline.substring(0,16).replace('T', ' ') : 'N/A'}</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className="text-slate-400 block text-[9px] uppercase font-bold">Complaint description *</span>
                    <p className={`text-[11px] font-medium leading-relaxed mt-1.5 p-3 rounded-xl border ${
                      isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-655'
                    }`}>
                      {selectedTicket.description}
                    </p>
                  </div>
                </div>

              </div>
            )}

            {/* CUSTOMER CONTEXT TAB */}
            {activeDetailsTab === 'customer' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Customer account parameters & outstanding histories
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">CONNECTION setup</span>
                    <span className="text-base font-black mt-1 block text-emerald-600">{selectedTicket.activeConnection}</span>
                  </div>
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">CYLINDER ASSIGNED</span>
                    <span className="text-base font-black mt-1 block">{selectedTicket.cylinderDetails}</span>
                  </div>
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">REFILL SWAPS COUNT</span>
                    <span className="text-base font-black mt-1 block text-indigo-600">{selectedTicket.refillCount} refills</span>
                  </div>
                  <div className={`p-4 rounded-xl border text-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100 bg-slate-50'}`}>
                    <span className="text-slate-400 text-[9px] block">OUTSTANDING BALANCE</span>
                    <span className={`text-base font-black mt-1 block ${selectedTicket.outstandingPayments > 0 ? 'text-rose-600 animate-pulse' : 'text-slate-700 dark:text-slate-300'}`}>
                      Rs. {selectedTicket.outstandingPayments}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Admin customer notes</span>
                  <p className="text-[10px] font-medium text-slate-500 mt-1 italic">
                    "{selectedTicket.notes}"
                  </p>
                </div>

              </div>
            )}

            {/* ASSIGNMENTS TAB */}
            {activeDetailsTab === 'assignment' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Technician scheduling & executive assignments
                </span>

                <form onSubmit={handleAssignTicket} className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                  
                  <div className="space-y-2">
                    <label className="text-slate-500">Support Executive Assigned</label>
                    <input
                      type="text"
                      value={assignExecInput}
                      onChange={(e) => setAssignExecInput(e.target.value)}
                      placeholder="Executive name"
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-slate-500">Roster Service Technician (Specialty matched)</label>
                    <select
                      value={assignTechIdInput}
                      onChange={(e) => setAssignTechIdInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {engineers.map(eng => (
                        <option key={eng.id} value={eng.id}>
                          {eng.name} ({eng.specialty} - {eng.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={['Resolved', 'Closed'].includes(selectedTicket.status)}
                      className="w-full py-2 bg-indigo-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all"
                    >
                      Save Scheduling assignments
                    </button>
                  </div>

                </form>

                <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-400 block text-[9px]">ASSIGNED EXECUTIVE</span>
                    <span className="text-[12px] font-bold">{selectedTicket.assignedExecutive || 'Unassigned'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px]">ASSIGNED SERVICE TECHNICIAN</span>
                    <span className="text-[12px] font-bold">{selectedTicket.assignedEngineerName || 'Unassigned'}</span>
                  </div>
                </div>

              </div>
            )}

            {/* SERVICE VISIT LOG TAB */}
            {activeDetailsTab === 'visit' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Technician on-site inspection visit logs
                </span>

                <form onSubmit={handleLogServiceVisit} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  
                  <div className="space-y-1.5">
                    <label className="text-slate-500">Visit Date *</label>
                    <input
                      type="date"
                      required
                      value={visitDateInput}
                      onChange={(e) => setVisitDateInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Visit Time Slot</label>
                    <input
                      type="text"
                      value={visitTimeInput}
                      onChange={(e) => setVisitTimeInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Parts Replaced (if any)</label>
                    <input
                      type="text"
                      placeholder="e.g. Regulator o-ring, burner cap"
                      value={visitPartsInput}
                      onChange={(e) => setVisitPartsInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-slate-500">Visit Inspection details & work performed *</label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Provide safety check logs and troubleshooting descriptions..."
                      value={visitNotesInput}
                      onChange={(e) => setVisitNotesInput(e.target.value)}
                      className={`w-full p-2.5 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-4">
                    <label className="text-slate-500 block">Checklist Safety Swaps check</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="safetyCheck"
                        checked={visitSafetyChecksPassed}
                        onChange={(e) => setVisitSafetyChecksPassed(e.target.checked)}
                        className="h-4 w-4 text-[#16A34A] focus:ring-green-500 rounded"
                      />
                      <label htmlFor="safetyCheck" className="text-slate-700 dark:text-slate-300 font-bold">
                        Swapped lines passed leakage test
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Customer Signature (Write Full Name) *</label>
                    <input
                      type="text"
                      required
                      placeholder="Customer signature verification"
                      value={visitSignatureInput}
                      onChange={(e) => setVisitSignatureInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="md:col-span-2 flex items-end">
                    <button
                      type="submit"
                      disabled={['Resolved', 'Closed'].includes(selectedTicket.status)}
                      className="w-full py-2.5 bg-emerald-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-all"
                    >
                      Save Visit Inspection Report
                    </button>
                  </div>

                </form>

                {selectedTicket.serviceVisit && (
                  <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800 space-y-2 text-[10px]">
                    <span className="text-[9px] uppercase text-slate-400 font-extrabold">Visit Record Saved</span>
                    <div className="grid grid-cols-2 gap-y-2">
                      <div>Date: {selectedTicket.serviceVisit.visitDate} ({selectedTicket.serviceVisit.visitTime})</div>
                      <div>Technician: {selectedTicket.serviceVisit.technicianName}</div>
                      <div>Safety check: {selectedTicket.serviceVisit.safetyChecksPassed ? 'Passed' : 'Failed'}</div>
                      <div>Swapped parts: {selectedTicket.serviceVisit.partsReplaced || 'None'}</div>
                      <div className="col-span-2">Notes: {selectedTicket.serviceVisit.inspectionNotes}</div>
                      <div className="col-span-2 italic">Client verify: "{selectedTicket.serviceVisit.customerSignature}"</div>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* ESCALATION PANEL TAB */}
            {activeDetailsTab === 'escalation' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Managerial escalations & SLA override
                </span>

                <form onSubmit={handleEscalateTicket} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  
                  <div className="space-y-1.5">
                    <label className="text-slate-500">Extend SLA Deadline (Hours)</label>
                    <select
                      value={extendSlaHours}
                      onChange={(e) => setExtendSlaHours(Number(e.target.value))}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <option value={4}>4 Hours extension</option>
                      <option value={12}>12 Hours extension</option>
                      <option value={24}>24 Hours extension</option>
                      <option value={48}>48 Hours extension</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-slate-500">Escalation Reason *</label>
                    <input
                      type="text"
                      required
                      placeholder="Why is this ticket being escalated?"
                      value={escalateReasonInput}
                      onChange={(e) => setEscalateReasonInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="md:col-span-3 flex items-end">
                    <button
                      type="submit"
                      disabled={['Resolved', 'Closed'].includes(selectedTicket.status)}
                      className="w-full py-2.5 bg-rose-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-rose-700 text-white font-bold rounded-xl shadow-sm transition-all"
                    >
                      Escalate to Level {(selectedTicket.escalationLevel || 0) + 1} Manager
                    </button>
                  </div>

                </form>

                <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-400 block text-[9px]">ESCALATION LEVEL</span>
                    <span className="text-[12px] font-bold text-rose-600">Level {selectedTicket.escalationLevel || 0}</span>
                  </div>
                  {selectedTicket.escalationReason && (
                    <div>
                      <span className="text-slate-400 block text-[9px]">LAST ESCALATION REASON</span>
                      <span className="text-[12px] font-bold">{selectedTicket.escalationReason}</span>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* RESOLUTION & FEEDBACK TAB */}
            {activeDetailsTab === 'resolution' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Ticket resolution report
                </span>

                {selectedTicket.status !== 'Resolved' && selectedTicket.status !== 'Closed' ? (
                  <form onSubmit={handleResolveTicket} className="space-y-4 text-xs">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-slate-500">Root Cause *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Loose kitchen safety nozzle o-ring"
                          value={resolutionRootCauseInput}
                          onChange={(e) => setResolutionRootCauseInput(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-slate-500">Corrective Action Taken *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Swapped o-ring and safety check tested"
                          value={resolutionCorrectiveInput}
                          onChange={(e) => setResolutionCorrectiveInput(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-slate-500">Preventive Action Plan</label>
                        <input
                          type="text"
                          placeholder="e.g. Routine safety inspections"
                          value={resolutionPreventiveInput}
                          onChange={(e) => setResolutionPreventiveInput(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-slate-500">Resolution Summary *</label>
                        <input
                          type="text"
                          required
                          placeholder="Summary text..."
                          value={resolutionSummaryInput}
                          onChange={(e) => setResolutionSummaryInput(e.target.value)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-all"
                      >
                        Submit Ticket Resolution
                      </button>
                    </div>

                  </form>
                ) : selectedTicket.status === 'Resolved' ? (
                  <form onSubmit={handleCloseTicket} className="space-y-4 text-xs border border-dashed p-4 rounded-xl">
                    <span className="text-[#16A34A] text-[10px] font-black uppercase tracking-wider block">
                      Collect Customer feedback satisfaction rating to close ticket
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-slate-500">Service Rating (1-5) *</label>
                        <input
                          type="number"
                          required
                          min={1}
                          max={5}
                          value={feedServiceRating}
                          onChange={(e) => setFeedServiceRating(Number(e.target.value))}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-slate-500">Technician Rating (1-5) *</label>
                        <input
                          type="number"
                          required
                          min={1}
                          max={5}
                          value={feedTechnicianRating}
                          onChange={(e) => setFeedTechnicianRating(Number(e.target.value))}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-slate-500">Would Recommend?</label>
                        <select
                          value={feedRecommend}
                          onChange={(e) => setFeedRecommend(e.target.value as any)}
                          className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Customer feedback comments</label>
                      <textarea
                        rows={2}
                        value={feedComment}
                        onChange={(e) => setFeedComment(e.target.value)}
                        placeholder="Customer rating comment description..."
                        className={`w-full p-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                        }`}
                      />
                    </div>

                    <div className="pt-2 flex justify-between items-center">
                      <button
                        type="button"
                        onClick={handleReopenTicket}
                        className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl font-bold"
                      >
                        Reopen Ticket
                      </button>

                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-all"
                      >
                        Confirm Feedback & Close Ticket
                      </button>
                    </div>

                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-xl border">
                      <span className="text-[9px] uppercase text-slate-400 font-extrabold">CSAT FEEDBACK COLLECTED</span>
                      <div className="grid grid-cols-2 gap-y-2 mt-2 text-[10px]">
                        <div>Service Rating: {selectedTicket.customerFeedback?.rating} / 5</div>
                        <div>Technician Rating: {selectedTicket.customerFeedback?.technicianRating || '5'} / 5</div>
                        <div>Recommend: {selectedTicket.customerFeedback?.wouldRecommend || 'Yes'}</div>
                        <div className="col-span-2">Comment: "{selectedTicket.customerFeedback?.comment || 'None'}"</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleReopenTicket}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-[10px]"
                    >
                      Reopen Closed Ticket
                    </button>
                  </div>
                )}

              </div>
            )}

            {/* ATTACHMENTS TAB */}
            {activeDetailsTab === 'attachments' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Ticket file attachments & inspection media
                </span>

                <form onSubmit={handleAddAttachment} className="flex flex-col sm:flex-row items-end gap-3 text-xs">
                  <div className="flex-1 space-y-1.5">
                    <label className="text-slate-500">Attachment File Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kitchen_leakage_valve.jpg"
                      value={attachmentNameInput}
                      onChange={(e) => setAttachmentNameInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Type</label>
                    <select
                      value={attachmentTypeInput}
                      onChange={(e) => setAttachmentTypeInput(e.target.value as any)}
                      className={`px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                      }`}
                    >
                      <option value="Image">Image</option>
                      <option value="Video">Video</option>
                      <option value="Audio">Audio</option>
                      <option value="Document">Document</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#16A34A] hover:bg-green-700 text-white font-bold rounded-xl"
                  >
                    Upload File
                  </button>
                </form>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200/60 dark:border-slate-800">
                  {selectedTicket.attachments && selectedTicket.attachments.length > 0 ? (
                    selectedTicket.attachments.map((file, idx) => (
                      <div key={idx} className={`p-3 rounded-xl border text-center relative ${
                        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <Paperclip className="h-5 w-5 text-indigo-650 mx-auto" />
                        <span className="text-[10px] block mt-1 truncate">{file.name}</span>
                        <span className="text-[8px] text-slate-450 block uppercase mt-0.5">{file.type}</span>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-4 text-center py-6 text-slate-450">
                      No files attached.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TIMELINE TAB */}
            {activeDetailsTab === 'timeline' && (
              <div className="space-y-6">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Ticket workflow timeline audit logs
                </span>

                <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-3.5 space-y-6 font-semibold">
                  {selectedTicket.timeline && selectedTicket.timeline.length > 0 ? (
                    selectedTicket.timeline.map((log, idx) => (
                      <div key={idx} className="relative">
                        
                        <div className="absolute left-[-31.5px] top-0 bg-[#16A34A] text-white p-1 rounded-full border-4 border-white dark:border-[#151D30]">
                          <Clock className="h-3 w-3" />
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`font-bold text-[11px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                              {log.action}
                            </span>
                            <span className="text-slate-400 text-[9px]">
                              {log.date} at {log.time}
                            </span>
                          </div>
                          <p className={`text-[10px] mt-1 font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            {log.remarks || 'Workflow action logged.'}
                          </p>
                          <span className="text-[9px] text-[#16A34A] font-bold block mt-0.5">
                            Operator: {log.user}
                          </span>
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-slate-400">
                      No workflow timeline logged.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* COMMUNICATION TAB */}
            {activeDetailsTab === 'communication' && (
              <div className="space-y-6 font-semibold">
                
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block border-b pb-1">
                  Internal notes & Client notifications timeline
                </span>

                <form onSubmit={handleAddCommLog} className="flex flex-col sm:flex-row items-end gap-3 text-xs">
                  <div className="flex-1 space-y-1.5">
                    <label className="text-slate-500">Log Message *</label>
                    <input
                      type="text"
                      required
                      placeholder="Type email content, phone notes, or internal updates..."
                      value={commMsgInput}
                      onChange={(e) => setCommMsgInput(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-500">Log Type</label>
                    <select
                      value={commTypeInput}
                      onChange={(e) => setCommTypeInput(e.target.value as any)}
                      className={`px-3 py-2 border rounded-xl focus:outline-none ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                      }`}
                    >
                      <option value="Internal Note">Internal Note</option>
                      <option value="Call">Call</option>
                      <option value="SMS">SMS</option>
                      <option value="Email">Email</option>
                      <option value="WhatsApp">WhatsApp</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl"
                  >
                    Save Log
                  </button>
                </form>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {selectedTicket.communicationLog && selectedTicket.communicationLog.length > 0 ? (
                    selectedTicket.communicationLog.map((log, idx) => (
                      <div 
                        key={idx}
                        className={`p-4 rounded-xl border ${
                          isDarkMode ? 'border-slate-850 bg-slate-850/50' : 'border-slate-100 bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-[#16A34A] font-extrabold">{log.type}</span>
                          <span className="text-[9px] text-slate-450">{log.date} at {log.time}</span>
                        </div>
                        <p className={`text-[10px] mt-2 leading-relaxed ${isDarkMode ? 'text-slate-350' : 'text-slate-655'}`}>
                          {log.message}
                        </p>
                        <span className="text-[9px] text-slate-400 block mt-1 font-bold">Author: {log.user}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-400">
                      No communications recorded.
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>

        </div>
      ) : (
        // ==========================================
        // MAIN TICKETS DIRECTORY OR ROSTER OR ANALYTICS
        // ==========================================
        <div className="space-y-6">
          
          {viewTab === 'tickets' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* METRIC TILES */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-8 gap-3.5">
                {[
                  { label: "TOTAL TICKETS", val: stats.total, color: "text-slate-900 dark:text-white" },
                  { label: "OPEN COMPLAINTS", val: stats.open, color: "text-blue-600 dark:text-blue-400" },
                  { label: "IN PROGRESS", val: stats.inProgress, color: "text-indigo-600 dark:text-indigo-400" },
                  { label: "PENDING CLIENT", val: stats.pendingCustomer, color: "text-amber-600 dark:text-amber-400" },
                  { label: "ESCALATIONS", val: stats.escalated, color: "text-rose-600 dark:text-rose-400 animate-pulse" },
                  { label: "RESOLVED TODAY", val: stats.resolvedToday, color: "text-emerald-600 dark:text-emerald-400" },
                  { label: "CLOSED TICKETS", val: stats.closed, color: "text-slate-700 dark:text-slate-300" },
                  { label: "CSAT AVERAGE", val: `${stats.avgCsat}★`, color: "text-amber-500 font-bold" }
                ].map((t, idx) => (
                  <div key={idx} className={`p-3.5 rounded-2xl border shadow-sm font-semibold flex flex-col justify-between ${
                    isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <span className="text-slate-600 dark:text-slate-300 text-[9px] font-bold block">{t.label}</span>
                    <span className={`text-base font-black mt-1 block ${t.color}`}>{t.val}</span>
                  </div>
                ))}
              </div>

              {/* SEARCH & FILTERS CONTROL BAR */}
              <div className={`p-4 rounded-2xl border shadow-sm ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="text-[10px] font-extrabold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-3">
                  Live Ticket Search & Advanced filter board
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  <div className="relative group col-span-1 sm:col-span-2">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-450 group-focus-within:text-[#16A34A]">
                      <Search className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Query Ticket ID, Subject title, client name..."
                      value={localSearch}
                      onChange={(e) => {
                        setLocalSearch(e.target.value);
                        setCurrentPage(1);
                      }}
                      className={`w-full pl-8.5 pr-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-semibold ${
                        isDarkMode ? 'bg-slate-850 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="All">All Ticket States</option>
                    <option value="Open">Open</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Waiting for Customer">Waiting for Customer</option>
                    <option value="Waiting for Parts">Waiting for Parts</option>
                    <option value="Escalated">Escalated</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                    <option value="Reopened">Reopened</option>
                  </select>

                  <select
                    value={sourceFilter}
                    onChange={(e) => {
                      setSourceFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="All">All Applied Sources</option>
                    <option value="Website">Website</option>
                    <option value="Mobile App">Mobile App</option>
                  </select>

                  <select
                    value={priorityFilter}
                    onChange={(e) => {
                      setPriorityFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="All Priorities">All Priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                    <option value="Emergency">Emergency</option>
                  </select>

                  <select
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-[#16A34A] transition-all font-bold text-xs ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="All">All Categories</option>
                    <option value="Gas Leakage">Gas Leakage</option>
                    <option value="Cylinder Leakage">Cylinder Leakage</option>
                    <option value="Late Delivery">Late Delivery</option>
                    <option value="Damaged Cylinder">Damaged Cylinder</option>
                    <option value="Billing Issue">Billing Issue</option>
                    <option value="Technical Support">Technical Support</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                {/* Batch Actions & SLA status */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-800">
                  <div className="flex items-center gap-2 font-bold text-[10px]">
                    <span className="text-slate-600 dark:text-slate-300 font-bold">SLA Breach checks:</span>
                    <select
                      value={slaFilter}
                      onChange={(e) => {
                        setSlaFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                      className={`px-2.5 py-1.5 border rounded-xl ${
                        isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-250 text-slate-750'
                      }`}
                    >
                      <option value="All">All SLAs</option>
                      <option value="Active">Active SLAs</option>
                      <option value="Breached">Breached SLAs</option>
                    </select>

                    <span className="text-slate-600 dark:text-slate-300 ml-2 font-bold">Client types:</span>
                    <select
                      value={typeFilter}
                      onChange={(e) => {
                        setTypeFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                      className={`px-2.5 py-1.5 border rounded-xl ${
                        isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-250 text-slate-750'
                      }`}
                    >
                      <option value="All">All Customers</option>
                      <option value="Domestic">Domestic Only</option>
                      <option value="Commercial">Commercial Only</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleExportCSV}
                      className={`px-3 py-1.5 border rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                        isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Download className="h-3 w-3" />
                      <span>CSV Export</span>
                    </button>

                    <button
                      onClick={handleExportExcel}
                      className={`px-3 py-1.5 border rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                        isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-250 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <FileSpreadsheet className="h-3 w-3" />
                      <span>XLS Export</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* SUPPORT TICKETS DATA TABLE */}
              <div className={`rounded-2xl border shadow-sm overflow-hidden ${
                isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left min-w-[1200px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase text-[9px] tracking-wider bg-slate-100/80 dark:bg-slate-800/80">
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('id')}>Ticket ID</th>
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('createdTimestamp')}>Created Date</th>
                        <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('customerName')}>Customer</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Priority</th>
                        <th className="px-6 py-4">Technician</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Applied From</th>
                        <th className="px-6 py-4">SLA Countdown</th>
                        <th className="px-6 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-[11px]">
                      {paginatedTickets.length > 0 ? (
                        paginatedTickets.map(t => (
                          <tr key={t.id} className={`hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors ${
                            isDarkMode ? 'text-slate-350' : 'text-slate-655'
                          }`}>
                            
                            <td className="px-6 py-3.5 font-mono font-bold text-slate-500">{t.id}</td>
                            <td className="px-6 py-3.5">{t.createdTimestamp}</td>
                            
                            <td className="px-6 py-3.5">
                              <div>
                                <span className={`block font-extrabold text-[12px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                                  {t.customerName}
                                </span>
                                <span className="text-[9px] text-slate-400 font-bold block mt-0.5">{t.customerId}</span>
                              </div>
                            </td>

                            <td className="px-6 py-3.5 text-indigo-650">{t.category}</td>
                            
                            <td className="px-6 py-3.5">
                              <span className={`px-2 py-0.5 rounded border text-[9px] font-bold ${getPriorityBadge(t.priority)}`}>
                                {t.priority}
                              </span>
                            </td>

                            <td className="px-6 py-3.5">{t.assignedEngineerName || 'Unassigned'}</td>
                            
                            <td className="px-6 py-3.5">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9px] font-bold ${
                                getStatusBadge(t.status)
                              }`}>
                                {t.status}
                              </span>
                            </td>

                            <td className="px-6 py-3.5">
                              <SourceBadge source={t.source} />
                            </td>

                            <td className={`px-6 py-3.5 text-[10px] ${t.derivedBreached ? 'text-rose-650 animate-pulse' : 'text-slate-500'}`}>
                              {getSlaDeadlineText(t)}
                            </td>

                            <td className="px-6 py-3.5">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => {
                                    setSelectedTicketId(t.id);
                                    setActiveDetailsTab('details');
                                  }}
                                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 hover:text-[#16A34A] rounded-lg border border-transparent animate-fade-in"
                                  title="View Ticket Sidecar"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>

                                {t.status === 'Open' && (
                                  <button
                                    onClick={() => {
                                      setSelectedTicketId(t.id);
                                      setActiveDetailsTab('assignment');
                                    }}
                                    className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-[9px] shadow-sm"
                                  >
                                    Assign
                                  </button>
                                )}

                                {t.status === 'Assigned' && (
                                  <button
                                    onClick={() => {
                                      setSelectedTicketId(t.id);
                                      setActiveDetailsTab('visit');
                                    }}
                                    className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[9px] shadow-sm animate-pulse-slow"
                                  >
                                    Inspect
                                  </button>
                                )}

                                {['Resolved', 'Closed'].includes(t.status) ? (
                                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Cleared</span>
                                ) : (
                                  <button
                                    onClick={() => handleDeleteTicket(t)}
                                    className="p-1.5 hover:bg-red-50 text-slate-450 hover:text-red-650 rounded-lg"
                                    title="Delete Ticket"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>

                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={9} className="px-6 py-12 text-center text-slate-450">
                            <div className="flex flex-col items-center justify-center gap-2.5">
                              <HelpCircle className="h-8 w-8 text-slate-300 animate-pulse" />
                              <span className="font-bold text-xs text-slate-450">
                                No support tickets found matching current parameters
                              </span>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION PANEL */}
                {totalPages > 1 && (
                  <div className="px-6 py-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400">
                      Showing page {currentPage} of {totalPages} ({filteredAndSortedTickets.length} total)
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className={`p-1.5 rounded-lg border transition-all ${
                          currentPage === 1 
                            ? 'text-slate-300 border-slate-100 cursor-not-allowed dark:border-slate-800' 
                            : isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className={`p-1.5 rounded-lg border transition-all ${
                          currentPage === totalPages 
                            ? 'text-slate-300 border-slate-100 cursor-not-allowed dark:border-slate-800' 
                            : isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-200' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}

          {/* RENDER ROSTER VIEW */}
          {viewTab === 'roster' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-6 animate-fade-in ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Active Service Technicians & Specialty Roster
                  </h3>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase">
                    Field engineers availability matrix
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-semibold">
                {engineers.map((eng, idx) => (
                  <div key={idx} className={`p-4 rounded-xl border flex flex-col justify-between ${
                    isDarkMode ? 'border-slate-800 bg-slate-850' : 'border-slate-150 bg-slate-50'
                  }`}>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`block font-extrabold text-[13px] ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                          {eng.name}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold border ${
                          eng.status === 'Available' ? 'bg-green-50 text-[#16A34A] border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {eng.status}
                        </span>
                      </div>
                      
                      <div className="mt-3 space-y-1.5 text-[10px] text-slate-500 font-medium">
                        <div>Specialty: <span className="font-bold text-[#16A34A]">{eng.specialty}</span></div>
                        <div>Phone: {eng.phone}</div>
                        <div>Email: {eng.email}</div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-[10px] text-amber-500 font-black">{eng.rating} ★ Rating</span>
                      <span className="text-[8px] text-slate-450 uppercase font-bold">Tech ID: {eng.id}</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* RENDER REPORTS / ANALYTICS VIEW */}
          {viewTab === 'reports' && (
            <div className={`p-6 rounded-2xl border shadow-sm space-y-6 animate-fade-in ${
              isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-slate-200/60 dark:border-slate-800">
                <div>
                  <h3 className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    Complaints SLA Compliance & Performance Analytics Reports
                  </h3>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5 uppercase">
                    Statistical outputs audit
                  </span>
                </div>
              </div>

              {/* Dynamic SVG Visual Charts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* SLA Compliance Gauge */}
                <div className="p-4 rounded-xl border font-semibold">
                  <span className="text-slate-400 text-[9px] uppercase font-bold block">SLA Compliance rate</span>
                  <div className="h-28 flex items-center justify-center relative mt-2">
                    <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                      <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#E2E8F0" strokeWidth="4" />
                      <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#16A34A" strokeWidth="4" strokeDasharray="88 12" />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-base font-black text-slate-805 dark:text-white">88%</span>
                      <span className="block text-[6px] text-slate-400 uppercase font-bold">On-Time Resolve</span>
                    </div>
                  </div>
                </div>

                {/* Priority Pie Slice */}
                <div className="p-4 rounded-xl border font-semibold">
                  <span className="text-slate-400 text-[9px] uppercase font-bold block">Complaints by Category</span>
                  <div className="h-28 flex flex-col justify-center gap-2 mt-2 text-[10px]">
                    <div className="flex justify-between"><span>Gas Leakages</span><span className="font-mono font-bold">40%</span></div>
                    <div className="flex justify-between text-indigo-650"><span>Cylinder Defects</span><span className="font-mono font-bold">35%</span></div>
                    <div className="flex justify-between text-amber-600"><span>Billing Issues</span><span className="font-mono font-bold">15%</span></div>
                    <div className="flex justify-between text-slate-450"><span>Others</span><span className="font-mono font-bold">10%</span></div>
                  </div>
                </div>

                {/* Analytics Actions list */}
                <div className="p-4 rounded-xl border flex flex-col justify-between font-semibold">
                  <div>
                    <span className="text-slate-400 text-[9px] uppercase font-bold block">Print Service Audits</span>
                    <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                      Download compiled safety checks, parts swapped listings, and average customer satisfaction summaries.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      alert("Report Generated: Downloading satisfaction matrix to PDF.");
                      logAction("Support Desk", "GENERATE_REPORT", "Generated complaints service ratings PDF");
                    }}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-xl flex items-center justify-center gap-1.5 mt-4"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download SLA Report</span>
                  </button>
                </div>

              </div>

            </div>
          )}

        </div>
      )}

      {/* ROSTER - ADD ENGINEER MODAL */}
      {showAddEngineerModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-sm rounded-2xl border shadow-xl overflow-hidden animate-scale-in ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Add Roster Technician
              </span>
              <button onClick={() => setShowAddEngineerModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEngineer} className="p-5 space-y-4 font-semibold text-xs">
              
              <div className="space-y-1.5">
                <label className="text-slate-500">Technician Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chukwudi Okafor"
                  value={engName}
                  onChange={(e) => setEngName(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Mobile Phone *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. +234 803 111 2233"
                  value={engPhone}
                  onChange={(e) => setEngPhone(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. tech.c@cleantech.com"
                  value={engEmail}
                  onChange={(e) => setEngEmail(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">Specialty Specialty</label>
                <select
                  value={engSpecialty}
                  onChange={(e) => setEngSpecialty(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-750'
                  }`}
                >
                  <option value="LPG Leakage">LPG Leakage</option>
                  <option value="Cylinder Defect">Cylinder Defect</option>
                  <option value="Delivery Issue">Delivery Issue</option>
                  <option value="Billing Dispute">Billing Dispute</option>
                  <option value="App Failure">App Failure</option>
                </select>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddEngineerModal(false)}
                  className={`px-4 py-2 border rounded-xl font-bold text-[10px] ${
                    isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-xl text-[10px]"
                >
                  Add Technician
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* CREATE TICKET MODAL */}
      {showAddTicketModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 font-sans">
          <div className={`w-full max-w-xl rounded-2xl border shadow-xl overflow-hidden animate-scale-in max-h-[90vh] flex flex-col ${
            isDarkMode ? 'bg-[#151D30] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Register Support Ticket
              </span>
              <button onClick={() => setShowAddTicketModal(false)} className="text-slate-400 hover:text-slate-655 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTicket} className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                
                {formError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl flex items-start gap-2.5 font-semibold text-[10px]">
                    <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Customer Account details
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 font-semibold text-xs">
                      <label className="text-slate-500">Customer ID Reference *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. CUST-9021"
                        value={formCustId}
                        onChange={(e) => setFormCustId(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5 font-semibold text-xs">
                      <label className="text-slate-500">Alternate Contact Mobile</label>
                      <input
                        type="text"
                        placeholder="e.g. +234 812 000 1122"
                        value={formAlternatePhone}
                        onChange={(e) => setFormAlternatePhone(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <span className="text-[10px] font-extrabold text-[#16A34A] uppercase tracking-widest block border-b pb-1">
                    Complaint details
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-semibold text-xs">
                    <div className="space-y-1.5">
                      <label className="text-slate-500">Complaint Category *</label>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value as any)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-750'
                        }`}
                      >
                        <option value="Gas Leakage">Gas Leakage</option>
                        <option value="Cylinder Leakage">Cylinder Leakage</option>
                        <option value="Damaged Cylinder">Damaged Cylinder</option>
                        <option value="Cylinder Replacement">Cylinder Replacement</option>
                        <option value="Late Delivery">Late Delivery</option>
                        <option value="Billing Issue">Billing Issue</option>
                        <option value="Payment Issue">Payment Issue</option>
                        <option value="Technical Support">Technical Support</option>
                        <option value="General Inquiry">General Inquiry</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Priority Level *</label>
                      <select
                        value={formPriority}
                        onChange={(e) => setFormPriority(e.target.value as any)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-755'
                        }`}
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                        <option value="Emergency">Emergency (Immediate dispatch)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Contact Method</label>
                      <select
                        value={formPreferredContact}
                        onChange={(e) => setFormPreferredContact(e.target.value as any)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-755'
                        }`}
                      >
                        <option value="Call">Call Mobile</option>
                        <option value="SMS">SMS Message</option>
                        <option value="WhatsApp">WhatsApp Message</option>
                        <option value="Email">Email</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 font-semibold text-xs">
                    <div className="space-y-1.5">
                      <label className="text-slate-500">Complaint Subcategory</label>
                      <input
                        type="text"
                        placeholder="e.g. Ring seal replacement, wallet refund"
                        value={formSubcategory}
                        onChange={(e) => setFormSubcategory(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-205 text-slate-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-slate-500">Complaint Subject / Title *</label>
                      <input
                        type="text"
                        required
                        placeholder="Provide a brief summary of the issue..."
                        value={formSubject}
                        onChange={(e) => setFormSubject(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${
                          isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-205 text-slate-700'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 font-semibold text-xs">
                  <label className="text-slate-500">Detailed Complaint Description *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Enter complete description of the issue..."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className={`w-full p-3 border rounded-xl focus:outline-none ${
                      isDarkMode ? 'bg-slate-850 border-slate-800 text-white' : 'bg-slate-50 border-slate-205 text-slate-700'
                    }`}
                  />
                </div>

              </div>

              {/* Modal Footer */}
              <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-850 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddTicketModal(false)}
                  className={`px-4 py-2 border font-bold rounded-xl text-[10px] ${
                    isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-250 text-slate-655 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-xl text-[10px] shadow-md"
                >
                  Register Ticket
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
