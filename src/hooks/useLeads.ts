'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { LeadFilters, BusinessSearchParams, BusinessResult } from '@/types';

const API_BASE = '/api';

// Fetch leads with filters
export function useLeads(filters: LeadFilters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });

  return useQuery({
    queryKey: ['leads', filters],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/leads?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch leads');
      return res.json();
    },
  });
}

// Fetch a single lead
export function useLead(id: string) {
  return useQuery({
    queryKey: ['lead', id],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/leads/${id}`);
      if (!res.ok) throw new Error('Failed to fetch lead');
      return res.json();
    },
    enabled: !!id,
  });
}

// Search businesses
export function useSearchBusinesses() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: BusinessSearchParams) => {
      const res = await fetch(`${API_BASE}/leads/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error('Search failed');
      return res.json() as Promise<{ results: BusinessResult[]; total: number; provider: string }>;
    },
    onSuccess: (data) => {
      // Cache individual leads
      data.results.forEach((lead) => {
        queryClient.setQueryData(['lead', lead.id], lead);
      });
    },
  });
}

// Save a lead
export function useSaveLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (lead: Partial<BusinessResult>) => {
      const res = await fetch(`${API_BASE}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead),
      });
      if (!res.ok) throw new Error('Failed to save lead');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

// Update lead (status, notes, tags, etc.)
export function useUpdateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; [key: string]: unknown }) => {
      const res = await fetch(`${API_BASE}/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update lead');
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['lead', variables.id] });
    },
  });
}

// Delete lead
export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_BASE}/leads/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete lead');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

// Fetch dashboard stats
export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/leads/stats`);
      if (!res.ok) throw new Error('Failed to fetch stats');
      return res.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

// Export leads
export function useExportLeads() {
  return useMutation({
    mutationFn: async ({ format, filters }: { format: 'csv' | 'excel' | 'pdf'; filters?: LeadFilters }) => {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.set(key, String(value));
          }
        });
      }
      params.set('format', format);
      const res = await fetch(`${API_BASE}/export?${params.toString()}`);
      if (!res.ok) throw new Error('Export failed');
      return res.blob();
    },
  });
}
