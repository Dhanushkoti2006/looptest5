import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      return NextResponse.json(
        { success: false, message: 'Multipart form data with an image file is required.' },
        { status: 400 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, message: 'No image file provided.' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { success: false, message: 'Only JPEG, PNG, and WebP images are supported.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, message: 'Image size must be 5MB or less.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const cleanName = (file.name || 'reference.jpg').replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `custom-ref-${Date.now()}-${cleanName}`;

    // Try Supabase storage buckets ('custom-request-refs', then 'product-images')
    try {
      const adminSupabase = createAdminClient();
      for (const bucket of ['custom-request-refs', 'product-images']) {
        const { data: uploadData, error: uploadError } = await adminSupabase.storage
          .from(bucket)
          .upload(filename, buffer, {
            contentType: file.type,
            upsert: true,
          });

        if (!uploadError && uploadData) {
          const { data: publicUrlData } = adminSupabase.storage
            .from(bucket)
            .getPublicUrl(filename);

          if (publicUrlData?.publicUrl) {
            return NextResponse.json({
              success: true,
              url: publicUrlData.publicUrl,
            });
          }
        }
      }
    } catch (storageErr) {
      console.warn('Custom reference storage upload fallback:', storageErr);
    }

    // Fallback to base64 data URL (within reasonable size)
    const base64Data = `data:${file.type};base64,${buffer.toString('base64')}`;
    return NextResponse.json({
      success: true,
      url: base64Data,
    });
  } catch (error) {
    console.error('Custom reference upload error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to upload reference image.' },
      { status: 500 }
    );
  }
}
