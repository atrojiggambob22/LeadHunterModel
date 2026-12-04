import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { url, leadId } = await request.json();
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Analyze website
    let analysis = {
      hasSSL: false,
      isMobileResponsive: false,
      performanceScore: 0,
      loadingSpeed: 0,
      brokenLinksCount: 0,
      seoScore: 0,
      accessibilityScore: 0,
      hasContactForm: false,
      modernUIDesign: false,
      visualFreshness: 0,
      estimatedDesignEra: 'Unknown',
      qualityScore: 0,
      needsWebsite: true,
      aiSummary: '',
    };

    try {
      // Fetch website content
      const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
      const html = await response.text();

      // SSL check
      analysis.hasSSL = url.startsWith('https://');

      // Mobile responsive check
      analysis.isMobileResponsive = html.includes('viewport') || html.includes('@media') || html.includes('flex') || html.includes('grid');

      // Contact form detection
      analysis.hasContactForm = html.includes('form') || html.includes('input') || html.includes('textarea') || html.includes('contact');

      // SEO check
      const hasTitle = html.includes('<title>');
      const hasMetaDesc = html.includes('description') || html.includes('og:description');
      const hasOGTags = html.includes('og:title');
      const hasCanonical = html.includes('rel="canonical"');
      const hasH1 = html.includes('<h1');
      analysis.seoScore = [hasTitle, hasMetaDesc, hasOGTags, hasCanonical, hasH1].filter(Boolean).length * 20;

      // Design era estimation (basic)
      const hasModernCSS = html.includes('grid') || html.includes('flex') || html.includes('tailwind') || html.includes('bootstrap');
      const hasOldCSS = html.includes('table') || html.includes('font') || html.includes('center');
      if (hasModernCSS) analysis.estimatedDesignEra = '2020s (Modern)';
      else if (hasOldCSS) analysis.estimatedDesignEra = '2010s or earlier';
      else analysis.estimatedDesignEra = 'Unknown';

      // Modern UI check
      analysis.modernUIDesign = hasModernCSS;
      analysis.visualFreshness = hasModernCSS ? 70 : 30;

      // Performance score (simplified)
      const contentSize = html.length;
      analysis.loadingSpeed = contentSize / 1024; // KB
      if (contentSize < 50000) analysis.performanceScore = 80;
      else if (contentSize < 150000) analysis.performanceScore = 60;
      else if (contentSize < 500000) analysis.performanceScore = 40;
      else analysis.performanceScore = 20;

      // Accessibility check
      const hasAltTags = (html.match(/alt=/g) || []).length > 0;
      const hasARIA = html.includes('aria-');
      analysis.accessibilityScore = [hasAltTags, hasARIA].filter(Boolean).length * 50;

      // Calculate quality score
      analysis.qualityScore = Math.round(
        (analysis.performanceScore * 0.25 +
          analysis.seoScore * 0.25 +
          analysis.accessibilityScore * 0.20 +
          (analysis.isMobileResponsive ? 80 : 20) * 0.15 +
          (analysis.hasSSL ? 100 : 0) * 0.15)
      );

      analysis.needsWebsite = analysis.qualityScore < 50;
    } catch {
      // Website fetch failed
      analysis.needsWebsite = true;
      analysis.qualityScore = 10;
      analysis.estimatedDesignEra = 'Unreachable/Error';
    }

    // Generate AI summary using Claude
    try {
      const Anthropic = require('@anthropic-ai/sdk').default;
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
      
      const prompt = `Analyze this website and provide a concise summary (max 100 words) of its biggest weaknesses and opportunities for improvement:
- SSL: ${analysis.hasSSL ? 'Has HTTPS' : 'No HTTPS'}
- Mobile Responsive: ${analysis.isMobileResponsive ? 'Yes' : 'No'}
- Performance Score: ${analysis.performanceScore}/100
- SEO Score: ${analysis.seoScore}/100
- Accessibility: ${analysis.accessibilityScore}/100
- Contact Form: ${analysis.hasContactForm ? 'Has' : 'Missing'}
- Design Era: ${analysis.estimatedDesignEra}
- Quality Score: ${analysis.qualityScore}/100`;

      const msg = await anthropic.messages.create({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 200,
        messages: [{ role: 'user', content: prompt }],
      });
      
      analysis.aiSummary = msg.content[0].text;
    } catch {
      // AI summary generation failed - use template
      if (analysis.needsWebsite) {
        analysis.aiSummary = 'This website has significant room for improvement. Key issues include low performance scores, poor SEO optimization, and outdated design elements. A modern redesign with focus on mobile responsiveness, proper meta tags, and performance optimization would greatly benefit this business.';
      } else {
        analysis.aiSummary = 'The website has decent fundamentals but could benefit from improvements in performance optimization, accessibility features, and modern design elements to stay competitive.';
      }
    }

    // Save analysis if leadId provided
    if (leadId) {
      const existing = await prisma.websiteAnalysis.findUnique({ where: { leadId } });
      if (existing) {
        await prisma.websiteAnalysis.update({
          where: { leadId },
          data: {
            hasSSL: analysis.hasSSL,
            isMobileResponsive: analysis.isMobileResponsive,
            performanceScore: analysis.performanceScore,
            loadingSpeed: analysis.loadingSpeed,
            brokenLinksCount: analysis.brokenLinksCount,
            seoScore: analysis.seoScore,
            accessibilityScore: analysis.accessibilityScore,
            hasContactForm: analysis.hasContactForm,
            modernUIDesign: analysis.modernUIDesign,
            visualFreshness: analysis.visualFreshness,
            estimatedDesignEra: analysis.estimatedDesignEra,
            qualityScore: analysis.qualityScore,
            needsWebsite: analysis.needsWebsite,
            aiSummary: analysis.aiSummary,
          },
        });
      } else {
        await prisma.websiteAnalysis.create({
          data: { leadId, ...analysis },
        });
      }
    }

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
