import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: Promise<{ leadId: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { leadId } = await params;
    const analysis = await prisma.websiteAnalysis.findUnique({
      where: { leadId },
    });

    if (!analysis) {
      return NextResponse.json(null);
    }

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Analysis fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
