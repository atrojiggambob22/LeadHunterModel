import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const where: any = { userId: session.user.id, isArchived: false };

    // Apply filters
    if (searchParams.get('status')) where.status = searchParams.get('status');
    if (searchParams.get('priority')) where.priority = searchParams.get('priority');
    if (searchParams.get('noWebsite') === 'true') where.hasWebsite = false;
    if (searchParams.get('hasEmail') === 'true') where.email = { not: null };
    if (searchParams.get('hasPhone') === 'true') where.phone = { not: null };
    if (searchParams.get('hasFacebook') === 'true') where.facebookPage = { not: null };
    if (searchParams.get('hasInstagram') === 'true') where.instagram = { not: null };
    if (searchParams.get('isFavorited') === 'true') where.isFavorited = true;
    if (searchParams.get('isArchived') === 'true') where.isArchived = true;
    if (searchParams.get('country')) where.country = searchParams.get('country');
    if (searchParams.get('city')) where.city = searchParams.get('city');
    if (searchParams.get('category')) where.category = searchParams.get('category');
    if (searchParams.get('search')) {
      where.OR = [
        { businessName: { contains: searchParams.get('search')!, mode: 'insensitive' } },
        { category: { contains: searchParams.get('search')!, mode: 'insensitive' } },
        { city: { contains: searchParams.get('search')!, mode: 'insensitive' } },
        { tags: { contains: searchParams.get('search')!, mode: 'insensitive' } },
      ];
    }
    if (searchParams.get('opportunityScoreMin')) {
      where.opportunityScore = { gte: parseInt(searchParams.get('opportunityScoreMin')!) };
    }

    // Sort
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
        include: { websiteAnalysis: true },
      }),
      prisma.lead.count({ where }),
    ]);

    return NextResponse.json({ leads, total, page, limit });
  } catch (error) {
    console.error('Leads fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Calculate opportunity score
    const opportunityScore = body.opportunityScore || 0;
    let priority = 'GOOD';
    if (opportunityScore >= 80) priority = 'EXCELLENT';
    else if (opportunityScore >= 60) priority = 'HIGH';
    else if (opportunityScore >= 40) priority = 'GOOD';
    else if (opportunityScore >= 20) priority = 'LOW';
    else priority = 'SKIP';

    const lead = await prisma.lead.create({
      data: {
        userId: session.user.id,
        businessName: body.businessName,
        category: body.category,
        address: body.address,
        phone: body.phone,
        email: body.email,
        website: body.website,
        facebookPage: body.facebookPage,
        instagram: body.instagram,
        linkedIn: body.linkedIn,
        googleRating: body.googleRating,
        reviewCount: body.reviewCount,
        businessStatus: body.businessStatus,
        openingHours: body.openingHours,
        lastReviewDate: body.lastReviewDate ? new Date(body.lastReviewDate) : null,
        hasWebsite: !!body.hasWebsite,
        opportunityScore,
        priority: priority as any,
        country: body.country,
        state: body.state,
        city: body.city,
        keywords: body.keywords,
      },
    });

    return NextResponse.json(lead, { status: 201 });
  } catch (error) {
    console.error('Lead creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET_STATS() {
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
      poorWebsite: 0, // Simplified - would need analysis data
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
