import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { adminApi } from '../utils/api';
import { dedupeById } from '../utils/helpers';
import { saveReviews, saveSupportTickets, getSupportTickets, logAction } from '../data/mockData';
import { Review, SupportTicket } from '../types';
import SourceBadge from './SourceBadge';
import { 
  Star, 
  Check, 
  X, 
  AlertTriangle, 
  Trash2, 
  Filter, 
  Search, 
  Send, 
  CheckCircle, 
  Clock, 
  ShieldAlert, 
  UserX, 
  ThumbsUp, 
  ThumbsDown, 
  Eye, 
  EyeOff, 
  CornerDownRight, 
  AlertCircle, 
  TrendingUp, 
  FileText,
  LifeBuoy,
  Plus,
  MessageSquare,
  Sparkles,
  Info,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export default function ReviewsView() {
  // Core State
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  
  // Tabs
  const [activeTab, setActiveTab] = useState<'analytics' | 'moderation' | 'rules'>('analytics');
  
  // Analytics State
  const [trendTab, setTrendTab] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  
  // Filters for moderation
  const [modFilter, setModFilter] = useState<string>('All');
  const [ratingFilter, setRatingFilter] = useState<number>(0); // 0 means All
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [deviceFilter, setDeviceFilter] = useState<string>('All');
  const [resolvedFilter, setResolvedFilter] = useState<string>('All');

  // Input States for active review responses
  const [publicReplyText, setPublicReplyText] = useState<string>('');
  const [privateMsgText, setPrivateMsgText] = useState<string>('');

  // Rules Configuration State
  const [blocklist, setBlocklist] = useState<string[]>(['bitcoin', 'cheap', 'free', 'money', 'click', 'cash', 'earn', 'spam']);
  const [newKeyword, setNewKeyword] = useState<string>('');
  const [blockedEmails, setBlockedEmails] = useState<string[]>(['spam@spammer.com', 'bot99@spammail.com']);
  const [newBlockedEmail, setNewBlockedEmail] = useState<string>('');
  
  // Session Audit Logs (Moderation History)
  const [moderationHistory, setModerationHistory] = useState<{
    id: string;
    timestamp: string;
    action: string;
    reviewId: string;
    targetName: string;
    details: string;
  }[]>([]);

  // Bulk selection state
  const [selectedReviewIds, setSelectedReviewIds] = useState<string[]>([]);

  // Load reviews on mount
  useEffect(() => {
    adminApi.getReviews().then(loadedReviews => {
          setReviews(dedupeById(loadedReviews));
      if (loadedReviews.length > 0) {
        const firstPending = loadedReviews.find((r: any) => r.status === 'Pending');
        setSelectedReviewId(firstPending ? firstPending.id : loadedReviews[0].id);
      }
    }).catch(() => {});
    
    // Load config from localStorage if exists
    const storedBlocklist = localStorage.getItem('aaz_review_blocklist');
    if (storedBlocklist) setBlocklist(JSON.parse(storedBlocklist));
    
    const storedBlockedEmails = localStorage.getItem('aaz_review_blocked_emails');
    if (storedBlockedEmails) setBlockedEmails(JSON.parse(storedBlockedEmails));
  }, []);

  // Save rules utilities
  const saveBlocklistConfig = (newList: string[]) => {
    setBlocklist(newList);
    localStorage.setItem('aaz_review_blocklist', JSON.stringify(newList));
  };

  const saveBlockedEmailsConfig = (newList: string[]) => {
    setBlockedEmails(newList);
    localStorage.setItem('aaz_review_blocked_emails', JSON.stringify(newList));
  };

  // Log action local helper
  const addModerationLog = (action: string, reviewId: string, targetName: string, details: string) => {
    const newLog = {
      id: `MOD-LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      action,
      reviewId,
      targetName,
      details
    };
    setModerationHistory(prev => [newLog, ...prev]);
  };

  const getReviewText = (review: Review) => review.comment || review.reviewText || "";
  const getReviewCustomerEmail = (review: Review) => review.customerEmail?.toString().trim().toLowerCase() || "";
  const getReviewCustomerName = (review: Review) => review.customerName || review.name || "Unknown Customer";

  // Helper to check if a review comment contains blocklisted words
  const containsSpamKeywords = (comment?: string) => {
    const lower = (comment || "").toLowerCase();
    return blocklist.some(word => lower.includes(word.toLowerCase()));
  };

  // Check if customer is blocked
  const isReviewerBlocked = (review: Review) => {
    const email = getReviewCustomerEmail(review);
    const customerId = review.customerId?.toString().trim().toLowerCase() || "";
    return (email && blockedEmails.includes(email)) || (customerId && blockedEmails.includes(customerId));
  };

  // Metrics calculation
  const totalReviewsCount = reviews.length;
  
  const approvedReviews = reviews.filter(r => r.status === 'Approved');
  const averageRating = approvedReviews.length > 0 
    ? parseFloat((approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length).toFixed(1))
    : 0;

  const fiveStarCount = reviews.filter(r => r.rating === 5).length;
  const positiveCount = reviews.filter(r => r.rating >= 4).length;
  const negativeCount = reviews.filter(r => r.rating <= 2).length;
  const pendingCount = reviews.filter(r => r.status === 'Pending').length;
  
  // A review is flagged if flagged is true OR contains spam keywords OR is posted by a blocked reviewer
  const flaggedReviews = reviews.filter(r => r.flagged || containsSpamKeywords(getReviewText(r)) || isReviewerBlocked(r));
  const flaggedCount = flaggedReviews.length;

  // Track response times: reviews with public replies
  const reviewsWithReplies = reviews.filter(r => r.publicReply);
  const averageResponseMinutes = reviewsWithReplies.length > 0
    ? reviewsWithReplies.reduce((sum, r) => sum + (r.responseTimeMs || 3600000), 0) / reviewsWithReplies.length / 60000
    : 45;
  const averageResponseTimeText = `${Math.round(averageResponseMinutes)} mins`;
  const averageResponseTargetMinutes = 120;
  const slaCompliancePercentage = reviewsWithReplies.length > 0
    ? Math.round((reviewsWithReplies.filter(r => ((r.responseTimeMs || 3600000) / 60000) <= averageResponseTargetMinutes).length / reviewsWithReplies.length) * 100)
    : 0;
  const slaStatusLabel = averageResponseMinutes <= averageResponseTargetMinutes ? 'Within SLA' : 'SLA Breach';

  const disputeReviews = reviews.filter(r => r.escalatedToSupport || r.issueResolved !== undefined || r.flagged || r.isSpam);
  const disputeResolvedCount = disputeReviews.filter(r => r.issueResolved).length;
  const disputeResolutionRate = disputeReviews.length > 0 ? Math.round((disputeResolvedCount / disputeReviews.length) * 100) : 0;
  const unresolvedDisputeCount = disputeReviews.length - disputeResolvedCount;
  const disputeResolutionLabel = disputeReviews.length > 0
    ? `${disputeResolutionRate}% Disputed Issue Fix Rate`
    : 'No disputes recorded';

  const promoters = reviews.filter(r => r.rating === 5).length;
  const detractors = reviews.filter(r => r.rating <= 2).length;
  const netPromoterScore = totalReviewsCount > 0
    ? Math.round((promoters / totalReviewsCount) * 100 - (detractors / totalReviewsCount) * 100)
    : 0;
  const netPromoterLabel = `${netPromoterScore >= 0 ? '+' : ''}${netPromoterScore}`;

  // Active Selected Review Info
  const selectedReview = reviews.find(r => r.id === selectedReviewId);

  // Moderation Handlers
  const handleApprove = async (id: string) => {
    try {
      const updatedReview = await adminApi.updateReview(id, { status: 'Approved' });
      const updated = reviews.map(r => r.id === id ? { ...r, ...updatedReview } : r);
      setReviews(updated);

      const target = reviews.find(r => r.id === id);
      if (target) {
        addModerationLog('Approved Review', id, target.customerName, 'Approved customer review and published to main portal');
        logAction('Reviews & Feedback', 'APPROVE_REVIEW', `Approved review ${id} by ${target.customerName}`);
      }
    } catch (error) {
      console.error('Failed to approve review:', error);
    }
  };

  const handleReject = async (id: string) => {
    try {
      const updatedReview = await adminApi.updateReview(id, { status: 'Rejected' });
      const updated = reviews.map(r => r.id === id ? { ...r, ...updatedReview } : r);
      setReviews(updated);

      const target = reviews.find(r => r.id === id);
      if (target) {
        addModerationLog('Rejected Review', id, target.customerName, 'Rejected and archived customer review from feed');
        logAction('Reviews & Feedback', 'REJECT_REVIEW', `Rejected review ${id} by ${target.customerName}`);
      }
    } catch (error) {
      console.error('Failed to reject review:', error);
    }
  };

  const handleToggleHide = async (id: string) => {
    const target = reviews.find(r => r.id === id);
    if (!target) return;

    const newStatus = target.status === 'Hidden' ? 'Approved' : 'Hidden';
    try {
      const updatedReview = await adminApi.updateReview(id, { status: newStatus });
      const updated = reviews.map(r => r.id === id ? { ...r, ...updatedReview } : r);
      setReviews(updated);

      const stateLabel = target.status === 'Hidden' ? 'Unhidden / Restored' : 'Hidden from public feed';
      addModerationLog('Toggled Visibility', id, target.customerName, stateLabel);
      logAction('Reviews & Feedback', 'TOGGLE_HIDE_REVIEW', `Toggled visibility for review ${id}. New status: ${newStatus}`);
    } catch (error) {
      console.error('Failed to toggle review visibility:', error);
    }
  };

  const handleFlagAsSpam = async (id: string) => {
    try {
      const updatedReview = await adminApi.updateReview(id, { flagged: true, isSpam: true, status: 'Hidden' });
      const updated = reviews.map(r => r.id === id ? { ...r, ...updatedReview } : r);
      setReviews(updated);

      const target = reviews.find(r => r.id === id);
      if (target) {
        addModerationLog('Marked as Spam', id, target.customerName, 'Flagged review as spam, hid from feed, and initiated rule check');
        logAction('Reviews & Feedback', 'MARK_REVIEW_SPAM', `Flagged review ${id} as spam and hid it.`);
      }
    } catch (error) {
      console.error('Failed to flag review as spam:', error);
    }
  };

  const handleUnflag = async (id: string) => {
    try {
      const updatedReview = await adminApi.updateReview(id, { flagged: false, isSpam: false });
      const updated = reviews.map(r => r.id === id ? { ...r, ...updatedReview } : r);
      setReviews(updated);

      const target = reviews.find(r => r.id === id);
      if (target) {
        addModerationLog('Unflagged Review', id, target.customerName, 'Cleared flagged status and validated credentials');
        logAction('Reviews & Feedback', 'UNFLAG_REVIEW', `Cleared flags on review ${id}`);
      }
    } catch (error) {
      console.error('Failed to unflag review:', error);
    }
  };

  // Bulk Actions
  const handleBulkApprove = async () => {
    if (selectedReviewIds.length === 0) return;
    try {
      const updatedReviews = await Promise.all(
        selectedReviewIds.map((id) => adminApi.updateReview(id, { status: 'Approved' })),
      );
      const updated = reviews.map((r) => {
        const updatedReview = updatedReviews.find((u) => u.id === r.id);
        return updatedReview ? { ...r, ...updatedReview } : r;
      });
      setReviews(updated);

      selectedReviewIds.forEach((id) => {
        const target = reviews.find((r) => r.id === id);
        if (target) addModerationLog('Bulk Approved', id, target.customerName, 'Approved review via batch action');
      });
      logAction('Reviews & Feedback', 'BULK_APPROVE', `Bulk approved ${selectedReviewIds.length} reviews`);
      setSelectedReviewIds([]);
    } catch (error) {
      console.error('Failed to bulk approve reviews:', error);
    }
  };

  const handleBulkReject = async () => {
    if (selectedReviewIds.length === 0) return;
    try {
      const updatedReviews = await Promise.all(
        selectedReviewIds.map((id) => adminApi.updateReview(id, { status: 'Rejected' })),
      );
      const updated = reviews.map((r) => {
        const updatedReview = updatedReviews.find((u) => u.id === r.id);
        return updatedReview ? { ...r, ...updatedReview } : r;
      });
      setReviews(updated);

      selectedReviewIds.forEach((id) => {
        const target = reviews.find((r) => r.id === id);
        if (target) addModerationLog('Bulk Rejected', id, target.customerName, 'Rejected review via batch action');
      });
      logAction('Reviews & Feedback', 'BULK_REJECT', `Bulk rejected ${selectedReviewIds.length} reviews`);
      setSelectedReviewIds([]);
    } catch (error) {
      console.error('Failed to bulk reject reviews:', error);
    }
  };

  const handleBulkFlag = async () => {
    if (selectedReviewIds.length === 0) return;
    try {
      const updatedReviews = await Promise.all(
        selectedReviewIds.map((id) => adminApi.updateReview(id, { flagged: true, isSpam: true, status: 'Hidden' })),
      );
      const updated = reviews.map((r) => {
        const updatedReview = updatedReviews.find((u) => u.id === r.id);
        return updatedReview ? { ...r, ...updatedReview } : r;
      });
      setReviews(updated);

      selectedReviewIds.forEach((id) => {
        const target = reviews.find((r) => r.id === id);
        if (target) addModerationLog('Bulk Spammed', id, target.customerName, 'Marked as spam via batch action');
      });
      logAction('Reviews & Feedback', 'BULK_SPAM', `Bulk marked ${selectedReviewIds.length} reviews as spam`);
      setSelectedReviewIds([]);
    } catch (error) {
      console.error('Failed to bulk flag reviews as spam:', error);
    }
  };

  // Response Submissions
  const handleSendPublicReply = (id: string) => {
    if (!publicReplyText.trim()) return;
    
    const updated = reviews.map(r => {
      if (r.id === id) {
        return {
          ...r,
          publicReply: {
            message: publicReplyText,
            repliedBy: "Tharun Ravi (Super Admin)",
            repliedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
          },
          responseTimeMs: r.responseTimeMs ? r.responseTimeMs : 900000 // default 15 minutes response
        };
      }
      return r;
    });

    setReviews(updated);
    saveReviews(updated);
    setPublicReplyText('');
    
    const target = reviews.find(r => r.id === id);
    if (target) {
      addModerationLog('Public Reply Posted', id, target.customerName, `Admin reply: "${publicReplyText.substring(0, 30)}..."`);
      logAction('Reviews & Feedback', 'PUBLIC_REPLY', `Posted public reply on review ${id}`);
    }
  };

  const handleSendPrivateMessage = (id: string) => {
    if (!privateMsgText.trim()) return;

    const updated = reviews.map(r => {
      if (r.id === id) {
        const messages = r.privateMessages || [];
        return {
          ...r,
          privateMessages: [
            ...messages,
            {
              sender: "Tharun Ravi (Super Admin)",
              message: privateMsgText,
              sentAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
            }
          ]
        };
      }
      return r;
    });

    setReviews(updated);
    saveReviews(updated);
    setPrivateMsgText('');

    const target = reviews.find(r => r.id === id);
    if (target) {
      addModerationLog('Private Msg Sent', id, target.customerName, `Private reply: "${privateMsgText.substring(0, 30)}..."`);
      logAction('Reviews & Feedback', 'PRIVATE_MSG', `Sent private direct message regarding review ${id}`);
    }
  };

  const handleToggleResolve = (id: string) => {
    const updated = reviews.map(r => {
      if (r.id === id) {
        const resolved = !r.issueResolved;
        return {
          ...r,
          issueResolved: resolved,
          resolvedAt: resolved ? new Date().toISOString().replace('T', ' ').substring(0, 16) : undefined
        };
      }
      return r;
    });
    setReviews(updated);
    saveReviews(updated);

    const target = reviews.find(r => r.id === id);
    if (target) {
      const resolutionLabel = !target.issueResolved ? 'Marked client dispute as RESOLVED' : 'Reopened client dispute';
      addModerationLog('Dispute Status Change', id, target.customerName, resolutionLabel);
      logAction('Reviews & Feedback', 'TOGGLE_RESOLVED', `Toggled resolution status for review ${id}`);
    }
  };

  const handleEscalateToSupport = (review: Review) => {
    const tickets = getSupportTickets();
    const ticketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    const reviewText = getReviewText(review);
    const newTicket: SupportTicket = {
      id: ticketId,
      customerId: review.customerId || "CUST-GEN",
      customerName: review.customerName,
      customerPhone: review.customerPhone || "+234 800 000 0000",
      category: reviewText.toLowerCase().includes('leak') ? 'Gas Leakage' : 
                reviewText.toLowerCase().includes('valve') ? 'Damaged Cylinder' : 'Billing Issue',
      title: `Escalated Review Complaint (${review.id})`,
      description: `Critical customer review rated ${review.rating}★ by ${review.customerName}. Comment: "${reviewText}"`,
      priority: review.rating === 1 ? 'Critical' : 'High',
      status: 'Open',
      slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').substring(0, 16),
      slaBreached: false,
      escalationLevel: 1,
      createdTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      updatedTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    saveSupportTickets([...tickets, newTicket]);

    const updatedReviews = reviews.map(r => r.id === review.id ? { ...r, escalatedToSupport: true, escalatedTicketId: ticketId } : r);
    setReviews(updatedReviews);
    saveReviews(updatedReviews);

    addModerationLog('Escalated Complaint', review.id, review.customerName, `Spawned Helpdesk Ticket #${ticketId}`);
    logAction('Reviews & Feedback', 'ESCALATE_REVIEW', `Escalated critical review ${review.id} to support ticket ${ticketId}`);
  };

  // Rule additions / deletions
  const handleAddKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyword.trim()) return;
    const word = newKeyword.trim().toLowerCase();
    if (!blocklist.includes(word)) {
      const newList = [...blocklist, word];
      saveBlocklistConfig(newList);
      addModerationLog('Added Policy Keyword', 'CONFIG', 'System Blocklist', `Added keyword auto-flag rule for: "${word}"`);
      logAction('Reviews & Feedback', 'ADD_KEYWORD', `Added auto-moderation keyword: "${word}"`);
    }
    setNewKeyword('');
  };

  const handleRemoveKeyword = (word: string) => {
    const newList = blocklist.filter(w => w !== word);
    saveBlocklistConfig(newList);
    addModerationLog('Removed Policy Keyword', 'CONFIG', 'System Blocklist', `Removed auto-flag rule for: "${word}"`);
    logAction('Reviews & Feedback', 'REMOVE_KEYWORD', `Removed auto-moderation keyword: "${word}"`);
  };

  const handleAddBlockedEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockedEmail.trim()) return;
    const email = newBlockedEmail.trim().toLowerCase();
    if (!blockedEmails.includes(email)) {
      const newList = [...blockedEmails, email];
      saveBlockedEmailsConfig(newList);
      addModerationLog('Blocked Spam Reviewer', 'CONFIG', 'Banned List', `Banned reviewer key/email: "${email}"`);
      logAction('Reviews & Feedback', 'BAN_REVIEWER', `Banned reviewer email/identifier: "${email}"`);
    }
    setNewBlockedEmail('');
  };

  const handleRemoveBlockedEmail = (email: string) => {
    const newList = blockedEmails.filter(e => e !== email);
    saveBlockedEmailsConfig(newList);
    addModerationLog('Unblocked Reviewer', 'CONFIG', 'Banned List', `Restored rights for reviewer email: "${email}"`);
    logAction('Reviews & Feedback', 'UNBAN_REVIEWER', `Unbanned reviewer email/identifier: "${email}"`);
  };

  // Filter Logic for Review Listing
  const filteredReviews = reviews.filter(r => {
    // 1. Tab/Status filter
    if (modFilter !== 'All') {
      if (modFilter === 'Pending' && r.status !== 'Pending') return false;
      if (modFilter === 'Approved' && r.status !== 'Approved') return false;
      if (modFilter === 'Rejected' && r.status !== 'Rejected') return false;
      if (modFilter === 'Hidden' && r.status !== 'Hidden') return false;
      if (modFilter === 'Spam' && !r.isSpam) return false;
      if (modFilter === 'Flagged' && !(r.flagged || containsSpamKeywords(getReviewText(r)) || isReviewerBlocked(r))) return false;
    }

    // 2. Rating filter
    if (ratingFilter > 0 && r.rating !== ratingFilter) return false;

    // 3. Search query
    if (searchTerm.trim() !== '') {
      const query = searchTerm.toLowerCase();
      const reviewText = getReviewText(r);
      const matchesText = reviewText.toLowerCase().includes(query) || 
                          r.id.toLowerCase().includes(query);
      if (!matchesText) return false;
    }

    // 4. Device / Source Filter
    if (deviceFilter !== 'All') {
      const srcNorm = (r.source || r.deviceType || '').toUpperCase();
      if (deviceFilter === 'Website' || deviceFilter === 'Web') {
        if (!(srcNorm === 'WEBSITE' || srcNorm === 'WEB')) return false;
      } else if (deviceFilter === 'Mobile App' || deviceFilter === 'Android' || deviceFilter === 'iOS') {
        if (!(srcNorm === 'MOBILE_APP' || srcNorm === 'APP' || srcNorm === 'ANDROID' || srcNorm === 'IOS')) return false;
      }
    }

    // 5. Issue Resolved filter
    if (resolvedFilter !== 'All') {
      if (resolvedFilter === 'Resolved' && !r.issueResolved) return false;
      if (resolvedFilter === 'Unresolved' && r.issueResolved) return false;
    }

    return true;
  });

  // Toggle selection for bulk actions
  const toggleSelectReview = (id: string) => {
    setSelectedReviewIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedReviewIds.length === filteredReviews.length) {
      setSelectedReviewIds([]);
    } else {
      setSelectedReviewIds(filteredReviews.map(r => r.id));
    }
  };

  // Rating Distribution Calculation percentages
  const getRatingDistribution = () => {
    const counts = [0, 0, 0, 0, 0]; // index 0 is 1★, index 4 is 5★
    reviews.forEach(r => {
      if (r.rating >= 1 && r.rating <= 5) {
        counts[r.rating - 1]++;
      }
    });
    return counts.map((count, idx) => {
      const percentage = totalReviewsCount > 0 ? (count / totalReviewsCount) * 100 : 0;
      return {
        stars: idx + 1,
        count,
        percentage: parseFloat(percentage.toFixed(1))
      };
    }).reverse(); // 5★ first
  };

  // Device Breakdown counts
  const deviceCounts = { Web: 0, Android: 0, iOS: 0, Unknown: 0 };
  reviews.forEach(r => {
    const key = r.deviceType || 'Unknown';
    if (key in deviceCounts) {
      deviceCounts[key as keyof typeof deviceCounts]++;
    }
  });

  // Trend Data for Line Chart visualization (Pure beautiful SVG)
  const getTrendDataPoints = () => {
    const parseDate = (value: string) => {
      const parsed = new Date(value);
      return isNaN(parsed.getTime()) ? null : parsed;
    };

    const now = new Date();
    const buckets: { label: string; start: Date; end: Date }[] = [];

    if (trendTab === 'daily') {
      for (let i = 6; i >= 0; i -= 1) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date);
        end.setHours(23, 59, 59, 999);
        buckets.push({ label: date.toLocaleDateString('default', { weekday: 'short' }), start, end });
      }
    } else if (trendTab === 'weekly') {
      const currentWeekStart = new Date(now);
      currentWeekStart.setDate(now.getDate() - now.getDay());
      currentWeekStart.setHours(0, 0, 0, 0);
      for (let i = 3; i >= 0; i -= 1) {
        const start = new Date(currentWeekStart);
        start.setDate(currentWeekStart.getDate() - i * 7);
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        const label = `Wk ${4 - i}`;
        buckets.push({ label, start, end });
      }
    } else {
      for (let i = 5; i >= 0; i -= 1) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
        buckets.push({ label: date.toLocaleDateString('default', { month: 'short' }), start, end });
      }
    }

    return buckets.map(bucket => {
      const reviewsInBucket = reviews
        .map(r => ({ ...r, parsedDate: parseDate(r.date) }))
        .filter(r => r.parsedDate && r.parsedDate >= bucket.start && r.parsedDate <= bucket.end);

      const count = reviewsInBucket.length;
      const averageRatingInBucket = count > 0
        ? parseFloat((reviewsInBucket.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1))
        : averageRating;

      return {
        label: bucket.label,
        rating: averageRatingInBucket,
        count
      };
    });
  };

  const trendData = getTrendDataPoints();

  return (
    <div id="admin-review-dashboard" className="space-y-6">
      
      {/* Header Info Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#16A34A]/10 text-[#16A34A] rounded-xl">
            <MessageSquare className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Admin Review & Reputation Dashboard</h1>
            <p className="text-xs text-slate-500 font-medium">Monitor compliance rules, moderate user reviews, respond to client feedback, and track response speeds.</p>
          </div>
        </div>

        {/* Tab Toggle Navigation */}
        <div className="flex bg-slate-50 border border-slate-200/80 p-1 rounded-xl shrink-0 self-start md:self-center">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'analytics' 
                ? 'bg-[#16A34A] text-white shadow-sm font-bold' 
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100/60'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" /> Metrics & Trends
          </button>
          <button
            onClick={() => setActiveTab('moderation')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'moderation' 
                ? 'bg-[#16A34A] text-white shadow-sm font-bold' 
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100/60'
            }`}
          >
            <Clock className="h-3.5 w-3.5" /> Moderation Console
            {pendingCount > 0 && (
              <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.5 font-bold rounded-full border border-amber-200">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'rules' 
                ? 'bg-[#16A34A] text-white shadow-sm font-bold' 
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100/60'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" /> Rules & Compliance
          </button>
        </div>
      </div>

      {/* 5-KPI CARD STATS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-left">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Reviews</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-800">{totalReviewsCount}</span>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100/65">100% Volume</span>
          </div>
          <span className="text-[9px] text-slate-400 font-mono block mt-2">Active database logs</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-left">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Average Rating</span>
          <div className="flex items-baseline justify-between mt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-2xl font-black text-slate-800">{averageRating}</span>
              <div className="flex text-amber-400">
                <Star className="h-4.5 w-4.5 fill-current" />
              </div>
            </div>
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100/65">Excellent</span>
          </div>
          <span className="text-[9px] text-slate-400 font-mono block mt-2">Approved public reviews</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-left">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending / Flagged</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-800">
              {pendingCount} <span className="text-xs font-bold text-slate-400">/</span> {flaggedCount}
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
              pendingCount > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}>
              {pendingCount > 0 ? 'Requires Audit' : 'All Cleared'}
            </span>
          </div>
          <span className="text-[9px] text-slate-400 font-mono block mt-2">Auto-filtered compliance cases</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-left">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Positives vs Negatives</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-800">
              {positiveCount} <span className="text-xs font-bold text-slate-300">vs</span> {negativeCount}
            </span>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100/65">
              {totalReviewsCount > 0 ? `${Math.round((positiveCount/totalReviewsCount)*100)}% Good` : '0%'}
            </span>
          </div>
          <span className="text-[9px] text-slate-400 font-mono block mt-2">4-5★ vs 1-2★ ratings</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-left">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Avg SLA Response</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-800">{averageResponseTimeText}</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
              averageResponseMinutes <= averageResponseTargetMinutes ? 'text-emerald-600 bg-emerald-50 border-emerald-100/65' : 'text-rose-600 bg-rose-50 border-rose-100/65'
            }`}>
              {slaStatusLabel}
            </span>
          </div>
          <span className="text-[9px] text-slate-400 font-mono block mt-2">Target: Under {averageResponseTargetMinutes / 60} hours</span>
        </div>

      </div>

      {/* METRICS & TRENDS VIEW TAB */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
          
          {/* Rating Trends Card (Daily/Weekly/Monthly Line Chart) */}
          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Rating Trends & Overviews</h3>
                <p className="text-[10px] text-slate-400 font-mono">Dynamic historical satisfaction performance records</p>
              </div>
              
              {/* Trend Tab Selector */}
              <div className="flex bg-slate-50 border border-slate-200 p-0.5 rounded-lg text-[10px]">
                <button
                  onClick={() => setTrendTab('daily')}
                  className={`px-3 py-1 font-semibold rounded-md transition-all ${
                    trendTab === 'daily' ? 'bg-[#16A34A] text-white font-bold' : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Daily
                </button>
                <button
                  onClick={() => setTrendTab('weekly')}
                  className={`px-3 py-1 font-semibold rounded-md transition-all ${
                    trendTab === 'weekly' ? 'bg-[#16A34A] text-white font-bold' : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Weekly
                </button>
                <button
                  onClick={() => setTrendTab('monthly')}
                  className={`px-3 py-1 font-semibold rounded-md transition-all ${
                    trendTab === 'monthly' ? 'bg-[#16A34A] text-white font-bold' : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            {/* Custom Interactive SVG Line/Bar Chart */}
            <div className="h-64 w-full relative bg-slate-50/50 rounded-xl p-4 overflow-hidden border border-slate-200/60 shadow-inner">
              <div className="absolute top-2 left-4 text-[9px] font-mono text-slate-500">Rating Scale (1.0★ - 5.0★)</div>
              
              <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200">
                {/* Horizontal gridlines */}
                <line x1="40" y1="20" x2="480" y2="20" stroke="#E2E8F0" strokeWidth="0.5" strokeDasharray="3 3" />
                <line x1="40" y1="60" x2="480" y2="60" stroke="#E2E8F0" strokeWidth="0.5" strokeDasharray="3 3" />
                <line x1="40" y1="100" x2="480" y2="100" stroke="#E2E8F0" strokeWidth="0.5" strokeDasharray="3 3" />
                <line x1="40" y1="140" x2="480" y2="140" stroke="#E2E8F0" strokeWidth="0.5" strokeDasharray="3 3" />
                <line x1="40" y1="170" x2="480" y2="170" stroke="#CBD5E1" strokeWidth="1" />

                {/* Y-axis Labels */}
                <text x="30" y="24" fill="#64748B" fontSize="9" fontFamily="monospace" textAnchor="end">5.0</text>
                <text x="30" y="64" fill="#64748B" fontSize="9" fontFamily="monospace" textAnchor="end">4.0</text>
                <text x="30" y="104" fill="#64748B" fontSize="9" fontFamily="monospace" textAnchor="end">3.0</text>
                <text x="30" y="144" fill="#64748B" fontSize="9" fontFamily="monospace" textAnchor="end">2.0</text>
                <text x="30" y="174" fill="#64748B" fontSize="9" fontFamily="monospace" textAnchor="end">1.0</text>

                {/* Plot bars for Volume (Gray background) and line for Rating */}
                {trendData.map((pt, i) => {
                  const xStep = 440 / (trendData.length - 1 || 1);
                  const cx = 40 + i * xStep;
                  
                  // Map rating 1.0 - 5.0 to y-coords (170 down to 20)
                  // Formula: y = 170 - ((rating - 1) / 4) * 150
                  const cy = 170 - ((pt.rating - 1) / 4) * 150;

                  // Map volume counts to bar heights
                  const maxVolume = Math.max(...trendData.map(d => d.count)) || 1;
                  const barHeight = (pt.count / maxVolume) * 70;
                  const bx = cx - 12;
                  const by = 170 - barHeight;

                  return (
                    <g key={i} className="group">
                      {/* Volume Indicator Bar */}
                      <rect 
                        x={bx} 
                        y={by} 
                        width="24" 
                        height={barHeight} 
                        fill="#16A34A" 
                        opacity="0.15" 
                        className="transition-all hover:opacity-25"
                        rx="3"
                      />
                      
                      {/* Volume Tooltip on Hover */}
                      <text x={cx} y={by - 4} fill="#16A34A" fontSize="8" fontFamily="monospace" textAnchor="middle" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        {pt.count} posts
                      </text>

                      {/* X Axis Label */}
                      <text x={cx} y="190" fill="#94A3B8" fontSize="9" fontFamily="monospace" textAnchor="middle">
                        {pt.label}
                      </text>
                    </g>
                  );
                })}

                {/* Draw the connecting line path */}
                <path
                  d={trendData.reduce((pathStr, pt, i) => {
                    const xStep = 440 / (trendData.length - 1 || 1);
                    const cx = 40 + i * xStep;
                    const cy = 170 - ((pt.rating - 1) / 4) * 150;
                    return pathStr + `${i === 0 ? 'M' : 'L'} ${cx} ${cy}`;
                  }, '')}
                  fill="none"
                  stroke="#16A34A"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="drop-shadow-[0_4px_6px_rgba(22,163,74,0.2)]"
                />

                {/* Draw circles on top of line */}
                {trendData.map((pt, i) => {
                  const xStep = 440 / (trendData.length - 1 || 1);
                  const cx = 40 + i * xStep;
                  const cy = 170 - ((pt.rating - 1) / 4) * 150;

                  return (
                    <g key={`circle-${i}`} className="group/dot">
                      <circle 
                        cx={cx} 
                        cy={cy} 
                        r="5" 
                        fill="#16A34A" 
                        stroke="#FFFFFF" 
                        strokeWidth="1.5" 
                        className="transition-all scale-100 hover:scale-125 cursor-pointer"
                      />
                      {/* Rating bubble info */}
                      <text 
                        x={cx} 
                        y={cy - 10} 
                        fill="#0F172A" 
                        fontSize="9" 
                        fontWeight="bold" 
                        fontFamily="monospace" 
                        textAnchor="middle" 
                        className="opacity-0 group-hover/dot:opacity-100 transition-opacity font-bold bg-white p-1 shadow-sm"
                      >
                        {pt.rating.toFixed(1)}★
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* SLA Response benchmarks and recent feedback list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
              
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Average SLA Response Target</span>
                <div className="flex items-center gap-3 mt-2">
                  <div className="p-2 bg-emerald-100 text-[#16A34A] rounded-lg">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-800">{averageResponseTimeText} Average Response</span>
                    <p className="text-[9px] text-slate-400 mt-0.5">
                      {averageResponseMinutes <= averageResponseTargetMinutes
                        ? 'Complies perfectly with enterprise standard < 2hr'
                        : 'Exceeded SLA target — monitor response workflows.'}
                    </p>
                  </div>
                </div>
                {/* Horizontal Progress bar */}
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div className="bg-[#16A34A] h-full" style={{ width: `${slaCompliancePercentage}%` }} />
                </div>
                <div className="flex justify-between text-[8.5px] font-semibold font-mono text-slate-400 mt-1.5">
                  <span>SLA Breaches: {reviewsWithReplies.length - reviewsWithReplies.filter(r => ((r.responseTimeMs || 3600000) / 60000) <= averageResponseTargetMinutes).length}</span>
                  <span>{slaCompliancePercentage}% SLA Rating</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Dispute Resolution SLA</span>
                <div className="flex items-center gap-3 mt-2">
                  <div className="p-2 bg-[#16A34A]/10 text-[#16A34A] rounded-lg">
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-800">{disputeResolutionLabel}</span>
                    <p className="text-[9px] text-slate-400 mt-0.5">
                      {disputeReviews.length > 0
                        ? `${disputeResolvedCount} of ${disputeReviews.length} identified issues resolved completely`
                        : 'No reported disputes or escalated reviews currently.'}
                    </p>
                  </div>
                </div>
                {/* Horizontal Progress bar */}
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div className="bg-indigo-600 h-full" style={{ width: `${disputeResolutionRate}%` }} />
                </div>
                <div className="flex justify-between text-[8.5px] font-semibold font-mono text-slate-400 mt-1.5">
                  <span>Unresolved: {unresolvedDisputeCount}</span>
                  <span>Target: 100% resolve</span>
                </div>
              </div>

            </div>
          </div>

          {/* Right column: Distribution & Recent reviews */}
          <div className="space-y-6">
            
            {/* Rating distribution card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-left">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-4">Rating Frequency</h3>
              
              <div className="space-y-3">
                {getRatingDistribution().map((dist, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-xs">
                    <span className="w-8 font-semibold font-mono text-slate-500 text-right">{dist.stars}★</span>
                    <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          dist.stars >= 4 ? 'bg-[#16A34A]' : dist.stars === 3 ? 'bg-amber-400' : 'bg-rose-500'
                        }`}
                        style={{ width: `${dist.percentage}%` }}
                      />
                    </div>
                    <span className="w-12 text-right font-bold text-slate-700 font-mono text-[10.5px]">{dist.count} ({Math.round(dist.percentage)}%)</span>
                  </div>
                ))}
              </div>

              {/* Total benchmark info */}
              <div className="border-t border-slate-100 pt-4 mt-5 flex justify-between text-xs">
                <div>
                  <span className="text-slate-400 font-medium block">Net Promoter Score</span>
                  <span className="font-black text-slate-800 text-lg mt-0.5 block">{netPromoterLabel}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 font-medium block">Total Valid Reviews</span>
                  <span className="font-mono text-slate-500 text-sm font-bold mt-1 block">{totalReviewsCount} reviews</span>
                </div>
              </div>
            </div>

            {/* Device breakdown card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-left">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-4">Feedback Source Channels</h3>
              
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100/50">
                  <span className="font-semibold text-slate-600 block">Web Client Platform</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-500 font-bold">{deviceCounts.Web} postings</span>
                    <span className="bg-blue-50 text-blue-600 font-bold font-mono text-[9px] px-1.5 py-0.5 rounded">
                      {totalReviewsCount > 0 ? `${Math.round((deviceCounts.Web / totalReviewsCount) * 100)}%` : '0%'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100/50">
                  <span className="font-semibold text-slate-600 block">Android Mobile Application</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-500 font-bold">{deviceCounts.Android} postings</span>
                    <span className="bg-emerald-50 text-[#16A34A] font-bold font-mono text-[9px] px-1.5 py-0.5 rounded">
                      {totalReviewsCount > 0 ? `${Math.round((deviceCounts.Android / totalReviewsCount) * 100)}%` : '0%'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100/50">
                  <span className="font-semibold text-slate-600 block">iOS Native Interface</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-500 font-bold">{deviceCounts.iOS} postings</span>
                    <span className="bg-indigo-50 text-indigo-600 font-bold font-mono text-[9px] px-1.5 py-0.5 rounded">
                      {totalReviewsCount > 0 ? `${Math.round((deviceCounts.iOS / totalReviewsCount) * 100)}%` : '0%'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* MODERATION CONSOLE VIEW TAB */}
      {activeTab === 'moderation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-200 text-left">
          
          {/* Left Column: Filter Sidebar & Review List (Grid Col Span 5) */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            
            {/* Filter controls box */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
              
              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search user reviews, emails, reference IDs..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs text-slate-700 bg-slate-50/50 focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
              </div>

              {/* Grid of filters */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1 block">Moderation State</label>
                  <select
                    value={modFilter}
                    onChange={(e) => setModFilter(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-600 focus:outline-none focus:border-[#16A34A]"
                  >
                    <option value="All">All Reviews</option>
                    <option value="Pending">⌛ Pending Review</option>
                    <option value="Approved">✅ Approved (Public)</option>
                    <option value="Rejected">❌ Rejected (Removed)</option>
                    <option value="Hidden">👁️ Hidden from Feed</option>
                    <option value="Flagged">⚠️ Auto-Flagged Compliance</option>
                    <option value="Spam">🛑 Spam / Bot Links</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1 block">Rating Stars</label>
                  <select
                    value={ratingFilter}
                    onChange={(e) => setRatingFilter(parseInt(e.target.value))}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-600 focus:outline-none focus:border-[#16A34A]"
                  >
                    <option value={0}>All Ratings</option>
                    <option value={5}>⭐⭐⭐⭐⭐ (5★)</option>
                    <option value={4}>⭐⭐⭐⭐ (4★)</option>
                    <option value={3}>⭐⭐⭐ (3★)</option>
                    <option value={2}>⭐⭐ (2★)</option>
                    <option value={1}>⭐ (1★)</option>
                  </select>
                </div>
              </div>

              {/* Extra Filters Row */}
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1 block">Applied From / Source</label>
                  <select
                    value={deviceFilter}
                    onChange={(e) => setDeviceFilter(e.target.value)}
                    className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[10.5px] font-semibold text-slate-600 focus:outline-none focus:border-[#16A34A]"
                  >
                    <option value="All">All Sources</option>
                    <option value="Website">Website</option>
                    <option value="Mobile App">Mobile App</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1 block">Issue Resolution</label>
                  <select
                    value={resolvedFilter}
                    onChange={(e) => setResolvedFilter(e.target.value)}
                    className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[10.5px] font-semibold text-slate-600 focus:outline-none focus:border-[#16A34A]"
                  >
                    <option value="All">All Disputes</option>
                    <option value="Resolved">Resolved Issues</option>
                    <option value="Unresolved">Unresolved Issues</option>
                  </select>
                </div>
              </div>

              {/* Bulk actions panel trigger */}
              {selectedReviewIds.length > 0 && (
                <div className="bg-emerald-950/90 text-white p-3 rounded-xl border border-emerald-800 animate-in slide-in-from-top-2 duration-150 flex items-center justify-between gap-2">
                  <div className="text-left">
                    <span className="text-[10px] uppercase font-bold text-emerald-400 block">Batch Operations</span>
                    <span className="text-[11px] font-semibold text-slate-200 block">{selectedReviewIds.length} review items selected</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={handleBulkApprove}
                      className="p-1 bg-[#16A34A] hover:bg-emerald-700 text-white rounded font-bold text-[10px] uppercase tracking-wider flex items-center gap-1"
                      title="Approve All Selected"
                    >
                      <Check className="h-3 w-3" /> Approve
                    </button>
                    <button
                      onClick={handleBulkReject}
                      className="p-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-bold text-[10px] uppercase tracking-wider flex items-center gap-1"
                      title="Reject All Selected"
                    >
                      <X className="h-3 w-3" /> Reject
                    </button>
                    <button
                      onClick={handleBulkFlag}
                      className="p-1 bg-amber-600 hover:bg-amber-700 text-white rounded font-bold text-[10px] uppercase tracking-wider flex items-center gap-1"
                      title="Mark Selected as Spam"
                    >
                      <Trash2 className="h-3 w-3" /> Spam
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* List count overview */}
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 font-semibold">
              <span>Showing {filteredReviews.length} matching feedback logs</span>
              <button 
                onClick={toggleSelectAll}
                className="text-[#16A34A] hover:underline"
              >
                {selectedReviewIds.length === filteredReviews.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            {/* Feed Cards List Scroll Area */}
            <div className="max-h-[500px] overflow-y-auto space-y-2 pr-1.5 scrollbar-thin">
              <AnimatePresence mode="popLayout">
                {filteredReviews.length === 0 ? (
                  <div className="bg-white border border-slate-100 rounded-2xl p-8 text-center text-slate-400 text-xs">
                    <Info className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    <span>No customer reviews match active filters.</span>
                  </div>
                ) : (
                  filteredReviews.map((review) => {
                    const isSelected = selectedReviewId === review.id;
const reviewText = getReviewText(review);
    const hasSpamKeywords = containsSpamKeywords(reviewText);
                    const isBanned = isReviewerBlocked(review);
                    const isFlagged = review.flagged || hasSpamKeywords || isBanned;

                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        key={review.id}
                        className={`p-3.5 rounded-xl border text-left transition-all relative ${
                          isSelected 
                            ? 'bg-slate-900 border-slate-900 text-slate-100 shadow-md' 
                            : isFlagged 
                              ? 'bg-rose-50/50 border-rose-100 hover:bg-rose-50 text-slate-800'
                              : 'bg-white border-slate-100 hover:bg-slate-50/80 text-slate-800'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {/* Selector checkbox */}
                          <input
                            type="checkbox"
                            checked={selectedReviewIds.includes(review.id)}
                            onChange={() => toggleSelectReview(review.id)}
                            className="mt-1 h-3.5 w-3.5 rounded text-[#16A34A] border-slate-300 focus:ring-[#16A34A] shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          />

                          {/* Clickable Card Body trigger */}
                          <div 
                            className="flex-1 min-w-0 cursor-pointer"
                            onClick={() => setSelectedReviewId(review.id)}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-[9px] font-bold font-mono ${isSelected ? 'text-[#16A34A]' : 'text-slate-400'}`}>
                                {review.id} • {review.date}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <SourceBadge source={review.source} />
                                {/* Approval Badge status */}
                                <span className={`text-[8.5px] font-bold font-mono px-1.5 py-0.5 rounded-full ${
                                  review.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100/50' :
                                  review.status === 'Pending' ? 'bg-amber-50 text-amber-600 border border-amber-100/50' :
                                  review.status === 'Rejected' ? 'bg-rose-50 text-rose-600 border border-rose-100/50' :
                                  'bg-slate-100 text-slate-600'
                                }`}>
                                  {review.status}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between mt-1">
                              <h4 className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-700'}`}>
                                {review.customerName}
                              </h4>
                              {/* Stars */}
                              <div className="flex text-amber-400">
                                {Array.from({ length: 5 }).map((_, idx) => (
                                  <Star 
                                    key={idx} 
                                    className={`h-3 w-3 ${idx < review.rating ? 'fill-current' : 'text-slate-200 opacity-40'}`} 
                                  />
                                ))}
                              </div>
                            </div>

                            <p className={`text-[11px] mt-1 line-clamp-2 leading-relaxed ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                              {reviewText}
                            </p>

                            {/* Flag Warning Badges */}
                            {isFlagged && (
                              <div className="flex items-center gap-1.5 mt-2 text-[9px] font-bold text-rose-600">
                                <AlertTriangle className="h-3 w-3 shrink-0" />
                                <span>
                                  {isBanned ? 'BANNED SENDER' : hasSpamKeywords ? 'AUTO-FLAGGED (SPAM WORD)' : review.flagReason || 'FLAGGED'}
                                </span>
                              </div>
                            )}

                            {/* Public reply sent confirmation indicator */}
                            {review.publicReply && (
                              <div className="flex items-center gap-1 mt-1.5 text-[9px] font-semibold text-emerald-600">
                                <CornerDownRight className="h-3 w-3" />
                                <span>Replied publicly</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Column: Moderation Details workspace (Grid Col Span 7) */}
          <div className="lg:col-span-7">
            {selectedReview ? (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                
                {/* Header info */}
                <div className="bg-slate-50 p-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Audit Workbench</span>
                    <h3 className="font-extrabold text-slate-800 text-sm">{selectedReview.id} Details Console</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Escalated ticket badge link */}
                    {selectedReview.escalatedToSupport && (
                      <span className="bg-red-50 text-red-600 border border-red-100 text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                        <LifeBuoy className="h-3 w-3 animate-pulse" /> Support Ticket {selectedReview.escalatedTicketId}
                      </span>
                    )}
                    {selectedReview.issueResolved ? (
                      <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Issue Resolved
                      </span>
                    ) : (
                      <span className="bg-slate-100 text-slate-500 text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Dispute Active
                      </span>
                    )}
                  </div>
                </div>

                {/* Reviewer detail card */}
                <div className="p-4 border-b border-slate-100 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Reviewer Identity</span>
                    <span className="font-bold text-slate-800 text-sm mt-0.5 block">{getReviewCustomerName(selectedReview)}</span>
                    <span className="text-slate-400 block font-mono mt-0.5">{selectedReview.customerEmail || 'No email provided'}</span>
                    {selectedReview.customerPhone && <span className="text-slate-400 block font-mono">{selectedReview.customerPhone}</span>}
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Posting Metadata</span>
                    <span className="text-slate-500 font-semibold block mt-1">Submitted on: <span className="font-mono text-slate-800 font-bold">{selectedReview.date}</span></span>
                    <div className="flex justify-end my-1">
                      <SourceBadge source={selectedReview.source} />
                    </div>
                    <div className="flex justify-end text-amber-400 mt-1">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star 
                          key={idx} 
                          className={`h-4.5 w-4.5 ${idx < selectedReview.rating ? 'fill-current' : 'text-slate-100'}`} 
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Main review text and keyword highlight */}
                <div className="p-5 bg-slate-950 text-slate-100">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Original Client Review</span>
                  <p className="text-xs leading-relaxed font-semibold italic text-slate-200">
                    "{getReviewText(selectedReview)}"
                  </p>
                  
                  {/* Highlight spam matches */}
                  {containsSpamKeywords(getReviewText(selectedReview)) && (
                    <div className="mt-3 p-2 rounded-lg bg-rose-950/40 border border-rose-900/60 text-[10.5px] text-rose-300 flex items-start gap-1.5">
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                      <div>
                        <span className="font-bold block">Spam Keywords Detected!</span>
                        <span className="text-[9.5px] opacity-90 leading-relaxed block mt-0.5">
                          This comment contains blocklisted terms: <span className="font-mono font-bold uppercase underline">
                            {blocklist.filter(w => getReviewText(selectedReview).toLowerCase().includes(w.toLowerCase())).join(', ')}
                          </span>. It has been highlighted for policy inspection.
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Warn if banned user */}
                  {isReviewerBlocked(selectedReview) && (
                    <div className="mt-3 p-2 rounded-lg bg-rose-950/40 border border-rose-900/60 text-[10.5px] text-rose-300 flex items-start gap-1.5">
                      <UserX className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                      <div>
                        <span className="font-bold block">Banned Reviewer Access Warning!</span>
                        <span className="text-[9.5px] opacity-90 leading-relaxed block mt-0.5">
                          This email or identifier is globally blacklisted in compliance rulebook! Moderation actions are highly advised.
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* MODERATION ACTION GRID */}
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2.5">Moderation Actions</span>
                  <div className="flex flex-wrap gap-2 text-xs">
                    
                    {selectedReview.status !== 'Approved' && (
                      <button
                        onClick={() => handleApprove(selectedReview.id)}
                        className="px-4 py-2 bg-[#16A34A] hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1.5 transition-all shadow-sm"
                      >
                        <Check className="h-4 w-4" /> Approve & Publish
                      </button>
                    )}

                    {selectedReview.status !== 'Rejected' && (
                      <button
                        onClick={() => handleReject(selectedReview.id)}
                        className="px-4 py-2 bg-rose-600/15 hover:bg-rose-600/25 text-rose-600 border border-rose-100 rounded-xl font-bold flex items-center gap-1.5 transition-all"
                      >
                        <X className="h-4 w-4" /> Reject & Remove
                      </button>
                    )}

                    <button
                      onClick={() => handleToggleHide(selectedReview.id)}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl font-bold flex items-center gap-1.5 transition-all"
                    >
                      {selectedReview.status === 'Hidden' ? (
                        <>
                          <Eye className="h-4 w-4" /> Unhide Post
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-4 w-4" /> Hide from Feed
                        </>
                      )}
                    </button>

                    {!selectedReview.isSpam && (
                      <button
                        onClick={() => handleFlagAsSpam(selectedReview.id)}
                        className="px-3 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 border border-amber-100 rounded-xl font-bold flex items-center gap-1.5 transition-all"
                      >
                        <ShieldAlert className="h-4 w-4" /> Report Abusive/Spam
                      </button>
                    )}

                    {(selectedReview.flagged || selectedReview.isSpam) && (
                      <button
                        onClick={() => handleUnflag(selectedReview.id)}
                        className="px-3 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-200 rounded-xl font-bold flex items-center gap-1.5 transition-all"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Clear All Flags
                      </button>
                    )}

                  </div>
                </div>

                {/* RESOLUTION & SUPPORT TICKET ESCALATION */}
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleResolve(selectedReview.id)}
                      className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all shadow-sm border ${
                        selectedReview.issueResolved 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' 
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {selectedReview.issueResolved ? (
                        <>
                          <CheckCircle className="h-3.5 w-3.5" /> Issue Resolved
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5 text-slate-400" /> Mark Dispute Resolved
                        </>
                      )}
                    </button>
                  </div>

                  {!selectedReview.escalatedToSupport ? (
                    <button
                      onClick={() => handleEscalateToSupport(selectedReview)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm shrink-0"
                    >
                      <LifeBuoy className="h-3.5 w-3.5" /> Escalate to Support Desk
                    </button>
                  ) : (
                    <div className="text-[11px] font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-lg px-2 py-1">
                      Synced with Helpdesk: ticket #{selectedReview.escalatedTicketId}
                    </div>
                  )}
                </div>

                {/* INTERACTIVE RESPONSES WORKSPACE */}
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-left">
                  
                  {/* PUBLIC REPLY COMPONENT */}
                  <div className="space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Public Admin Response</span>
                      
                      {selectedReview.publicReply ? (
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1 relative">
                          <span className="text-[9px] font-bold text-slate-400 font-mono block">Published Reply:</span>
                          <p className="text-slate-600 text-[11px] leading-relaxed italic">
                            "{selectedReview.publicReply.message}"
                          </p>
                          <span className="text-[8.5px] text-slate-400 font-mono block mt-2 text-right">
                            {selectedReview.publicReply.repliedBy} • {selectedReview.publicReply.repliedAt}
                          </span>
                          <button
                            onClick={() => {
                              const updated = reviews.map(r => r.id === selectedReview.id ? { ...r, publicReply: undefined } : r);
                              setReviews(updated);
                              saveReviews(updated);
                            }}
                            className="absolute top-1 right-2 text-[10px] text-rose-500 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-slate-400 text-[10px]">
                            Post a public reply that will be visible to everyone on the App Store/website directly below this review.
                          </p>
                          <textarea
                            rows={3}
                            value={publicReplyText}
                            onChange={(e) => setPublicReplyText(e.target.value)}
                            placeholder="Type elegant, helpful public response to reassure reviewer..."
                            className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-700 focus:outline-none focus:border-[#16A34A] focus:bg-white"
                          />
                        </div>
                      )}
                    </div>

                    {!selectedReview.publicReply && (
                      <button
                        onClick={() => handleSendPublicReply(selectedReview.id)}
                        disabled={!publicReplyText.trim()}
                        className="w-full py-2 bg-[#16A34A] text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
                      >
                        <Send className="h-3.5 w-3.5" /> Send Public Response
                      </button>
                    )}
                  </div>

                  {/* PRIVATE MESSAGING TIMELINE */}
                  <div className="space-y-3 flex flex-col justify-between border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-4">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Private Follow-Up (Direct Messenger)</span>
                      
                      {/* Messenger Thread container */}
                      <div className="max-h-[140px] overflow-y-auto space-y-2 mb-2 pr-1 scrollbar-thin">
                        {(!selectedReview.privateMessages || selectedReview.privateMessages.length === 0) ? (
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/65 text-center text-slate-400 italic text-[10.5px]">
                            No private direct follow-up threads active for this client.
                          </div>
                        ) : (
                          selectedReview.privateMessages.map((msg, idx) => {
                            const isAdmin = msg.sender.includes('Admin') || msg.sender.includes('Support') || msg.sender.includes('Tharun');
                            return (
                              <div key={idx} className={`p-2 rounded-xl text-[10.5px] leading-relaxed max-w-[85%] ${
                                isAdmin 
                                  ? 'bg-slate-100 text-slate-700 ml-auto text-right' 
                                  : 'bg-emerald-50 text-emerald-800'
                              }`}>
                                <span className="font-bold block text-[9px] mb-0.5">{msg.sender}</span>
                                <span>{msg.message}</span>
                                <span className="text-[8px] text-slate-400 block mt-1 font-mono">{msg.sentAt}</span>
                              </div>
                            );
                          })
                        )}
                      </div>

                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={privateMsgText}
                          onChange={(e) => setPrivateMsgText(e.target.value)}
                          placeholder="Type customer support direct, private message..."
                          className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-700 focus:outline-none focus:border-[#16A34A] focus:bg-white"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => handleSendPrivateMessage(selectedReview.id)}
                      disabled={!privateMsgText.trim()}
                      className="w-full py-2 bg-slate-800 text-slate-100 hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
                    >
                      <Send className="h-3.5 w-3.5" /> Send Private Message
                    </button>
                  </div>

                </div>

              </div>
            ) : (
              <div className="bg-white border border-slate-100 rounded-2xl p-16 text-center text-slate-400 text-xs">
                <Info className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                <span>Select a customer review from the left sidebar to access the Audit Workbench.</span>
              </div>
            )}
          </div>

        </div>
      )}

      {/* RULES & COMPLIANCE VIEW TAB */}
      {activeTab === 'rules' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200 text-left">
          
          {/* Column 1: Keyword Filtering Policy config */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <ShieldAlert className="h-4.5 w-4.5 text-amber-500" /> Auto-Moderation Keywords
              </h3>
              <p className="text-[10.5px] text-slate-400 font-medium leading-relaxed mt-1">
                Any review submission that contains any of these defined keywords will be automatically flagged for compliance inspection upon arrival, ensuring inappropriate material or promotional scams do not bypass safety checks.
              </p>
            </div>

            {/* Keyword blocklist adding form */}
            <form onSubmit={handleAddKeyword} className="flex gap-2">
              <input
                type="text"
                required
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                placeholder="e.g. discount, promo"
                className="flex-1 px-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:border-[#16A34A]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-[#16A34A] text-white hover:bg-emerald-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
              >
                <Plus className="h-3.5 w-3.5" /> Add Rule
              </button>
            </form>

            {/* Keyword tag list */}
            <div className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 space-y-1.5">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Active Filtering Rules</span>
              <div className="flex flex-wrap gap-1.5 max-h-[220px] overflow-y-auto">
                {blocklist.length === 0 ? (
                  <span className="text-[10.5px] text-slate-400 italic block">No active keyword rules defined.</span>
                ) : (
                  blocklist.map((word) => (
                    <span 
                      key={word}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-100/50 text-rose-700 font-bold font-mono text-[9.5px]"
                    >
                      {word}
                      <button 
                        type="button" 
                        onClick={() => handleRemoveKeyword(word)}
                        className="hover:text-rose-900 font-extrabold focus:outline-none ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* System recommendation warning info */}
            <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl text-[10px] text-amber-800 leading-relaxed flex gap-2">
              <Info className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
              <div>
                <span className="font-bold block">Compliance Guidance</span>
                Adding terms like "discount", "cheap", "bitcoin", or "invest" is standard for waste logistics management software. This completely blocks bots from spamming your customer feedback forum.
              </div>
            </div>
          </div>

          {/* Column 2: Block Repeated Spam Reviewers ledger */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <UserX className="h-4.5 w-4.5 text-rose-500" /> Blacklisted Spam Reviewers
              </h3>
              <p className="text-[10.5px] text-slate-400 font-medium leading-relaxed mt-1">
                Completely block repeated spam reviewers or suspicious automated bot accounts. Any reviews posted by these email identifiers will automatically default to rejected status.
              </p>
            </div>

            {/* Block emails adding form */}
            <form onSubmit={handleAddBlockedEmail} className="flex gap-2">
              <input
                type="email"
                required
                value={newBlockedEmail}
                onChange={(e) => setNewBlockedEmail(e.target.value)}
                placeholder="spam-sender@gmail.com"
                className="flex-1 px-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:border-[#16A34A]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-rose-600 text-white hover:bg-rose-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
              >
                <UserX className="h-3.5 w-3.5" /> Block Sender
              </button>
            </form>

            {/* Blocked Accounts list table */}
            <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
              <div className="p-2 border-b border-slate-100 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                Blocked Accounts Ledger
              </div>
              <div className="max-h-[220px] overflow-y-auto divide-y divide-slate-100 text-xs font-semibold">
                {blockedEmails.length === 0 ? (
                  <div className="p-4 text-center text-slate-400 italic">No emails blocked currently.</div>
                ) : (
                  blockedEmails.map((email) => (
                    <div key={email} className="flex items-center justify-between p-2 hover:bg-slate-100/50">
                      <span className="font-mono text-slate-700 truncate max-w-[150px]" title={email}>{email}</span>
                      <button
                        onClick={() => handleRemoveBlockedEmail(email)}
                        className="text-emerald-600 hover:text-emerald-800 hover:underline font-bold text-[10px]"
                      >
                        Restore Rights
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Column 3: Audit Session Moderation History */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <FileText className="h-4.5 w-4.5 text-[#16A34A]" /> Session Moderation History
              </h3>
              <p className="text-[10.5px] text-slate-400 font-medium leading-relaxed mt-1">
                A live secure ledger detailing your administrative actions taken regarding reviews and compliance settings during this operational session.
              </p>
            </div>

            {/* Moderation log loop table */}
            <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-950 text-slate-100 text-left">
              <div className="p-2 border-b border-slate-800 text-[9px] font-bold text-slate-400 uppercase tracking-widest bg-slate-900/50 flex items-center justify-between">
                <span>Action Record</span>
                <span className="text-[#16A34A]">SECURE CONNECTION</span>
              </div>
              
              <div className="max-h-[280px] overflow-y-auto divide-y divide-slate-800 text-[10.5px]">
                {moderationHistory.length === 0 ? (
                  <div className="p-6 text-center text-slate-500 italic">No moderation actions recorded in current session. Active logging operational.</div>
                ) : (
                  moderationHistory.map((log) => (
                    <div key={log.id} className="p-2.5 hover:bg-slate-900/50 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#16A34A]">{log.action}</span>
                        <span className="text-[9px] text-slate-500 font-mono">{log.timestamp}</span>
                      </div>
                      <span className="text-slate-400 font-mono text-[9px] block">Target ID: {log.reviewId} ({log.targetName})</span>
                      <p className="text-slate-300 text-[9.5px] italic mt-0.5 leading-relaxed">
                        {log.details}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
