import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRating(rating: number | null | undefined): string {
  if (!rating) return 'N/A';
  return rating.toFixed(1);
}

export function truncate(str: string, length: number = 100): string {
  if (str.length <= length) return str;
  return str.substring(0, length) + '...';
}

export function getPriorityFromScore(score: number | null | undefined): { label: string; stars: string; color: string } {
  if (!score) return { label: 'No Score', stars: '', color: 'gray' };
  if (score >= 80) return { label: 'Excellent Lead', stars: '⭐⭐⭐⭐⭐', color: 'emerald' };
  if (score >= 60) return { label: 'High Priority', stars: '⭐⭐⭐⭐', color: 'blue' };
  if (score >= 40) return { label: 'Good Opportunity', stars: '⭐⭐⭐', color: 'amber' };
  if (score >= 20) return { label: 'Low Priority', stars: '⭐⭐', color: 'orange' };
  return { label: 'Skip', stars: '⭐', color: 'gray' };
}

export function calculateOpportunityScore(data: {
  hasWebsite: boolean;
  googleRating?: number | null;
  reviewCount?: number | null;
  lastReviewDate?: Date | string | null;
  hasFacebook?: boolean;
  hasInstagram?: boolean;
  analysisQualityScore?: number | null;
}): number {
  let score = 0;

  // No website = high opportunity (30 points)
  if (!data.hasWebsite) {
    score += 30;
  }

  // Website quality (inverse - worse website = better opportunity)
  if (data.hasWebsite && data.analysisQualityScore !== null && data.analysisQualityScore !== undefined) {
    score += Math.max(0, 20 - data.analysisQualityScore * 0.2);
  }

  // High rating (15 points)
  if (data.googleRating && data.googleRating >= 4) {
    score += 15;
  } else if (data.googleRating && data.googleRating >= 3) {
    score += 10;
  }

  // High review count (15 points)
  if (data.reviewCount && data.reviewCount >= 100) {
    score += 15;
  } else if (data.reviewCount && data.reviewCount >= 50) {
    score += 10;
  } else if (data.reviewCount && data.reviewCount >= 10) {
    score += 5;
  }

  // Recently active (20 points)
  if (data.lastReviewDate) {
    const daysSinceLastReview = Math.floor(
      (Date.now() - new Date(data.lastReviewDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceLastReview <= 30) score += 20;
    else if (daysSinceLastReview <= 90) score += 15;
    else if (daysSinceLastReview <= 180) score += 10;
  }

  // Social presence (10 points each)
  if (data.hasFacebook) score += 10;
  if (data.hasInstagram) score += 10;

  return Math.min(100, Math.max(0, score));
}

export function buildGoogleMapsSearchUrl(params: {
  query?: string;
  lat?: number;
  lng?: number;
}): string {
  const base = 'https://maps.googleapis.com/maps/api/place/textsearch/json';
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return '';
  
  const searchQuery = params.query || 'business';
  return `${base}?query=${encodeURIComponent(searchQuery)}&key=${apiKey}`;
}

export function generateWhatsAppLink(phone: string, message?: string): string {
  const cleaned = phone.replace(/[^0-9]/g, '');
  const url = `https://wa.me/${cleaned}`;
  if (message) {
    return `${url}?text=${encodeURIComponent(message)}`;
  }
  return url;
}

export function copyToClipboard(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    return navigator.clipboard.writeText(text);
  }
  return Promise.reject(new Error('Clipboard not available'));
}

