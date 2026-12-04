export interface BusinessSearchParams {
  country?: string;
  state?: string;
  city?: string;
  category?: string;
  keywords?: string;
  minRating?: number;
  minReviews?: number;
  recentlyActive?: string; // "30" | "90" | "180"
  hasWebsite?: boolean | null;
  noWebsite?: boolean | null;
  opportunityScoreMin?: number;
  page?: number;
  limit?: number;
}

export interface BusinessResult {
  id: string;
  businessName: string;
  category?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  facebookPage?: string;
  instagram?: string;
  linkedIn?: string;
  googleRating?: number;
  reviewCount?: number;
  businessStatus?: string;
  openingHours?: string;
  lastReviewDate?: string;
  hasWebsite: boolean;
  opportunityScore: number;
  priority?: string;
  placeId?: string;
  lat?: number;
  lng?: number;
}

export interface LeadFilters {
  status?: string;
  priority?: string;
  noWebsite?: boolean;
  poorWebsite?: boolean;
  recentlyActive?: boolean;
  highReviewCount?: boolean;
  hasEmail?: boolean;
  hasPhone?: boolean;
  hasFacebook?: boolean;
  hasInstagram?: boolean;
  opportunityScoreMin?: number;
  opportunityScoreMax?: number;
  country?: string;
  city?: string;
  category?: string;
  search?: string;
  tags?: string;
  isFavorited?: boolean;
  isArchived?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface WebsiteAnalysisResult {
  hasSSL: boolean;
  isMobileResponsive: boolean;
  performanceScore: number;
  loadingSpeed: number;
  brokenLinksCount: number;
  seoScore: number;
  accessibilityScore: number;
  hasContactForm: boolean;
  modernUIDesign: boolean;
  visualFreshness: number;
  estimatedDesignEra: string;
  qualityScore: number;
  needsWebsite: boolean;
  aiSummary: string;
}

export interface DashboardStats {
  totalLeads: number;
  noWebsite: number;
  poorWebsite: number;
  recentlyActive: number;
  highOpportunity: number;
  contacted: number;
  replies: number;
  meetingsScheduled: number;
  conversionRate: number;
  leadsByStatus: { status: string; count: number }[];
  leadsByPriority: { priority: string; count: number }[];
  leadsOverTime: { date: string; count: number }[];
  outreachOverTime: { date: string; sent: number; opened: number; replied: number }[];
}

export interface OutreachRequest {
  leadId: string;
  type: 'email' | 'whatsapp' | 'facebook' | 'linkedin';
  tone?: 'friendly' | 'professional' | 'casual' | 'premium';
  customMessage?: string;
}

export interface OutreachTemplateData {
  id?: string;
  name: string;
  type: string;
  tone: string;
  content: string;
  isDefault?: boolean;
}

export type LeadStatusType = 'NOT_CONTACTED' | 'CONTACTED' | 'WAITING' | 'REPLIED' | 'MEETING_SCHEDULED' | 'PROPOSAL_SENT' | 'WON' | 'LOST';
export type LeadPriorityType = 'EXCELLENT' | 'HIGH' | 'GOOD' | 'LOW' | 'SKIP';

export const LEAD_STATUS_LABELS: Record<LeadStatusType, string> = {
  NOT_CONTACTED: 'Not Contacted',
  CONTACTED: 'Contacted',
  WAITING: 'Waiting',
  REPLIED: 'Replied',
  MEETING_SCHEDULED: 'Meeting Scheduled',
  PROPOSAL_SENT: 'Proposal Sent',
  WON: 'Won',
  LOST: 'Lost',
};

export const LEAD_PRIORITY_LABELS: Record<LeadPriorityType, { label: string; stars: string }> = {
  EXCELLENT: { label: 'Excellent Lead', stars: '⭐⭐⭐⭐⭐' },
  HIGH: { label: 'High Priority', stars: '⭐⭐⭐⭐' },
  GOOD: { label: 'Good Opportunity', stars: '⭐⭐⭐' },
  LOW: { label: 'Low Priority', stars: '⭐⭐' },
  SKIP: { label: 'Skip', stars: '⭐' },
};

export const OPPORTUNITY_SCORE_CUTOFFS = {
  EXCELLENT: 80,
  HIGH: 60,
  GOOD: 40,
  LOW: 20,
};

