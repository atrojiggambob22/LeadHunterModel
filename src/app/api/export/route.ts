import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'csv';

    const where: Record<string, unknown> = { userId: session.user.id, isArchived: false };
    if (searchParams.get('status')) where.status = searchParams.get('status');
    if (searchParams.get('priority')) where.priority = searchParams.get('priority');

    const leads = await prisma.lead.findMany({
      where,
      include: { websiteAnalysis: true },
    });

    if (format === 'csv') {
      const headers = [
        'Business Name', 'Category', 'Address', 'Phone', 'Email', 'Website',
        'Google Rating', 'Review Count', 'Has Website', 'Opportunity Score',
        'Priority', 'Status', 'Facebook', 'Instagram', 'LinkedIn', 'Notes', 'Tags',
      ];

      const csvRows: string[] = [];
      for (const lead of leads) {
        const escape = (v: unknown): string => {
          const str = String(v ?? '');
          return '"' + str.replace(/"/g, '""') + '"';
        };
        const cols = [
          escape(lead.businessName),
          escape(lead.category),
          escape(lead.address),
          escape(lead.phone),
          escape(lead.email),
          escape(lead.website),
          escape(lead.googleRating),
          escape(lead.reviewCount),
          escape(lead.hasWebsite ? 'Yes' : 'No'),
          escape(lead.opportunityScore),
          escape(lead.priority),
          escape(lead.status),
          escape(lead.facebookPage),
          escape(lead.instagram),
          escape(lead.linkedIn),
          escape(lead.notes),
          escape(lead.tags),
        ];
        csvRows.push(cols.join(','));
      }

      const csv = [headers.join(','), ...csvRows].join('\n');

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="leads-${Date.now()}.csv"`,
        },
      });
    }

    return NextResponse.json(leads);
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
