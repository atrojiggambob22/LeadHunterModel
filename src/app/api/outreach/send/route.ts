import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Resend } from 'resend';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { leadId, message, type } = await request.json();
    if (!leadId || !message) {
      return NextResponse.json({ error: 'Lead ID and message are required' }, { status: 400 });
    }

    const lead = await prisma.lead.findFirst({
      where: { id: leadId, userId: session.user.id },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    // Send email via Resend
    if (type === 'email' && lead.email && process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: 'LeadHunter AI <noreply@leadhunter.ai>',
          to: lead.email,
          subject: `Regarding ${lead.businessName}`,
          text: message,
        });

        // Update message status
        await prisma.outreachMessage.create({
          data: {
            leadId,
            userId: session.user.id,
            type: 'email',
            content: message,
            status: 'sent',
            sentAt: new Date(),
          },
        });

        // Update lead status
        await prisma.lead.update({
          where: { id: leadId },
          data: { status: 'CONTACTED' },
        });

        return NextResponse.json({ success: true, message: 'Email sent successfully' });
      } catch (error) {
        console.error('Email sending error:', error);
        return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
      }
    }

    // For WhatsApp, Facebook, LinkedIn - just save as sent (draft mode)
    await prisma.outreachMessage.create({
      data: {
        leadId,
        userId: session.user.id,
        type: type || 'email',
        content: message,
        status: 'draft',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Message saved as draft. Copy and send manually through the platform.',
      draft: true,
    });
  } catch (error) {
    console.error('Outreach send error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
