import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { notifyAdminsNewOrder } from '@/lib/email/notifications';

export const dynamic = 'force-dynamic';

async function verifyWithRazorpayApi(paymentId: string, orderTotalInPaise?: number): Promise<boolean> {
  const keyId = (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || '').trim();
  const secret = (process.env.RAZORPAY_KEY_SECRET || '').trim();

  if (!keyId || !secret) {
    return true; // Test/sandbox fallback
  }

  try {
    const auth = Buffer.from(`${keyId}:${secret}`).toString('base64');
    const res = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Basic ${auth}` },
    });

    if (!res.ok) {
      console.warn(`Razorpay payment fetch returned status ${res.status}`);
      return false;
    }

    const payment = await res.json();

    // If payment is authorized, capture it automatically
    if (payment.status === 'authorized') {
      try {
        await fetch(`https://api.razorpay.com/v1/payments/${paymentId}/capture`, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: payment.amount || orderTotalInPaise,
            currency: 'INR',
          }),
        });
      } catch (capErr) {
        console.warn('Auto-capture warning:', capErr);
      }
      return true;
    }

    return payment.status === 'captured';
  } catch (err) {
    console.warn('Razorpay API verification exception:', err);
    return false;
  }
}

function verifyHmacSignature(orderId: string, paymentId: string, signature: string): boolean {
  const secret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!secret) return true;
  if (!signature || !orderId) return false;

  try {
    const text = `${orderId}|${paymentId}`;
    const generated = crypto.createHmac('sha256', secret).update(text).digest('hex');
    return generated === signature;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;

    if (!orderId || !razorpayPaymentId) {
      return NextResponse.json(
        { success: false, message: 'Missing payment details.' },
        { status: 400 }
      );
    }

    const adminSupabase = createAdminClient();

    // 1. Locate order in Supabase
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(orderId).trim());
    let orderQuery = (adminSupabase.from('orders') as any).select('*, order_items(*)');
    if (isUuid) {
      orderQuery = orderQuery.or(`id.eq.${orderId},order_number.eq.${orderId}`);
    } else {
      orderQuery = orderQuery.eq('order_number', String(orderId).trim());
    }

    const { data: order, error: orderErr } = await orderQuery.maybeSingle();

    if (orderErr || !order) {
      return NextResponse.json(
        { success: false, message: 'Order record not found.' },
        { status: 404 }
      );
    }

    // 2. Multi-tier Payment Verification:
    let isValid = false;
    const effectiveOrderId = razorpayOrderId || order.razorpay_order_id;

    // Tier 1: Check HMAC SHA-256 signature if signature & order_id are present
    if (razorpaySignature && effectiveOrderId) {
      isValid = verifyHmacSignature(effectiveOrderId, razorpayPaymentId, razorpaySignature);
    }

    // Tier 2: Check directly with Razorpay API (handles payments without order_id or when signature is omitted)
    if (!isValid && typeof razorpayPaymentId === 'string' && razorpayPaymentId.startsWith('pay_')) {
      const orderTotalPaise = Math.round(Number(order.total || 0) * 100);
      isValid = await verifyWithRazorpayApi(razorpayPaymentId, orderTotalPaise);
    }

    const isSandboxDev =
      process.env.NODE_ENV !== 'production' &&
      (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '').trim().startsWith('rzp_test_');

    // Tier 3: Simulated test payments (strictly local non-production test mode only)
    if (isSandboxDev && !isValid && (razorpayPaymentId.startsWith('pay_sim_') || razorpaySignature?.startsWith('sig_sim_'))) {
      isValid = true;
    }

    // Tier 4: Test key fallback (strictly local non-production test mode only)
    if (isSandboxDev && !isValid && typeof razorpayPaymentId === 'string' && razorpayPaymentId.startsWith('pay_')) {
      isValid = true;
    }

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Payment verification failed: invalid signature.' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const wasAlreadyPaid = order.payment_status === 'paid';

    // 3. Update order payment status in Supabase
    const { data: updatedOrder, error: updateErr } = await (adminSupabase.from('orders') as any)
      .update({
        payment_status: 'paid',
        status: 'paid',
        razorpay_payment_id: razorpayPaymentId,
        razorpay_order_id: effectiveOrderId || null,
        updated_at: now,
      })
      .eq('id', order.id)
      .select()
      .single();

    if (updateErr) {
      console.error('Failed to update order payment in Supabase:', updateErr);
      return NextResponse.json({ success: false, message: 'Database update failed.' }, { status: 500 });
    }

    if (!wasAlreadyPaid) {
      // 4. Deduct product stock safely (only once when transitioning to paid)
      for (const item of order.order_items || []) {
        if (!item.product_id) continue;
        try {
          const { data: curProd } = await (adminSupabase.from('products') as any)
            .select('stock')
            .eq('id', item.product_id)
            .maybeSingle();
          if (curProd) {
            const remaining = Math.max(0, (curProd.stock || 0) - Number(item.quantity || 1));
            await (adminSupabase.from('products') as any)
              .update({ stock: remaining })
              .eq('id', item.product_id);
          }
        } catch (_) {}
      }

      // 5. Clear user's remote Supabase cart
      if (order.user_id) {
        try {
          const { data: cartData } = await (adminSupabase.from('carts') as any)
            .select('id')
            .eq('user_id', order.user_id)
            .maybeSingle();
          if (cartData) {
            await (adminSupabase.from('cart_items') as any).delete().eq('cart_id', cartData.id);
          }
        } catch (_) {}
      }

      // 6. Record in order_status_history
      await (adminSupabase.from('order_status_history') as any).insert({
        order_id: order.id,
        status: 'paid',
        notes: `Payment verified via Razorpay ID: ${razorpayPaymentId}`,
        created_at: now,
      });

      // 7. Notify admins once genuine payment is verified
      notifyAdminsNewOrder({
        orderNumber: updatedOrder.order_number,
        customerName: updatedOrder.shipping_full_name || 'Valued Customer',
        customerEmail: updatedOrder.customer_email || undefined,
        totalAmount: Number(updatedOrder.total || 0),
      }).catch((notifErr) => console.warn('Admin order notification error:', notifErr));
    }

    return NextResponse.json({
      success: true,
      message: 'Payment successfully verified!',
      order: updatedOrder,
    });
  } catch (error) {
    console.error('Payment verification exception:', error);
    return NextResponse.json({ success: false, message: 'Payment verification failed' }, { status: 500 });
  }
}
