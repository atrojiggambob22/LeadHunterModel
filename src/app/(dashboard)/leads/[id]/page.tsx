'use client';

import { use, useState } from 'react';
import { useLead, useUpdateLead, useDeleteLead } from '@/hooks/useLeads';
import { useLeadAnalysis, useGenerateAIAnalysis } from '@/hooks/useAnalysis';
import { useOutreachMessages, useGenerateOutreach } from '@/hooks/useOutreach';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { getPriorityFromScore, formatDate } from '@/lib/utils';
import {
  ArrowLeft,
  Globe,
  GlobeOff,
  MapPin,
  Phone,
  Mail,
  Star,
  ExternalLink,
  Heart,
  Archive,
  Trash2,
  MessageCircle,
  Copy,
  Save,
  Sparkles,
  Loader2,
  Bot,
  Check,
  ThumbsUp,
  Share2,
  Briefcase,
} from 'lucide-react';

const toneOptions = [
  { value: 'friendly', label: 'Friendly' },
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'premium', label: 'Premium' },
];

const statusUpdateOptions = [
  { value: 'NOT_CONTACTED', label: 'Not Contacted' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'WAITING', label: 'Waiting' },
  { value: 'REPLIED', label: 'Replied' },
  { value: 'MEETING_SCHEDULED', label: 'Meeting Scheduled' },
  { value: 'PROPOSAL_SENT', label: 'Proposal Sent' },
  { value: 'WON', label: 'Won' },
  { value: 'LOST', label: 'Lost' },
];

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: lead, isLoading, error } = useLead(id);
  const updateLeadMutation = useUpdateLead();
  const deleteLeadMutation = useDeleteLead();
  const { data: analysis } = useLeadAnalysis(id);
  const generateAnalysisMutation = useGenerateAIAnalysis();
  const generateOutreachMutation = useGenerateOutreach();
  const { data: messages } = useOutreachMessages(id);

  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');
  const [selectedTone, setSelectedTone] = useState('professional');
  const [outreachType, setOutreachType] = useState('email');
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleSaveNotes = async () => {
    await updateLeadMutation.mutateAsync({ id, notes, tags });
  };

  const handleGenerateAnalysis = async () => {
    await generateAnalysisMutation.mutateAsync(id);
  };

  const handleGenerateMessage = async () => {
    const result = await generateOutreachMutation.mutateAsync({
      leadId: id,
      type: outreachType as 'email' | 'whatsapp' | 'facebook' | 'linkedin',
      tone: selectedTone as 'friendly' | 'professional' | 'casual' | 'premium',
    });
    setGeneratedMessage(result.message);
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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="p-12 text-center">
        <h2 className="text-xl font-semibold">Lead not found</h2>
        <Link href="/leads">
          <Button className="mt-4">Back to Leads</Button>
        </Link>
      </div>
    );
  }

  const priority = getPriorityFromScore(lead.opportunityScore);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/leads">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{lead.businessName}</h1>
            <p className="text-muted-foreground">{lead.category}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => updateLeadMutation.mutateAsync({ id, isFavorited: !lead.isFavorited })}
          >
            <Heart className={`mr-2 h-4 w-4 ${lead.isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
            {lead.isFavorited ? 'Favorited' : 'Favorite'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => updateLeadMutation.mutateAsync({ id, isArchived: !lead.isArchived })}
          >
            <Archive className="mr-2 h-4 w-4" />
            {lead.isArchived ? 'Unarchive' : 'Archive'}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => { if (confirm('Delete this lead?')) deleteLeadMutation.mutateAsync(id); }}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Lead Info */}
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Business Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant={priority.color === 'emerald' ? 'success' : priority.color === 'blue' ? 'info' : priority.color === 'amber' ? 'warning' : 'outline'} className="text-sm">
                  {priority.stars} Score: {lead.opportunityScore}
                </Badge>
                <Badge>{lead.status?.replace(/_/g, ' ')}</Badge>
              </div>

              {lead.address && (
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>{lead.address}</span>
                </div>
              )}
              {lead.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>{lead.phone}</span>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(lead.phone, 'phone')}>
                    {copiedField === 'phone' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </Button>
                  <a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm">
                      <MessageCircle className="h-3 w-3" />
                    </Button>
                  </a>
                </div>
              )}
              {lead.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{lead.email}</span>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(lead.email, 'email')}>
                    {copiedField === 'email' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </Button>
                </div>
              )}
              {lead.googleRating && (
                <div className="flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 shrink-0 text-amber-500" />
                  <span>{lead.googleRating.toFixed(1)} ({lead.reviewCount} reviews)</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm">
                {lead.hasWebsite ? (
                  <>
                    <Globe className="h-4 w-4 shrink-0 text-emerald-500" />
                    <a href={lead.website} target="_blank" rel="noopener noreferrer" className="truncate text-primary hover:underline">
                      {lead.website}
                    </a>
                    <a href={lead.website} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </a>
                  </>
                ) : (
                  <>
                    <GlobeOff className="h-4 w-4 shrink-0 text-destructive" />
                    <span className="font-medium text-destructive">No Website Found</span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {lead.facebookPage && (
                  <a href={lead.facebookPage} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <ThumbsUp className="mr-1 h-3 w-3" /> Facebook
                    </Button>
                  </a>
                )}
                {lead.instagram && (
                  <a href={lead.instagram} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <Share2 className="mr-1 h-3 w-3" /> Instagram
                    </Button>
                  </a>
                )}
                {lead.linkedIn && (
                  <a href={lead.linkedIn} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <Briefcase className="mr-1 h-3 w-3" /> LinkedIn
                    </Button>
                  </a>
                )}
              </div>

              <div className="space-y-2 pt-2">
                <Label>Update Status</Label>
                <Select
                  options={statusUpdateOptions}
                  value={lead.status || ''}
                  onChange={(e) => updateLeadMutation.mutateAsync({ id, status: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Notes & Tags */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Notes & Tags</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  placeholder="Add notes about this lead..."
                  value={notes || lead.notes || ''}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label>Tags (comma separated)</Label>
                <input
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  placeholder="e.g. hot, local, restaurant"
                  value={tags || lead.tags || ''}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>
              <Button onClick={handleSaveNotes} className="w-full" disabled={updateLeadMutation.isPending}>
                <Save className="mr-2 h-4 w-4" />
                Save
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Website Analysis */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Website Analysis</CardTitle>
              {lead.hasWebsite && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateAnalysis}
                  disabled={generateAnalysisMutation.isPending}
                >
                  {generateAnalysisMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  AI Analysis
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {!lead.hasWebsite ? (
                <div className="rounded-lg border-2 border-dashed p-8 text-center">
                  <GlobeOff className="mx-auto h-12 w-12 text-destructive" />
                  <h3 className="mt-4 text-lg font-semibold text-destructive">No Website Found</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    This business has no website, making it a high-value prospect. 
                    They are likely losing customers to competitors with an online presence.
                  </p>
                  <Badge variant="destructive" className="mt-4 text-sm">
                    High Opportunity - Needs Website
                  </Badge>
                </div>
              ) : analysis ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    <div className="rounded-lg bg-muted p-3 text-center">
                      <div className="text-2xl font-bold">{analysis.qualityScore || 0}</div>
                      <div className="text-xs text-muted-foreground">Quality Score</div>
                    </div>
                    <div className="rounded-lg bg-muted p-3 text-center">
                      <div className="text-2xl font-bold">{analysis.performanceScore || 0}</div>
                      <div className="text-xs text-muted-foreground">Performance</div>
                    </div>
                    <div className="rounded-lg bg-muted p-3 text-center">
                      <div className="text-2xl font-bold">{analysis.seoScore || 0}</div>
                      <div className="text-xs text-muted-foreground">SEO</div>
                    </div>
                    <div className="rounded-lg bg-muted p-3 text-center">
                      <div className="text-2xl font-bold">{analysis.accessibilityScore || 0}</div>
                      <div className="text-xs text-muted-foreground">Accessibility</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge variant={analysis.hasSSL ? 'success' : 'destructive'}>
                      {analysis.hasSSL ? '✓ HTTPS' : '✗ No HTTPS'}
                    </Badge>
                    <Badge variant={analysis.isMobileResponsive ? 'success' : 'destructive'}>
                      {analysis.isMobileResponsive ? '✓ Mobile Ready' : '✗ Not Mobile'}
                    </Badge>
                    <Badge variant={analysis.hasContactForm ? 'success' : 'warning'}>
                      {analysis.hasContactForm ? '✓ Contact Form' : '✗ No Contact Form'}
                    </Badge>
                    <Badge variant={analysis.brokenLinksCount && analysis.brokenLinksCount > 0 ? 'destructive' : 'success'}>
                      {analysis.brokenLinksCount || 0} Broken Links
                    </Badge>
                  </div>

                  {analysis.estimatedDesignEra && (
                    <p className="text-sm text-muted-foreground">
                      Estimated Design Era: <span className="font-medium">{analysis.estimatedDesignEra}</span>
                    </p>
                  )}

                  {analysis.aiSummary && (
                    <div className="rounded-lg border bg-muted/50 p-4">
                      <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                        <Bot className="h-4 w-4" />
                        AI Analysis Summary
                      </h4>
                      <p className="text-sm text-muted-foreground">{analysis.aiSummary}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border-2 border-dashed p-8 text-center">
                  <Globe className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">Website Analysis Available</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Click the AI Analysis button to analyze this business's website.
                  </p>
                  <Button
                    variant="default"
                    className="mt-4"
                    onClick={handleGenerateAnalysis}
                    disabled={generateAnalysisMutation.isPending}
                  >
                    {generateAnalysisMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    Analyze Website
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Outreach */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">AI Outreach</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <div className="space-y-1">
                  <Label>Channel</Label>
                  <Select
                    options={[
                      { value: 'email', label: 'Email' },
                      { value: 'whatsapp', label: 'WhatsApp' },
                      { value: 'facebook', label: 'Facebook Messenger' },
                      { value: 'linkedin', label: 'LinkedIn' },
                    ]}
                    value={outreachType}
                    onChange={(e) => setOutreachType(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Tone</Label>
                  <Select
                    options={toneOptions}
                    value={selectedTone}
                    onChange={(e) => setSelectedTone(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={handleGenerateMessage}
                    disabled={generateOutreachMutation.isPending}
                  >
                    {generateOutreachMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    Generate Message
                  </Button>
                </div>
              </div>

              {generatedMessage && (
                <div className="space-y-2">
                  <Textarea
                    value={generatedMessage}
                    onChange={(e) => setGeneratedMessage(e.target.value)}
                    rows={8}
                    className="font-mono text-sm"
                  />
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => copyToClipboard(generatedMessage, 'message')}>
                      {copiedField === 'message' ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                      Copy Message
                    </Button>
                    {outreachType === 'email' && lead.email && (
                      <Button size="sm" onClick={() => window.open(`mailto:${lead.email}?body=${encodeURIComponent(generatedMessage)}`)}>
                        <Mail className="mr-2 h-4 w-4" />
                        Open in Email Client
                      </Button>
                    )}
                    {outreachType === 'whatsapp' && lead.phone && (
                      <a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(generatedMessage)}`} target="_blank" rel="noopener noreferrer">
                        <Button size="sm">
                          <MessageCircle className="mr-2 h-4 w-4" />
                          Open WhatsApp
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Previous Messages */}
              {messages?.length > 0 && (
                <div className="mt-6">
                  <h4 className="mb-3 text-sm font-semibold">Message History</h4>
                  <div className="space-y-2">
                    {messages.map((msg: any) => (
                      <div key={msg.id} className="rounded-lg border p-3">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <Badge variant="outline">{msg.type}</Badge>
                          <span>{formatDate(msg.createdAt)}</span>
                        </div>
                        <p className="mt-2 text-sm">{msg.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
