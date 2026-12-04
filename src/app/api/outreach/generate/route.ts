import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { leadId, type, tone, customMessage } = await request.json();
    if (!leadId || !type) {
      return NextResponse.json({ error: 'Lead ID and message type are required' }, { status: 400 });
    }

    const lead = await prisma.lead.findFirst({
      where: { id: leadId, userId: session.user.id },
      include: { websiteAnalysis: true },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    const analysis = lead.websiteAnalysis;
    let message = '';

    // Generate message using Claude if API key is available
    try {
      const Anthropic = require('@anthropic-ai/sdk').default;
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

      const toneGuide: Record<string, string> = {
        friendly: 'Warm, casual, and approachable. Use first names and conversational language.',
        professional: 'Polished, formal, and business-appropriate. Focus on value proposition.',
        casual: 'Very relaxed and informal. Short sentences, modern language, emojis okay.',
        premium: 'Sophisticated and exclusive. Emphasize quality, results, and premium service.',
      };

      const platformGuides: Record<string, string> = {
        email: 'Write a professional email. Include a subject line. Keep it to 150 words max.',
        whatsapp: 'Write a short WhatsApp message. Very concise, 80 words max. Can use casual tone.',
        facebook: 'Write a Facebook Messenger style message. Conversational, 100 words max.',
        linkedin: 'Write a LinkedIn InMail style message. Professional, focused on business value, 120 words max.',
      };

      const prompt = `You are a web development sales expert. Generate a personalized outreach message.

Business: ${lead.businessName}
Category: ${lead.category || 'Business'}
Rating: ${lead.googleRating || 'N/A'} (${lead.reviewCount || 0} reviews)
Has Website: ${lead.hasWebsite ? 'Yes - Quality Score: ' + (analysis?.qualityScore || 'N/A') : 'No'}
Facebook: ${lead.facebookPage ? 'Yes' : 'No'}
Instagram: ${lead.instagram ? 'Yes' : 'No'}

Platform: ${type}
Tone: ${tone || 'professional'} - ${toneGuide[tone || 'professional']}
${platformGuides[type] || ''}

${customMessage ? `Additional context: ${customMessage}` : ''}

Generate a message that:
1. References the business by name
2. Mentions one specific observation (e.g., "I noticed you have great reviews but no website")
3. Offers a clear next step
4. Matches the requested tone and platform

Return ONLY the message text, no explanations.`;

      const msg = await anthropic.messages.create({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 400,
        messages: [{ role: 'user', content: prompt }],
      });

      message = msg.content[0].text;
    } catch {
      // Fallback message generation
      const greeting = type === 'email' ? 'Hello' : type === 'whatsapp' ? 'Hi there' : 'Hey';
      const closing = type === 'email' ? 'Best regards' : type === 'whatsapp' ? 'Cheers' : 'Thanks';

      if (!lead.hasWebsite) {
        message = `${greeting} ${lead.businessName} team,

I noticed you have an excellent reputation with ${lead.reviewCount || 'many'} positive reviews on Google (${lead.googleRating || 'great'} stars), but I couldn't find a website for your business.

In today's digital world, having a professional website can help you attract even more customers and showcase your amazing reviews. I'd love to help you create a modern website that captures your brand's quality.

Would you be open to a quick chat about this?

${closing}

P.S. Many of your competitors already have websites - don't miss out on potential customers!`;
      } else {
        message = `${greeting} ${lead.businessName} team,

I recently analyzed your website and found some interesting opportunities for improvement. Your Google reviews are fantastic (${lead.googleRating || 'great'} stars with ${lead.reviewCount || 'many'} reviews), but your website's performance and design could be enhanced to better convert visitors.

I specialize in helping businesses like yours modernize their online presence. I'd be happy to share a few specific suggestions at no cost.

Would you be available for a brief call this week?

${closing}`;
      }
    }

    // Save the message
    await prisma.outreachMessage.create({
      data: {
        leadId,
        userId: session.user.id,
        type,
        content: message,
        tone: tone || 'professional',
        status: 'draft',
      },
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error('Outreach generation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
