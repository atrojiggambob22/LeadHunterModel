import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const leadSearchSchema = z.object({
  country: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  category: z.string().optional(),
  keywords: z.string().optional(),
  minRating: z.number().min(0).max(5).optional(),
  minReviews: z.number().min(0).optional(),
  recentlyActive: z.string().optional(),
  hasWebsite: z.boolean().optional().nullable(),
  noWebsite: z.boolean().optional().nullable(),
  opportunityScoreMin: z.number().min(0).max(100).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
});

export const leadFiltersSchema = z.object({
  status: z.string().optional(),
  priority: z.string().optional(),
  noWebsite: z.boolean().optional(),
  poorWebsite: z.boolean().optional(),
  recentlyActive: z.boolean().optional(),
  highReviewCount: z.boolean().optional(),
  hasEmail: z.boolean().optional(),
  hasPhone: z.boolean().optional(),
  hasFacebook: z.boolean().optional(),
  hasInstagram: z.boolean().optional(),
  opportunityScoreMin: z.number().min(0).max(100).optional(),
  opportunityScoreMax: z.number().min(0).max(100).optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  category: z.string().optional(),
  search: z.string().optional(),
  tags: z.string().optional(),
  isFavorited: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export const outreachSchema = z.object({
  leadId: z.string().min(1),
  type: z.enum(['email', 'whatsapp', 'facebook', 'linkedin']),
  tone: z.enum(['friendly', 'professional', 'casual', 'premium']).default('professional'),
  customMessage: z.string().optional(),
});

export const outreachTemplateSchema = z.object({
  name: z.string().min(2, 'Template name is required'),
  type: z.enum(['email', 'whatsapp', 'facebook', 'linkedin']),
  tone: z.enum(['friendly', 'professional', 'casual', 'premium']).default('professional'),
  content: z.string().min(10, 'Template content must be at least 10 characters'),
  isDefault: z.boolean().default(false),
});

export const updateLeadStatusSchema = z.object({
  status: z.enum([
    'NOT_CONTACTED',
    'CONTACTED',
    'WAITING',
    'REPLIED',
    'MEETING_SCHEDULED',
    'PROPOSAL_SENT',
    'WON',
    'LOST',
  ]),
});

export const updateLeadSchema = z.object({
  notes: z.string().optional(),
  tags: z.string().optional(),
  isFavorited: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  status: z.string().optional(),
});

