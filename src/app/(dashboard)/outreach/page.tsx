'use client';

import { useState } from 'react';
import { useLeads } from '@/hooks/useLeads';
import { useGenerateOutreach, useSaveTemplate, useOutreachTemplates } from '@/hooks/useOutreach';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Mail,
  MessageCircle,
  Sparkles,
  Copy,
  Check,
  Save,
  Loader2,
  Bookmark,
  Plus,
} from 'lucide-react';

const channelOptions = [
  { value: 'email', label: 'Email' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'facebook', label: 'Facebook Messenger' },
  { value: 'linkedin', label: 'LinkedIn' },
];

const toneOptions = [
  { value: 'friendly', label: 'Friendly' },
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'premium', label: 'Premium' },
];

export default function OutreachPage() {
  const { data: leadsData } = useLeads({ limit: 50 });
  const { data: templates } = useOutreachTemplates();
  const generateMutation = useGenerateOutreach();
  const saveTemplateMutation = useSaveTemplate();

  const [selectedLead, setSelectedLead] = useState('');
  const [channel, setChannel] = useState('email');
  const [tone, setTone] = useState('professional');
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);

  const handleGenerate = async () => {
    if (!selectedLead) return;
    const result = await generateMutation.mutateAsync({
      leadId: selectedLead,
      type: channel as 'email' | 'whatsapp' | 'facebook' | 'linkedin',
      tone: tone as 'friendly' | 'professional' | 'casual' | 'premium',
    });
    setGeneratedMessage(result.message);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateName || !generatedMessage) return;
    await saveTemplateMutation.mutateAsync({
      name: templateName,
      type: channel,
      tone,
      content: generatedMessage,
    });
    setTemplateName('');
    setShowSaveTemplate(false);
  };

  const handleOpenInClient = () => {
    const lead = leadsData?.leads?.find((l: any) => l.id === selectedLead);
    if (!lead) return;
    if (channel === 'email' && lead.email) {
      window.open(`mailto:${lead.email}?body=${encodeURIComponent(generatedMessage)}`);
    } else if (channel === 'whatsapp' && lead.phone) {
      window.open(`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(generatedMessage)}`, '_blank');
    }
  };

  const selectedLeadData = leadsData?.leads?.find((l: any) => l.id === selectedLead);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Outreach</h1>
        <p className="text-muted-foreground">
          Generate personalized outreach messages for your leads.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Controls */}
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Message Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Select Lead</Label>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  value={selectedLead}
                  onChange={(e) => setSelectedLead(e.target.value)}
                >
                  <option value="">Choose a lead...</option>
                  {leadsData?.leads?.map((lead: any) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.businessName} {lead.opportunityScore ? `(${lead.opportunityScore})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {selectedLeadData && (
                <div className="rounded-lg bg-muted p-3 text-sm space-y-1">
                  <p><span className="font-medium">Category:</span> {selectedLeadData.category || 'N/A'}</p>
                  <p><span className="font-medium">Rating:</span> {selectedLeadData.googleRating ? `${selectedLeadData.googleRating} Star` : 'N/A'}</p>
                  <p><span className="font-medium">Website:</span> {selectedLeadData.hasWebsite ? 'Yes' : 'No'}</p>
                  <p><span className="font-medium">Score:</span> {selectedLeadData.opportunityScore || 0}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label>Channel</Label>
                <Select
                  options={channelOptions}
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Tone</Label>
                <Select
                  options={toneOptions}
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                />
              </div>

              <Button
                className="w-full"
                onClick={handleGenerate}
                disabled={!selectedLead || generateMutation.isPending}
              >
                {generateMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Generate Message
              </Button>
            </CardContent>
          </Card>

          {/* Templates */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Templates</CardTitle>
              <Button variant="ghost" size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {(!templates || templates.length === 0) && (
                <p className="text-sm text-muted-foreground">No saved templates yet.</p>
              )}
              {templates?.map((tmpl: any) => (
                <div
                  key={tmpl.id}
                  className="cursor-pointer rounded-lg border p-2 text-sm hover:bg-accent transition-colors"
                  onClick={() => setGeneratedMessage(tmpl.content)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{tmpl.name}</span>
                    <Badge variant="outline" className="text-xs">{tmpl.type}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{tmpl.content}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Message Area */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Generated Message</CardTitle>
              <CardDescription>
                Edit the message below before copying or sending.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {generatedMessage ? (
                <>
                  <Textarea
                    value={generatedMessage}
                    onChange={(e) => setGeneratedMessage(e.target.value)}
                    rows={12}
                    className="font-mono text-sm"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopy}>
                      {copied ? (
                        <Check className="mr-2 h-4 w-4" />
                      ) : (
                        <Copy className="mr-2 h-4 w-4" />
                      )}
                      {copied ? 'Copied!' : 'Copy Message'}
                    </Button>
                    {channel === 'email' && selectedLeadData?.email && (
                      <Button size="sm" onClick={handleOpenInClient}>
                        <Mail className="mr-2 h-4 w-4" />
                        Open in Email Client
                      </Button>
                    )}
                    {channel === 'whatsapp' && selectedLeadData?.phone && (
                      <Button size="sm" onClick={handleOpenInClient}>
                        <MessageCircle className="mr-2 h-4 w-4" />
                        Open WhatsApp
                      </Button>
                    )}
                    <Button variant="secondary" size="sm" onClick={() => setShowSaveTemplate(!showSaveTemplate)}>
                      <Bookmark className="mr-2 h-4 w-4" />
                      Save as Template
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleGenerate} disabled={generateMutation.isPending}>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Regenerate
                    </Button>
                  </div>
                  {showSaveTemplate && (
                    <div className="flex gap-2 rounded-lg border p-3">
                      <Input
                        placeholder="Template name..."
                        value={templateName}
                        onChange={(e) => setTemplateName(e.target.value)}
                      />
                      <Button onClick={handleSaveTemplate} disabled={!templateName || saveTemplateMutation.isPending}>
                        <Save className="mr-2 h-4 w-4" />
                        Save
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Mail className="h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No message yet</h3>
                  <p className="mt-2 text-sm text-muted-foreground max-w-md">
                    Select a lead, choose your channel and tone, then click Generate Message
                    to create a personalized outreach message.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Mail className="mx-auto h-5 w-5 text-muted-foreground" />
                <p className="mt-1 text-2xl font-bold">{leadsData?.total || 0}</p>
                <p className="text-xs text-muted-foreground">Total Leads</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <MessageCircle className="mx-auto h-5 w-5 text-muted-foreground" />
                <p className="mt-1 text-2xl font-bold">0</p>
                <p className="text-xs text-muted-foreground">Messages Sent</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Bookmark className="mx-auto h-5 w-5 text-muted-foreground" />
                <p className="mt-1 text-2xl font-bold">{templates?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Templates</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Sparkles className="mx-auto h-5 w-5 text-muted-foreground" />
                <p className="mt-1 text-2xl font-bold">{generateMutation.isPending ? '...' : 'Ready'}</p>
                <p className="text-xs text-muted-foreground">AI Status</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

