'use client';

import { useState } from 'react';
import { useSearchBusinesses, useSaveLead } from '@/hooks/useLeads';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select } from '@/components/ui/select';
import type { BusinessSearchParams, BusinessResult } from '@/types';
import { getPriorityFromScore, formatRating } from '@/lib/utils';
import {
  Search,
  Globe,
  GlobeOff,
  Star,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  Save,
  Loader2,
  Copy,
  MessageCircle,
} from 'lucide-react';

const countries = [
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'CA', label: 'Canada' },
  { value: 'AU', label: 'Australia' },
  { value: 'DE', label: 'Germany' },
  { value: 'FR', label: 'France' },
  { value: 'ES', label: 'Spain' },
  { value: 'IT', label: 'Italy' },
  { value: 'BR', label: 'Brazil' },
  { value: 'IN', label: 'India' },
  { value: 'JP', label: 'Japan' },
  { value: 'NG', label: 'Nigeria' },
  { value: 'ZA', label: 'South Africa' },
  { value: 'KE', label: 'Kenya' },
  { value: 'GH', label: 'Ghana' },
];

const categories = [
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'retail', label: 'Retail Store' },
  { value: 'dentist', label: 'Dentist' },
  { value: 'doctor', label: 'Medical Clinic' },
  { value: 'lawyer', label: 'Law Firm' },
  { value: 'plumber', label: 'Plumber' },
  { value: 'electrician', label: 'Electrician' },
  { value: 'mechanic', label: 'Auto Repair' },
  { value: 'beauty', label: 'Beauty Salon' },
  { value: 'fitness', label: 'Fitness Center' },
  { value: 'real_estate', label: 'Real Estate' },
  { value: 'accountant', label: 'Accountant' },
  { value: 'photographer', label: 'Photographer' },
  { value: 'contractor', label: 'Contractor' },
];

export default function SearchPage() {
  const [params, setParams] = useState<BusinessSearchParams>({});
  const searchMutation = useSearchBusinesses();
  const saveLeadMutation = useSaveLead();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchMutation.mutate({ ...params, page: 1, limit: 20 });
  };

  const handleSaveLead = async (lead: BusinessResult) => {
    setSavingId(lead.id);
    try {
      await saveLeadMutation.mutateAsync(lead);
    } finally {
      setSavingId(null);
    }
  };

const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // ignore
    }
  };

  const searchData = searchMutation.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Search Leads</h1>
        <p className="text-muted-foreground">
          Discover businesses worldwide that need web development services.
        </p>
      </div>

      {/* Search Form */}
      <Card>
        <CardHeader>
          <CardTitle>Search Criteria</CardTitle>
          <CardDescription>
            Fill in the details to find high-quality leads.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Select
                id="country"
                options={countries}
                placeholder="Select country"
                value={params.country || ''}
                onChange={(e) => setParams({ ...params, country: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State/Province</Label>
              <Input
                id="state"
                placeholder="e.g. California"
                value={params.state || ''}
                onChange={(e) => setParams({ ...params, state: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                placeholder="e.g. Los Angeles"
                value={params.city || ''}
                onChange={(e) => setParams({ ...params, city: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Business Category</Label>
              <Select
                id="category"
                options={categories}
                placeholder="Select category"
                value={params.category || ''}
                onChange={(e) => setParams({ ...params, category: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="keywords">Keywords</Label>
              <Input
                id="keywords"
                placeholder="e.g. pizza, bakery"
                value={params.keywords || ''}
                onChange={(e) => setParams({ ...params, keywords: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minRating">Min Rating</Label>
              <Select
                id="minRating"
                options={[
                  { value: '3', label: '3+ Stars' },
                  { value: '4', label: '4+ Stars' },
                  { value: '4.5', label: '4.5+ Stars' },
                ]}
                placeholder="Any rating"
                value={params.minRating?.toString() || ''}
                onChange={(e) => setParams({ ...params, minRating: e.target.value ? Number(e.target.value) : undefined })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="recentlyActive">Recently Active</Label>
              <Select
                id="recentlyActive"
                options={[
                  { value: '30', label: 'Last 30 days' },
                  { value: '90', label: 'Last 90 days' },
                  { value: '180', label: 'Last 180 days' },
                ]}
                placeholder="Any"
                value={params.recentlyActive || ''}
                onChange={(e) => setParams({ ...params, recentlyActive: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Website Status</Label>
              <Select
                options={[
                  { value: 'no', label: 'No Website' },
                  { value: 'yes', label: 'Has Website' },
                  { value: 'any', label: 'Any' },
                ]}
                placeholder="Any"
                value={params.noWebsite ? 'no' : params.hasWebsite ? 'yes' : 'any'}
                onChange={(e) => {
                  const val = e.target.value;
                  setParams({
                    ...params,
                    hasWebsite: val === 'yes' ? true : val === 'any' ? null : undefined,
                    noWebsite: val === 'no' ? true : undefined,
                  });
                }}
              />
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full" disabled={searchMutation.isPending}>
                {searchMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Search className="mr-2 h-4 w-4" />
                )}
                Search
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Results */}
  {searchMutation.isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="mb-2 h-5 w-3/4" />
                <Skeleton className="mb-2 h-4 w-1/2" />
                <Skeleton className="mb-2 h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

{searchData && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Found {searchData.total} results
              {searchData.provider === 'contextual' && (
                <span className="ml-2 text-xs text-amber-500">
                  (limited — connect a Google Places API key for richer results with ratings & reviews)
                </span>
              )}
              {searchData.provider === 'OpenStreetMap' && (
                <span className="ml-2 text-xs text-emerald-500">
                  (real business data from OpenStreetMap)
                </span>
              )}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {searchData.results.map((lead: BusinessResult) => {
              const priority = getPriorityFromScore(lead.opportunityScore);
              return (
                <Card key={lead.id} className="flex flex-col">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{lead.businessName}</CardTitle>
                        {lead.category && (
                          <CardDescription>{lead.category}</CardDescription>
                        )}
                      </div>
                      <Badge variant={priority.color === 'emerald' ? 'success' : priority.color === 'blue' ? 'info' : priority.color === 'amber' ? 'warning' : 'outline'}>
                        {priority.stars} {lead.opportunityScore}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-2 text-sm">
                    {lead.address && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span>{lead.address}</span>
                      </div>
                    )}
                    {lead.googleRating && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Star className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span>{formatRating(lead.googleRating)} ({lead.reviewCount} reviews)</span>
                      </div>
                    )}
                    {lead.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        <span>{lead.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      {lead.hasWebsite ? (
                        <Globe className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      ) : (
                        <GlobeOff className="h-3.5 w-3.5 shrink-0 text-destructive" />
                      )}
                      <span>{lead.hasWebsite ? 'Has Website' : 'No Website'}</span>
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-wrap gap-1.5 border-t pt-3">
                    {lead.website && (
                      <a href={lead.website} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                    )}
                    {lead.email && (
                      <Button variant="ghost" size="sm" onClick={() => copyToClipboard(lead.email!, 'email')}>
                        {copiedField === 'email' ? <span className="text-xs">Copied!</span> : <Mail className="h-3.5 w-3.5" />}
                      </Button>
                    )}
                    {lead.phone && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(lead.phone!, 'phone')}>
                          {copiedField === 'phone' ? <span className="text-xs">Copied!</span> : <Copy className="h-3.5 w-3.5" />}
                        </Button>
                        <a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="sm">
                            <MessageCircle className="h-3.5 w-3.5" />
                          </Button>
                        </a>
                      </>
                    )}
                    <div className="flex-1" />
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleSaveLead(lead)}
                      disabled={savingId === lead.id}
                    >
                      {savingId === lead.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              );
})}
          </div>
        </div>
      )}
    </div>
  );
}
