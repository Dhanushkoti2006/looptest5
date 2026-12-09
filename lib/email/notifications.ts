import { siteConfig } from '@/src/config/site';

export interface EmailPayload {
  to?: string | string[];
  subject: string;
  text?: string;
  html?: string;
  replyTo?: string;
}

/**
 * Transactional email notification dispatcher.
 * - Uses Resend HTTPS API when RESEND_API_KEY is configured in production/Netlify.
 * - From address: EMAIL_FROM or Verified-domain sender (siteConfig.emailSender), NEVER Gmail.
 * - Reply-To address: Customer contact email or siteConfig.contactEmail.
 */
export async function sendEmailNotification(payload: EmailPayload): Promise<{ success: boolean; message: string }> {
  const recipients = payload.to
    ? Array.isArray(payload.to)
      ? payload.to
      : [payload.to]
    : siteConfig.adminNotificationEmails;

  const fromAddress = process.env.EMAIL_FROM || `Loop & Love <${siteConfig.emailSender}>`;
  const replyTo = payload.replyTo || siteConfig.contactEmail;
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();

  if (resendApiKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: recipients,
          reply_to: replyTo,
          subject: payload.subject,
          text: payload.text || undefined,
          html: payload.html || undefined,
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.warn('[Resend Email Error]:', res.status, errText);
        return { success: false, message: `Email provider error (${res.status})` };
      }

      return { success: true, message: `Email sent to ${recipients.join(', ')}` };
    } catch (err) {
      console.warn('[Resend Email Exception]:', err);
      return { success: false, message: 'Failed to connect to email provider' };
    }
  }

  // Fallback for local development when RESEND_API_KEY is not set
  console.log(
    `[Email Dispatch - Local Log] From: ${fromAddress} | Reply-To: ${replyTo} | To: ${recipients.join(', ')} | Subject: ${payload.subject}`
  );

  return { success: true, message: `Notification logged for ${recipients.join(', ')}` };
}

export async function notifyAdminsNewOrder(
  orderNumberOrObj: string | { orderNumber: string; totalAmount: number; customerName: string; customerEmail?: string; itemsCount?: number },
  amount?: number,
  customerName?: string
) {
  let orderNumber: string;
  let totalAmount: number;
  let customer: string;

  if (typeof orderNumberOrObj === 'object') {
    orderNumber = orderNumberOrObj.orderNumber;
    totalAmount = orderNumberOrObj.totalAmount;
    customer = orderNumberOrObj.customerName;
  } else {
    orderNumber = orderNumberOrObj;
    totalAmount = amount || 0;
    customer = customerName || 'Valued Customer';
  }

  return sendEmailNotification({
    to: siteConfig.adminNotificationEmails,
    subject: `[New Paid Order] ${orderNumber} - ₹${totalAmount} received from ${customer}`,
    text: `A new paid order (${orderNumber}) of ₹${totalAmount} was verified from ${customer}. Check your Admin Console for shipping details.`,
  });
}

export async function notifyAdminsCustomRequest(
  requestNumberOrObj: string | { requestNumber: string; productType: string; customerName: string; customerEmail?: string; budgetRange?: string },
  productType?: string,
  customerName?: string
) {
  let requestNumber: string;
  let type: string;
  let customer: string;

  if (typeof requestNumberOrObj === 'object') {
    requestNumber = requestNumberOrObj.requestNumber;
    type = requestNumberOrObj.productType;
    customer = requestNumberOrObj.customerName;
  } else {
    requestNumber = requestNumberOrObj;
    type = productType || 'Custom Crochet';
    customer = customerName || 'Valued Customer';
  }

  return sendEmailNotification({
    to: siteConfig.adminNotificationEmails,
    subject: `[Custom Request] ${requestNumber} - ${type} from ${customer}`,
    text: `New custom crochet studio request (${requestNumber}) received for ${type} from ${customer}.`,
  });
}
