import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { createAdminClient } from '@/lib/supabase/admin';
import { notifyAdminsCustomRequest } from '@/lib/email/notifications';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function parseDescriptionSpecs(rawDescription: string) {
  const raw = rawDescription || '';
  const lines = raw.split('\n');
  const cleanLines: string[] = [];
  let preferredColors = '';
  let preferredSize = '';
  let quantity = 1;
  let requiredDeliveryDate = '';
  let additionalNotes = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('Colors:')) {
      preferredColors = trimmed.replace('Colors:', '').trim();
    } else if (trimmed.startsWith('Size:')) {
      preferredSize = trimmed.replace('Size:', '').trim();
    } else if (trimmed.startsWith('Quantity:')) {
      const q = parseInt(trimmed.replace('Quantity:', '').trim(), 10);
      if (!isNaN(q) && q > 0) quantity = q;
    } else if (trimmed.startsWith('Target Date:')) {
      requiredDeliveryDate = trimmed.replace('Target Date:', '').trim();
    } else if (trimmed.startsWith('Additional Notes:')) {
      additionalNotes = trimmed.replace('Additional Notes:', '').trim();
    } else {
      cleanLines.push(line);
    }
  }

  return {
    cleanDescription: cleanLines.join('\n').trim(),
    preferredColors: preferredColors || 'Standard / As described',
    preferredSize: preferredSize || 'Standard',
    quantity,
    requiredDeliveryDate: requiredDeliveryDate || 'Flexible',
    additionalNotes,
  };
}

function parseAdminNotesMetadata(rawNotes: string) {
  const lines = (rawNotes || '').split('\n');
  const cleanLines: string[] = [];
  let deliveryAddress = '';
  let deliveryNote = '';
  let razorpayPaymentId = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('[Delivery Details:') && trimmed.endsWith(']')) {
      deliveryAddress = trimmed.slice('[Delivery Details:'.length, -1).trim();
    } else if (trimmed.startsWith('[Delivery Note:') && trimmed.endsWith(']')) {
      deliveryNote = trimmed.slice('[Delivery Note:'.length, -1).trim();
    } else if (trimmed.startsWith('[Paid via Razorpay:') && trimmed.endsWith(']')) {
      razorpayPaymentId = trimmed.slice('[Paid via Razorpay:'.length, -1).trim();
    } else if (trimmed) {
      cleanLines.push(trimmed);
    }
  }

  return {
    cleanAdminNotes: cleanLines.join('\n').trim(),
    deliveryAddress,
    deliveryNote,
    razorpayPaymentId,
  };
}

function formatCustomOrder(row: any) {
  if (!row) return null;
  const parsed = parseDescriptionSpecs(row.description || '');
  const adminNotes = row.admin_notes || '';
  const notesMeta = parseAdminNotesMetadata(adminNotes);
  const isPaid = Boolean(notesMeta.razorpayPaymentId) || adminNotes.includes('[Paid via Razorpay:') || row.status === 'in_progress' || row.status === 'completed';

  return {
    id: row.id,
    requestNumber: row.request_number,
    userId: row.user_id,
    customerName: row.customer_name,
    email: row.email,
    phone: row.phone,
    productType: row.product_type,
    description: parsed.cleanDescription || row.description,
    fullDescription: row.description,
    preferredColors: parsed.preferredColors,
    preferredSize: parsed.preferredSize,
    quantity: parsed.quantity,
    requiredDeliveryDate: parsed.requiredDeliveryDate,
    additionalNotes: parsed.additionalNotes,
    referenceImages: Array.isArray(row.reference_images) ? row.reference_images : [],
    budgetRange: row.budget_range,
    status: row.status || 'pending',
    adminNotes,
    cleanAdminNotes: notesMeta.cleanAdminNotes,
    deliveryAddress: notesMeta.deliveryAddress,
    deliveryNote: notesMeta.deliveryNote,
    razorpayPaymentId: notesMeta.razorpayPaymentId,
    isPaid,
    quotationAmount: row.quotation_amount ? Number(row.quotation_amount) : null,
    quotation: row.quotation_amount
      ? {
          quoteAmount: Number(row.quotation_amount),
          breakdown: adminNotes,
          estimatedPrepDays: 4,
          validUntil: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
        }
      : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    request_number: row.request_number,
    customer_name: row.customer_name,
    product_type: row.product_type,
    reference_images: Array.isArray(row.reference_images) ? row.reference_images : [],
    budget_range: row.budget_range,
    admin_notes: adminNotes,
    quotation_amount: row.quotation_amount,
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const email = searchParams.get('email');
    const id = searchParams.get('id');
    const requestNumber = searchParams.get('requestNumber');

    const adminSupabase = createAdminClient();

    if (id || requestNumber) {
      let rowQuery = (adminSupabase.from('custom_requests') as any).select('*');
      if (id) {
        rowQuery = rowQuery.eq('id', id);
      } else if (requestNumber) {
        rowQuery = rowQuery.ilike('request_number', requestNumber.trim().replace(/^#/, ''));
      }
      const { data: row, error } = await rowQuery.maybeSingle();

      if (error || !row) {
        return NextResponse.json({ success: false, message: 'Custom order request not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, customOrder: formatCustomOrder(row) });
    }

    let query = (adminSupabase.from('custom_requests') as any)
      .select('*')
      .order('created_at', { ascending: false });

    if (userId && email) {
      query = query.or(`user_id.eq.${userId},email.ilike.${email}`);
    } else if (userId) {
      query = query.eq('user_id', userId);
    } else if (email) {
      query = query.ilike('email', email);
    }

    const { data: rows, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, message: 'Failed to fetch custom orders' }, { status: 500 });
    }

    const formatted = (rows || []).map(formatCustomOrder);
    return NextResponse.json({ success: true, count: formatted.length, customOrders: formatted });
  } catch (error) {
    console.error('Custom orders GET exception:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch custom orders' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      userId,
      customerName,
      email,
      phone,
      productType,
      description,
      preferredColors,
      preferredSize,
      quantity,
      budgetRange,
      requiredDeliveryDate,
      referenceImages = [],
      additionalNotes,
    } = body;

    if (!customerName || !email || !productType || !description) {
      return NextResponse.json(
        { success: false, message: 'Customer name, email, product type, and description are required.' },
        { status: 400 }
      );
    }

    // Enforce minimum 3-day preparation lead time on delivery date if provided
    if (requiredDeliveryDate) {
      const minDate = new Date();
      minDate.setHours(0, 0, 0, 0);
      minDate.setDate(minDate.getDate() + 3);
      const chosen = new Date(requiredDeliveryDate);
      if (!isNaN(chosen.getTime()) && chosen < minDate) {
        return NextResponse.json(
          { success: false, message: 'Minimum preparation time for custom orders is 3 days. Please select a date at least 3 days from today.' },
          { status: 400 }
        );
      }
    }

    const requestNumber = `CR-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const adminSupabase = createAdminClient();

    const specLines: string[] = [];
    if (preferredColors) specLines.push(`Colors: ${preferredColors}`);
    if (preferredSize) specLines.push(`Size: ${preferredSize}`);
    if (quantity) specLines.push(`Quantity: ${quantity}`);
    if (requiredDeliveryDate) specLines.push(`Target Date: ${requiredDeliveryDate}`);
    if (additionalNotes) specLines.push(`Additional Notes: ${additionalNotes}`);

    const fullDescription = specLines.length > 0
      ? `${description}\n\n${specLines.join('\n')}`
      : description;

    const isValidUuid = typeof userId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId.trim());

    const { data: inserted, error } = await (adminSupabase.from('custom_requests') as any)
      .insert({
        request_number: requestNumber,
        user_id: isValidUuid ? userId.trim() : null,
        customer_name: String(customerName).trim(),
        email: String(email).trim(),
        phone: String(phone || '').trim(),
        product_type: String(productType).trim(),
        description: fullDescription,
        budget_range: budgetRange || 'Flexible',
        reference_images: Array.isArray(referenceImages) ? referenceImages.filter(Boolean) : [],
        status: 'pending',
      })
      .select()
      .single();

    if (error || !inserted) {
      console.error('Custom request insert error:', error);
      return NextResponse.json(
        {
          success: false,
          message: error?.message ? `Failed to save custom request: ${error.message}` : 'Failed to save custom request',
        },
        { status: 500 }
      );
    }

    // Async admin notification
    notifyAdminsCustomRequest({
      requestNumber: inserted.request_number,
      customerName: inserted.customer_name,
      customerEmail: inserted.email,
      productType: inserted.product_type,
      budgetRange: inserted.budget_range,
    }).catch((notifErr) => console.warn('Admin custom request notification error:', notifErr));

    return NextResponse.json({
      success: true,
      message: 'Your custom crochet request has been submitted! Our artisan team will review it and send a custom quote.',
      customOrder: formatCustomOrder(inserted),
    });
  } catch (error) {
    console.error('Custom order POST error:', error);
    return NextResponse.json({ success: false, message: 'Failed to submit custom order request' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return auth.errorResponse!;
    }

    const body = await req.json();
    const { id, quotation, status, adminNotes } = body;

    if (!id) {
      return NextResponse.json({ success: false, message: 'Request ID is required' }, { status: 400 });
    }

    const adminSupabase = createAdminClient();
    const updatePayload: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    const allowedStatuses = new Set([
      'pending',
      'quoted',
      'accepted',
      'rejected',
      'in_progress',
      'completed',
      'cancelled',
    ]);

    if (status) {
      const normalized = String(status).toLowerCase().trim();
      if (allowedStatuses.has(normalized)) {
        updatePayload.status = normalized;
      } else {
        const lower = normalized.replace(/_/g, ' ');
        if (lower.includes('accept')) updatePayload.status = 'accepted';
        else if (lower.includes('quoted') || lower.includes('quote')) updatePayload.status = 'quoted';
        else if (lower.includes('reject')) updatePayload.status = 'rejected';
        else if (lower.includes('production') || lower.includes('progress') || lower.includes('paid')) updatePayload.status = 'in_progress';
        else if (lower.includes('complet')) updatePayload.status = 'completed';
        else if (lower.includes('cancel')) updatePayload.status = 'cancelled';
        else updatePayload.status = 'pending';
      }
    }

    if (quotation && quotation.quoteAmount !== undefined && Number(quotation.quoteAmount) > 0) {
      updatePayload.quotation_amount = Number(quotation.quoteAmount);
      if (!updatePayload.status) {
        updatePayload.status = 'quoted';
      }
    }

    if (adminNotes !== undefined || (quotation && quotation.breakdown !== undefined)) {
      updatePayload.admin_notes = adminNotes !== undefined ? adminNotes : quotation?.breakdown;
    }

    const { data: updated, error } = await (adminSupabase.from('custom_requests') as any)
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error || !updated) {
      console.error('Custom order PATCH error:', error);
      return NextResponse.json(
        { success: false, message: error?.message || 'Custom order not found or update failed' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, customOrder: formatCustomOrder(updated) });
  } catch (error) {
    console.error('Custom order PATCH exception:', error);
    return NextResponse.json({ success: false, message: 'Failed to update custom order' }, { status: 500 });
  }
}
