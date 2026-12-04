import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { leadId } = await request.json();
    if (!leadId) {
      return NextResponse.json({ error: 'Lead ID is required' }, { status: 400 });
    }

    const lead = await prisma.lead.findFirst({
      where: { id: leadId, userId: session.user.id },
      include: { websiteAnalysis: true },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    const analysis = lead.websiteAnalysis;

    // Generate AI analysis using Claude
    let aiSummary = '';

    try {
      const Anthropic = require('@anthropic-ai/sdk').default;
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

      const businessInfo = `
Business Name: ${lead.businessName}
Category: ${lead.category || 'N/A'}
Rating: ${lead.googleRating || 'N/A'} (${lead.reviewCount || 0} reviews)
Website: ${lead.website || 'No website'}
Facebook: ${lead.facebookPage ? 'Yes' : 'No'}
Instagram: ${lead.instagram ? 'Yes' : 'No'}
`;

      const websiteInfo = analysis ? `
Website Analysis:
- Quality Score: ${analysis.qualityScore}/100
- SSL: ${analysis.hasSSL ? 'Yes' : 'No'}
- Mobile Responsive: ${analysis.isMobileResponsive ? 'Yes' : 'No'}
- Performance: ${analysis.performanceScore}/100
- SEO: ${analysis.seoScore}/100
- Accessibility: ${analysis.accessibilityScore}/100
- Contact Form: ${analysis.hasContactForm ? 'Yes' : 'No'}
- Design Era: ${analysis.estimatedDesignEra}
` : '\nNo website analysis available yet.';

      const prompt = `You are a web development sales expert. Analyze this business lead and provide a concise report.

${businessInfo}
${websiteInfo}

Provide a 3-paragraph report covering:
1. Why this business is a good prospect for web development services
2. Key website strengths and weaknesses (if they have a website)
3. Recommended selling angle and suggested improvements

Keep each paragraph to 2-3 sentences. Be specific and actionable.`;

      const msg = await anthropic.messages.create({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 500,
        messages: [{ role: 'user', content: prompt }],
      });

      aiSummary = msg.content[0].text;
    } catch {
      // Fallback AI summary
      if (!lead.hasWebsite) {
        aiSummary = `**${lead.businessName}** is an excellent prospect because they have no website yet. With ${lead.reviewCount || 'many'} positive reviews and a strong rating of ${lead.googleRating || 'high'}, they clearly have a solid customer base but are missing out on online visibility. 

**Recommended approach:** Highlight how a professional website can help them attract even more customers, showcase their reviews, and establish credibility. Emphasize that many of their competitors likely already have websites.

**Suggested improvements:** Build a modern, mobile-responsive website with integrated review display, contact forms, and SEO optimization to help them rank in local searches.`;
      } else {
        aiSummary = `**${lead.businessName}** has an existing website but analysis shows room for improvement. With a quality score of ${analysis?.qualityScore || 'N/A'}/100, there are clear opportunities to enhance their online presence.

**Key opportunities:** Improve mobile responsiveness, page load speed, and SEO meta tags. Adding a contact form and modernizing the design would significantly boost conversions.

**Recommended selling angle:** Position the redesign as a way to increase customer inquiries and sales, referencing specific metrics from the analysis to demonstrate the potential ROI.`;
      }
    }

    // Update analysis with AI summary
    if (analysis) {
      await prisma.websiteAnalysis.update({
        where: { leadId },
        data: { aiSummary },
      });
    }

    return NextResponse.json({ aiSummary });
  } catch (error) {
    console.error('AI analysis error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
