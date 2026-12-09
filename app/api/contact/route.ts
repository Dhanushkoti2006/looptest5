import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendEmailNotification } from '@/lib/email/notifications';
import { siteConfig } from '@/src/config/site';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const subject = String(body.subject || 'General Inquiry').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, message: 'Name, email, and message are required.' },
        { status: 400 }
      );
    }

    // Persist to Supabase contact_messages if table exists
    try {
      const adminSupabase = createAdminClient();
      const { error } = await (adminSupabase as any).from('contact_messages').insert({
        name,
        email,
        subject,
        message,
        status: 'unread',
      });
      if (error && error.code !== 'PGRST205' && error.code !== '42P01') {
        console.warn('Contact message insert warning:', error);
      }
    } catch (dbErr) {
      console.warn('Contact DB fallback warning:', dbErr);
    }

    // Dispatch support notification to support@loopandlove.in (+ non-order admin emails) with customer replyTo
    const contactRecipients = Array.from(
      new Set(
        [
          siteConfig.contactEmail,
          ...siteConfig.adminNotificationEmails.filter(
            (addr) => !addr.toLowerCase().startsWith('orders@')
          ),
        ].filter(Boolean)
      )
    );

    await sendEmailNotification({
      to: contactRecipients,
      replyTo: email,
      subject: `[Contact Inquiry] ${subject} — from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
    });

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your message has been sent to our artisan team.',
    });
  } catch (err) {
    console.error('Contact POST error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to send message. Please try again.' },
      { status: 500 }
    );
  }
}
