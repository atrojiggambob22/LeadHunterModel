'use client';

import { useDashboardStats } from '@/hooks/useLeads';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Users,
  GlobeOff,
  AlertTriangle,
  Activity,
  TrendingUp,
  MessageCircle,
  CalendarCheck,
  Target,
  ArrowRight,
  Zap,
} from 'lucide-react';

const statCards = [
  { key: 'totalLeads', label: 'Total Leads', icon: Users, color: 'blue' },
  { key: 'noWebsite', label: 'No Website', icon: GlobeOff, color: 'amber' },
  { key: 'poorWebsite', label: 'Poor Website', icon: AlertTriangle, color: 'red' },
  { key: 'recentlyActive', label: 'Recently Active', icon: Activity, color: 'green' },
  { key: 'highOpportunity', label: 'High Opportunity', icon: TrendingUp, color: 'purple' },
  { key: 'contacted', label: 'Contacted', icon: MessageCircle, color: 'indigo' },
  { key: 'replies', label: 'Replies', icon: Zap, color: 'emerald' },
  { key: 'meetingsScheduled', label: 'Meetings', icon: CalendarCheck, color: 'cyan' },
];

const colorMap: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  red: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  green: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  cyan: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
};

export default function DashboardPage() {
  const { data: stats, isLoading, error } = useDashboardStats();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Your lead generation overview at a glance.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/search">
            <Button variant="outline">
              <Target className="mr-2 h-4 w-4" />
              Find New Leads
            </Button>
          </Link>
          <Link href="/leads">
            <Button>
              <Users className="mr-2 h-4 w-4" />
              View All Leads
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const value = stats?.[stat.key];
          return (
            <Card key={stat.key}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <div className={`rounded-lg p-2 ${colorMap[stat.color]}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <div className="text-2xl font-bold">{value ?? 0}</div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Conversion Rate & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-20 w-full" />
            ) : (
              <div className="flex items-center gap-4">
                <div className="text-4xl font-bold text-primary">
                  {stats?.conversionRate?.toFixed(1) ?? '0.0'}%
                </div>
                <div className="text-sm text-muted-foreground">
                  of contacted leads convert to meetings
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/search">
              <Button variant="outline" className="w-full justify-between">
                Search for new businesses
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/leads?status=NOT_CONTACTED">
              <Button variant="outline" className="w-full justify-between">
                View uncontacted leads
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/outreach">
              <Button variant="outline" className="w-full justify-between">
                Draft outreach messages
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Lead Status Distribution */}
      {stats?.leadsByStatus && stats.leadsByStatus.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Lead Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.leadsByStatus.map((item: { status: string; count: number }) => (
                <div key={item.status} className="flex items-center gap-3">
                  <Badge variant="outline" className="w-32 justify-center">
                    {item.status.replace(/_/g, ' ')}
                  </Badge>
                  <div className="flex-1">
                    <div className="h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-primary transition-all"
                        style={{
                          width: `${Math.min(100, (item.count / Math.max(...stats.leadsByStatus.map((s: { count: number }) => s.count))) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-sm font-medium">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card>
          <CardContent className="p-6 text-center text-destructive">
            Failed to load dashboard data. Please try again.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
