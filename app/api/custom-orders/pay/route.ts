import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendEmailNotification } from '@/lib/email/notifications';
import { checkTamilNaduPincode } from '@/lib/delivery/tamilNaduPincodes';
import { siteConfig } from '@/src/config/site';

export const dynamic = 'force-dynamic';

function verifyHmacSignature(orderId: string, paymentId: string, signature: string): boolean {
  const secret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!secret) return false;
  if (!signature || !orderId) return false;
  try {
    const text = `${orderId}|${paymentId}`;
    const generated = crypto.createHmac('sha256', secret).update(text).digest('hex');
    return generated === signature;
  } catch {
    return false;
  }
}

async function verifyWithRazorpayApi(paymentId: string, amountPaise: number): Promise<boolean> {
  const keyId = (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || '').trim();
  const secret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keyId || !secret) return false;

  try {
    const auth = Buffer.from(`${keyId}:${secret}`).toString('base64');
    const res = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!res.ok) return false;
    const payment = await res.json();
    if (payment.status === 'authorized') {
      await fetch(`https://api.razorpay.com/v1/payments/${paymentId}/capture`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: payment.amount || amountPaise, currency: 'INR' }),
      }).catch(() => {});
      return true;
    }
    return payment.status === 'captured';
  } catch {
    return false;
  }
}

function validateDeliveryDetails(body: any) {
  const addr = body.shippingAddress || {};
  const customerName = String(body.customerName || addr.name || '').trim();
  const customerEmail = String(body.customerEmail || addr.email || '').trim();
  const cleanPhone = String(body.customerPhone || addr.phone || '').trim().replace(/\D/g, '');
  const street = String(addr.street || addr.line1 || '').trim();
  const area = String(addr.area || '').trim();
  const landmark = String(addr.landmark || '').trim();
  const line2 = String(addr.line2 || (area + (landmark ? `, ${landmark}` : ''))).trim();
  const city = String(addr.city || '').trim();
  const pincode = String(addr.pincode || '').trim().replace(/\D/g, '');

  if (customerName.length < 3) {
    return { valid: false, message: 'Full Name (minimum 3 characters) is required for delivery.' };
  }
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    return { valid: false, message: 'A valid 10-digit Indian mobile number is required.' };
  }
  if (street.length < 5) {
    return { valid: false, message: 'Complete street / flat / house address is required.' };
  }
  if (city.length < 2) {
    return { valid: false, message: 'City / District in Tamil Nadu is required.' };
  }

  const tnCheck = checkTamilNaduPincode(pincode, city);
  if (!tnCheck.served || !tnCheck.zone) {
    return {
      valid: false,
      message: tnCheck.message || 'Sorry, we currently deliver only within Tamil Nadu.',
    };
  }

  return {
    valid: true,
    zone: tnCheck.zone,
    details: {
      customerName,
      customerEmail,
      customerPhone: cleanPhone,
      street,
      area,
      landmark,
      line1: street,
      line2,
      city,
      state: 'Tamil Nadu',
      pincode,
      customerNote: String(body.customerNote || '').trim(),
    },
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, customOrderId, userId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;

    if (!customOrderId) {
      return NextResponse.json({ success: false, message: 'Custom Order ID is required' }, { status: 400 });
    }

    const adminSupabase = createAdminClient();
    const { data: customReq, error } = await (adminSupabase.from('custom_requests') as any)
      .select('*')
      .eq('id', customOrderId)
      .maybeSingle();

    if (error || !customReq) {
      return NextResponse.json({ success: false, message: 'Custom order not found' }, { status: 404 });
    }

    const quoteAmount = Number(customReq.quotation_amount || 0);
    if (quoteAmount <= 0) {
      return NextResponse.json(
        { success: false, message: 'This custom order does not have an active quote amount yet.' },
        { status: 400 }
      );
    }

    // Validate delivery address & Tamil Nadu serviceability BEFORE payment or confirmation
    const deliveryCheck = validateDeliveryDetails(body);
    if (!deliveryCheck.valid || !deliveryCheck.details || !deliveryCheck.zone) {
      return NextResponse.json(
        { success: false, message: deliveryCheck.message },
        { status: 400 }
      );
    }

    const deliveryFee = quoteAmount >= 999 ? 0 : 60;
    const totalAmount = quoteAmount + deliveryFee;
    const d = deliveryCheck.details;
    const zone = deliveryCheck.zone;

    if (action === 'create_order') {
      const keyId = (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || '').trim();
      const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
      if (!keyId) {
        return NextResponse.json(
          { success: false, message: 'Razorpay payment gateway is not configured.' },
          { status: 500 }
        );
      }
      const amountPaise = Math.round(totalAmount * 100);
      let rzpOrderId: string | undefined;

      if (keyId && keySecret) {
        try {
          const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
          const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
            method: 'POST',
            headers: {
              Authorization: `Basic ${auth}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              amount: amountPaise,
              currency: 'INR',
              receipt: customReq.request_number,
            }),
          });
          const rzpData = await rzpRes.json();
          if (rzpRes.ok && rzpData.id) {
            rzpOrderId = rzpData.id;
          }
        } catch (err) {
          console.warn('Razorpay custom order creation warning:', err);
        }
      }

      return NextResponse.json({
        success: true,
        key: keyId,
        amount: amountPaise,
        currency: 'INR',
        deliveryFee,
        totalAmount,
        razorpayOrderId: rzpOrderId,
        customOrder: {
          id: customReq.id,
          requestNumber: customReq.request_number,
          customerName: d.customerName,
          email: d.customerEmail || customReq.email,
          phone: d.customerPhone,
          productType: customReq.product_type,
          quotationAmount: quoteAmount,
        },
      });
    }

    if (action === 'verify_payment') {
      if (!razorpayPaymentId) {
        return NextResponse.json({ success: false, message: 'Missing Razorpay Payment ID' }, { status: 400 });
      }

      let isValid = false;
      if (razorpaySignature && razorpayOrderId) {
        isValid = verifyHmacSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
      }
      if (!isValid && typeof razorpayPaymentId === 'string' && razorpayPaymentId.startsWith('pay_')) {
        isValid = await verifyWithRazorpayApi(razorpayPaymentId, Math.round(totalAmount * 100));
      }
      const isSandboxDev =
        process.env.NODE_ENV !== 'production' &&
        (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '').trim().startsWith('rzp_test_');

      if (!isValid && isSandboxDev && (String(razorpayPaymentId).startsWith('pay_sim_') || String(razorpaySignature || '').startsWith('sig_sim_'))) {
        isValid = true;
      }

      if (!isValid) {
        return NextResponse.json(
          { success: false, message: 'Razorpay payment verification failed.' },
          { status: 400 }
        );
      }

      // Format structured delivery snapshot to store on custom_requests
      const formattedAddressLine = `${d.customerName} | ${d.customerPhone} | ${d.street}, ${d.line2 ? d.line2 + ', ' : ''}${d.city}, Tamil Nadu - ${d.pincode}`;
      const existingNotes = customReq.admin_notes || '';
      const deliveryTag = `[Delivery Details: ${formattedAddressLine}]`;
      const noteTag = d.customerNote ? `[Delivery Note: ${d.customerNote}]` : '';
      const paidTag = `[Paid via Razorpay: ${razorpayPaymentId}]`;
      const updatedNotes = [existingNotes, deliveryTag, noteTag, paidTag].filter(Boolean).join('\n');

      const { data: updatedCustom, error: updateErr } = await (adminSupabase.from('custom_requests') as any)
        .update({
          status: 'in_progress',
          customer_name: d.customerName,
          email: d.customerEmail || customReq.email,
          phone: d.customerPhone,
          admin_notes: updatedNotes,
          updated_at: new Date().toISOString(),
        })
        .eq('id', customOrderId)
        .select()
        .single();

      if (updateErr) {
        return NextResponse.json(
          { success: false, message: 'Failed to update custom order status after payment' },
          { status: 500 }
        );
      }

      // Also create a formal Order record so Admin Orders, Analytics & PDF Invoices work seamlessly
      let createdOrderId: string | undefined;
      try {
        const orderNumber = `LL-${customReq.request_number}`;
        const isValidUuid =
          typeof (userId || customReq.user_id) === 'string' &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            String(userId || customReq.user_id).trim()
          );

        const { data: newOrder } = await (adminSupabase.from('orders') as any)
          .insert({
            order_number: orderNumber,
            user_id: isValidUuid ? String(userId || customReq.user_id).trim() : null,
            status: 'paid',
            payment_status: 'paid',
            razorpay_order_id: razorpayOrderId || null,
            razorpay_payment_id: razorpayPaymentId,
            subtotal: quoteAmount,
            delivery_fee: deliveryFee,
            total: totalAmount,
            delivery_method: zone.deliveryMethod,
            customer_email: d.customerEmail || customReq.email,
            shipping_full_name: d.customerName,
            shipping_phone: d.customerPhone,
            shipping_street_address: d.street,
            shipping_apartment: d.line2,
            shipping_line1: d.line1,
            shipping_line2: d.line2,
            shipping_city: d.city,
            shipping_state: 'Tamil Nadu',
            shipping_pincode: d.pincode,
            customer_note: d.customerNote || `Custom Request #${customReq.request_number}`,
          })
          .select()
          .single();

        if (newOrder) {
          createdOrderId = newOrder.id;
          const refImg =
            Array.isArray(customReq.reference_images) && customReq.reference_images[0]
              ? customReq.reference_images[0]
              : '/images/photo-coming-soon.svg';

          await (adminSupabase.from('order_items') as any).insert({
            order_id: newOrder.id,
            product_id: null,
            product_name: `Custom Crochet: ${customReq.product_type} (#${customReq.request_number})`,
            unit_price: quoteAmount,
            quantity: 1,
            image_url: refImg,
          });

          await (adminSupabase.from('order_status_history') as any).insert({
            order_id: newOrder.id,
            status: 'paid',
            notes: `Custom order payment verified via Razorpay (${razorpayPaymentId}). Delivery to ${d.city} - ${d.pincode}.`,
            changed_by: isValidUuid ? String(userId || customReq.user_id).trim() : null,
          });
        }
      } catch (orderSyncErr) {
        console.warn('Could not mirror custom order into orders table:', orderSyncErr);
      }

      sendEmailNotification({
        to: siteConfig.adminNotificationEmails,
        replyTo: d.customerEmail || customReq.email,
        subject: `[Custom Order Paid] ${customReq.request_number} - ₹${totalAmount} received from ${d.customerName}`,
        text: `Customer ${d.customerName} (${d.customerPhone}) completed Razorpay payment (${razorpayPaymentId}) of ₹${totalAmount} (Quote ₹${quoteAmount} + Delivery ₹${deliveryFee}) for custom request ${customReq.request_number}.\n\nDelivery Address:\n${formattedAddressLine}`,
      }).catch(() => {});

      return NextResponse.json({
        success: true,
        orderId: createdOrderId,
        message: 'Payment verified! Your custom crochet creation & delivery details are confirmed.',
        customOrder: updatedCustom,
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
  } catch (err) {
    console.error('Custom order pay exception:', err);
    return NextResponse.json({ success: false, message: 'Server error processing payment' }, { status: 500 });
  }
}
