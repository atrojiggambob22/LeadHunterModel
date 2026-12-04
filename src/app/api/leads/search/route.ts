import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { searchBusinesses } from '@/lib/business-search';
import { leadSearchSchema } from '@/schemas';

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validate input
    const parsed = leadSearchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid search parameters', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const params = parsed.data;

    // Perform real business search
    const { results, total, provider } = await searchBusinesses({
      country: params.country,
      state: params.state,
      city: params.city,
      category: params.category,
      keywords: params.keywords,
      minRating: params.minRating,
      minReviews: params.minReviews,
      recentlyActive: params.recentlyActive,
      hasWebsite: params.hasWebsite,
      noWebsite: params.noWebsite,
      opportunityScoreMin: params.opportunityScoreMin,
      limit: params.limit,
    });

    return NextResponse.json({
      results,
      total,
      provider,
      message: results.length === 0
        ? 'No businesses found. Try broadening your search (e.g. use just a city, or add a category).'
        : undefined,
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Search failed. Please try again.' },
      { status: 500 }
    );
  }
}

