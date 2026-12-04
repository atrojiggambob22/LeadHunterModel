import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    const [
      totalLeads,
      noWebsite,
      highOpportunity,
      contacted,
      replied,
      meetingsScheduled,
      leadsByStatus,
      leadsByPriority,
    ] = await Promise.all([
      prisma.lead.count({ where: { userId, isArchived: false } }),
      prisma.lead.count({ where: { userId, hasWebsite: false, isArchived: false } }),
      prisma.lead.count({ where: { userId, opportunityScore: { gte: 60 }, isArchived: false } }),
      prisma.lead.count({ where: { userId, status: 'CONTACTED', isArchived: false } }),
      prisma.lead.count({ where: { userId, status: 'REPLIED', isArchived: false } }),
      prisma.lead.count({ where: { userId, status: 'MEETING_SCHEDULED', isArchived: false } }),
      prisma.lead.groupBy({ by: ['status'], where: { userId, isArchived: false }, _count: true }),
      prisma.lead.groupBy({ by: ['priority'], where: { userId, isArchived: false }, _count: true }),
    ]);

    const totalContacted = contacted + replied + meetingsScheduled;
    const conversionRate = totalContacted > 0 ? (meetingsScheduled / totalContacted) * 100 : 0;

    return NextResponse.json({
      totalLeads,
      noWebsite,
      poorWebsite: 0,
      recentlyActive: 0,
      highOpportunity,
      contacted,
      replies: replied,
      meetingsScheduled,
      conversionRate,
      leadsByStatus: leadsByStatus.map((s: any) => ({ status: s.status, count: s._count })),
      leadsByPriority: leadsByPriority.map((p: any) => ({ priority: p.priority, count: p._count })),
      leadsOverTime: [],
      outreachOverTime: [],
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
