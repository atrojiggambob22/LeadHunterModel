'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { OutreachRequest } from '@/types';

const API_BASE = '/api';

// Generate outreach message
export function useGenerateOutreach() {
  return useMutation({
    mutationFn: async (data: OutreachRequest) => {
      const res = await fetch(`${API_BASE}/outreach/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to generate message');
      return res.json();
    },
  });
}

// Send email
export function useSendEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ leadId, message }: { leadId: string; message: string }) => {
      const res = await fetch(`${API_BASE}/outreach/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, message, type: 'email' }),
      });
      if (!res.ok) throw new Error('Failed to send email');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outreach-messages'] });
    },
  });
}

// Get outreach messages for a lead
export function useOutreachMessages(leadId: string) {
  return useQuery({
    queryKey: ['outreach-messages', leadId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/outreach/${leadId}`);
      if (!res.ok) throw new Error('Failed to fetch messages');
      return res.json();
    },
    enabled: !!leadId,
  });
}

// Save outreach template
export function useSaveTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { name: string; type: string; tone: string; content: string; isDefault?: boolean }) => {
      const res = await fetch(`${API_BASE}/outreach/templates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to save template');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outreach-templates'] });
    },
  });
}

// Get outreach templates
export function useOutreachTemplates() {
  return useQuery({
    queryKey: ['outreach-templates'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/outreach/templates`);
      if (!res.ok) throw new Error('Failed to fetch templates');
      return res.json();
    },
  });
}
