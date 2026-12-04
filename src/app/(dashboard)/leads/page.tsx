'use client';

import { useState } from 'react';
import { useLeads, useUpdateLead, useExportLeads } from '@/hooks/useLeads';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select } from '@/components/ui/select';
import Link from 'next/link';
import type { LeadFilters, LeadPriorityType, LeadStatusType } from '@/types';
import { getPriorityFromScore, formatDate } from '@/lib/utils';
import {
  Search,
  Filter,
  Download,
  Star,
  Heart,
  Archive,
  MoreHorizontal,
  MapPin,
  Globe,
  GlobeOff,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react';

const statusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'NOT_CONTACTED', label: 'Not Contacted' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'WAITING', label: 'Waiting' },
  { value: 'REPLIED', label: 'Replied' },
  { value: 'MEETING_SCHEDULED', label: 'Meeting Scheduled' },
  { value: 'PROPOSAL_SENT', label: 'Proposal Sent' },
  { value: 'WON', label: 'Won' },
  { value: 'LOST', label: 'Lost' },
];

const priorityOptions = [
  { value: '', label: 'All Priorities' },
  { value: 'EXCELLENT', label: 'Excellent Lead' },
  { value: 'HIGH', label: 'High Priority' },
  { value: 'GOOD', label: 'Good Opportunity' },
  { value: 'LOW', label: 'Low Priority' },
  { value: 'SKIP', label: 'Skip' },
];

export default function LeadsPage() {
  const [filters, setFilters] = useState<LeadFilters>({ page: 1, limit: 20 });
  const [searchTerm, setSearchTerm] = useState('');
  const { data, isLoading, error } = useLeads(filters);
  const updateLeadMutation = useUpdateLead();
  const exportMutation = useExportLeads();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({ ...filters, search: searchTerm, page: 1 });
  };

  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    try {
      const blob = await exportMutation.mutateAsync({ format, filters });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${Date.now()}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // handle error
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    await updateLeadMutation.mutateAsync({ id, status });
  };

  const handleToggleFavorite = async (id: string, current: boolean) => {
    await updateLeadMutation.mutateAsync({ id, isFavorited: !current });
  };

  const priorityBadgeVariant = (priority: string | null) => {
    switch (priority) {
      case 'EXCELLENT': return 'success' as const;
      case 'HIGH': return 'info' as const;
      case 'GOOD': return 'warning' as const;
      default: return 'outline' as const;
    }
  };

  const statusBadgeVariant = (status: string | null) => {
    switch (status) {
      case 'WON': return 'success' as const;
      case 'LOST': return 'destructive' as const;
      case 'CONTACTED': case 'REPLIED': case 'MEETING_SCHEDULED': return 'info' as const;
      default: return 'outline' as const;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Leads</h1>
          <p className="text-muted-foreground">
            Manage and track your saved leads.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleExport('csv')} disabled={exportMutation.isPending}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => handleExport('excel')} disabled={exportMutation.isPending}>
            <Download className="mr-2 h-4 w-4" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSearch} className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search leads..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </form>
            <Select
              options={statusOptions}
              value={filters.status || ''}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="w-40"
            />
            <Select
              options={priorityOptions}
              value={filters.priority || ''}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}
              className="w-40"
            />
            <Select
              options={[
                { value: '', label: 'Sort by' },
                { value: 'opportunityScore_desc', label: 'Score: High to Low' },
                { value: 'opportunityScore_asc', label: 'Score: Low to High' },
                { value: 'createdAt_desc', label: 'Newest First' },
                { value: 'createdAt_asc', label: 'Oldest First' },
                { value: 'googleRating_desc', label: 'Rating: High to Low' },
                { value: 'reviewCount_desc', label: 'Reviews: High to Low' },
              ]}
              value={filters.sortBy ? `${filters.sortBy}_${filters.sortOrder || 'desc'}` : ''}
              onChange={(e) => {
                const val = e.target.value;
                if (val) {
                  const [sortBy, sortOrder] = val.split('_');
                  setFilters({ ...filters, sortBy, sortOrder: sortOrder as 'asc' | 'desc' });
                } else {
                  setFilters({ ...filters, sortBy: undefined, sortOrder: undefined });
                }
              }}
              className="w-44"
            />
            <Button variant="ghost" size="icon" onClick={() => setFilters({ page: 1, limit: 20 })}>
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Leads List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardContent className="p-6 text-center text-destructive">
            Failed to load leads. Please try again.
          </CardContent>
        </Card>
      ) : data?.leads?.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Heart className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No leads yet</h3>
            <p className="text-sm text-muted-foreground">
              Start by searching for businesses to add as leads.
            </p>
            <Link href="/search">
              <Button className="mt-4">Search for Leads</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {data?.leads?.map((lead: any) => {
            const priority = getPriorityFromScore(lead.opportunityScore);
            return (
              <Link key={lead.id} href={`/leads/${lead.id}`}>
                <Card className="transition-colors hover:bg-accent/50">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold truncate">{lead.businessName}</h3>
                          {lead.isFavorited && (
                            <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                          {lead.category && <span>{lead.category}</span>}
                          {lead.city && (
                            <>
                              <span>·</span>
                              <MapPin className="h-3 w-3" />
                              <span>{lead.city}{lead.state ? `, ${lead.state}` : ''}</span>
                            </>
                          )}
                          {lead.googleRating && (
                            <>
                              <span>·</span>
                              <span>★ {lead.googleRating.toFixed(1)} ({lead.reviewCount})</span>
                            </>
                          )}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Badge variant={priorityBadgeVariant(lead.priority)}>
                            {priority.stars} {lead.opportunityScore}
                          </Badge>
                          <Badge variant={statusBadgeVariant(lead.status)}>
                            {lead.status?.replace(/_/g, ' ')}
                          </Badge>
                          {!lead.hasWebsite && (
                            <Badge variant="destructive">
                              <GlobeOff className="mr-1 h-3 w-3" />
                              No Website
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            handleToggleFavorite(lead.id, lead.isFavorited);
                          }}
                        >
                          <Heart className={`h-4 w-4 ${lead.isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            handleStatusChange(lead.id, lead.status === 'ARCHIVED' ? 'NOT_CONTACTED' : 'ARCHIVED');
                          }}
                        >
                          <Archive className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}

          {/* Pagination */}
          {data?.total > 1 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-sm text-muted-foreground">
                Showing page {filters.page} of {Math.ceil((data?.total || 0) / (filters.limit || 20))}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters({ ...filters, page: (filters.page || 1) - 1 })}
                  disabled={!filters.page || filters.page <= 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters({ ...filters, page: (filters.page || 1) + 1 })}
                  disabled={(filters.page || 1) * (filters.limit || 20) >= (data?.total || 0)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
