import React from 'react';
import Link from 'next/link';
import { siteConfig } from '@/src/config/site';

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:py-16 space-y-6">
      <h1 className="font-serif text-3xl font-bold text-brand-900">Shipping &amp; Delivery Policy</h1>
      <div className="bg-white p-8 rounded-3xl border border-canvas-border shadow-cozy text-xs text-gray-700 leading-relaxed space-y-4">
        <p>
          <strong>Last Updated: December 2026</strong>
        </p>
        <p>
          At <strong>{siteConfig.name}</strong> ({siteConfig.url}), every item is handcrafted and quality-checked before dispatch from our studio in {siteConfig.location}. Online website checkout currently covers all 38 districts of <strong>Tamil Nadu</strong>. Customers outside Tamil Nadu can place orders via Instagram DM at{' '}
          <a
            href={siteConfig.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-bold text-brand-700"
          >
            {siteConfig.instagramHandle}
          </a>
          .
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">1. Preparation &amp; Delivery Timelines</h3>
        <p>
          - <strong>Ready-to-ship items:</strong> Dispatched within <strong>1 business day</strong>; delivered in <strong>1–2 business days</strong> across Tamil Nadu.
          <br />
          - <strong>Made-to-order items:</strong> Freshly handcrafted in <strong>2–4 business days</strong>; delivered in <strong>3–5 business days</strong> across Tamil Nadu.
          <br />- <strong>Custom &amp; personalized orders:</strong> Minimum <strong>3 business days</strong> preparation time after payment verification, plus 2–4 business days transit time.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">2. Shipping Charges</h3>
        <p>
          - <strong>Free Delivery:</strong> Automatically applied on all orders with a subtotal of <strong>₹999 or above</strong>.
          <br />- <strong>Standard Delivery Fee:</strong> Flat <strong>₹60</strong> across Tamil Nadu for orders below ₹999.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">3. Courier Partners &amp; Order Tracking</h3>
        <p>
          Orders are shipped via reliable domestic delivery partners (such as BlueDart, Delhivery, DTDC, or India Post Speed Post) and hand delivery within our local service areas. Once shipped, tracking details are sent to your registered email and displayed in your{' '}
          <Link href="/track-order" className="underline font-semibold text-brand-700">
            Order Tracking
          </Link>{' '}
          and account orders page.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">4. Address Accuracy &amp; Support</h3>
        <p>
          Please ensure your 6-digit Tamil Nadu PIN code, street address, and 10-digit mobile number are accurate during checkout. For shipping assistance or delivery delays, email{' '}
          <a href={`mailto:${siteConfig.contactEmail}`} className="underline font-semibold text-brand-700">
            {siteConfig.contactEmail}
          </a>{' '}
          with your order number (Mon–Sat, 10:00 AM – 6:00 PM IST).
        </p>
      </div>
    </div>
  );
}
