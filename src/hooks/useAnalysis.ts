'use client';

import { useQuery, useMutation } from '@tanstack/react-query';

const API_BASE = '/api';

// Analyze a website
export function useAnalyzeWebsite() {
  return useMutation({
    mutationFn: async ({ url, leadId }: { url: string; leadId?: string }) => {
      const res = await fetch(`${API_BASE}/analysis/website`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, leadId }),
      });
      if (!res.ok) throw new Error('Website analysis failed');
      return res.json();
    },
  });
}

// Get analysis for a lead
export function useLeadAnalysis(leadId: string) {
  return useQuery({
    queryKey: ['lead-analysis', leadId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/analysis/${leadId}`);
      if (!res.ok) throw new Error('Failed to fetch analysis');
      return res.json();
    },
    enabled: !!leadId,
  });
}

// Generate AI analysis
export function useGenerateAIAnalysis() {
  return useMutation({
    mutationFn: async (leadId: string) => {
      const res = await fetch(`${API_BASE}/analysis/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId }),
      });
      if (!res.ok) throw new Error('AI analysis generation failed');
      return res.json();
    },
  });
}
