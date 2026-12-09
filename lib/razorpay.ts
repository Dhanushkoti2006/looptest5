import crypto from 'crypto';

export interface RazorpayOrderOptions {
  amount: number; // in paise (e.g. 10000 = Rs. 100)
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}

export const razorpayConfig = {
  get keyId() {
    return (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || '').trim();
  },
  get keySecret() {
    return (process.env.RAZORPAY_KEY_SECRET || '').trim();
  },
  get isSandbox() {
    return (
      process.env.NODE_ENV !== 'production' &&
      (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '').trim().startsWith('rzp_test_')
    );
  },
};

/**
 * Creates a Razorpay order via Razorpay REST API.
 */
export async function createRazorpayOrder(options: RazorpayOrderOptions): Promise<{
  id: string;
  amount: number;
  currency: string;
  receipt: string;
}> {
  const keyId = razorpayConfig.keyId;
  const keySecret = razorpayConfig.keySecret;

  if (keySecret && keyId) {
    try {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

      const res = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(options.amount),
          currency: options.currency || 'INR',
          receipt: options.receipt,
          notes: options.notes,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        return {
          id: data.id,
          amount: data.amount,
          currency: data.currency,
          receipt: data.receipt,
        };
      } else {
        const errText = await res.text();
        console.warn('Razorpay API error response:', errText);
      }
    } catch (err) {
      console.warn('Razorpay order creation exception:', err);
    }
  }

  if (razorpayConfig.isSandbox) {
    const mockOrderId = `order_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    return {
      id: mockOrderId,
      amount: Math.round(options.amount),
      currency: options.currency || 'INR',
      receipt: options.receipt,
    };
  }

  throw new Error('Razorpay credentials are not configured on the server.');
}

/**
 * Verifies Razorpay payment signature (strict HMAC SHA-256 in production/live mode).
 */
export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const keySecret = razorpayConfig.keySecret;
  const allowTestBypass = razorpayConfig.isSandbox;

  if (allowTestBypass && (paymentId?.startsWith('pay_sim_') || signature?.includes('sig_sim_'))) {
    return true;
  }

  if (!keySecret || !orderId || !paymentId || !signature) {
    return false;
  }

  try {
    const text = `${orderId}|${paymentId}`;
    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(text)
      .digest('hex');

    return generatedSignature === signature;
  } catch (err) {
    console.error('Signature verification error:', err);
    return false;
  }
}
