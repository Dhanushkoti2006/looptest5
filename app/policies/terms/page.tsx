import React from 'react';
import Link from 'next/link';
import { siteConfig } from '@/src/config/site';

export default function TermsAndConditionsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:py-16 space-y-6">
      <h1 className="font-serif text-3xl font-bold text-brand-900">Terms &amp; Conditions</h1>
      <div className="bg-white p-8 rounded-3xl border border-canvas-border shadow-cozy text-xs text-gray-700 leading-relaxed space-y-4">
        <p>
          <strong>Last Updated: December 2026</strong>
        </p>
        <p>
          Welcome to <strong>{siteConfig.name}</strong> ({siteConfig.url}), operated from {siteConfig.location}. By accessing our website or purchasing any product, you agree to comply with and be bound by the following Terms &amp; Conditions.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">1. Handmade Products &amp; Descriptions</h3>
        <p>
          All products offered on {siteConfig.name} are handcrafted by artisans using yarn. While we photograph products accurately, minor variations in dimensions, stitch tension, or yarn colour shades under different screens are natural qualities of handmade goods and do not constitute defects.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">2. Pricing, Delivery Charges &amp; Payments</h3>
        <p>
          All listed prices are in Indian Rupees (INR) with no hidden fees. Standard Tamil Nadu delivery is ₹60 for orders below ₹999 and free on orders of ₹999 or above. Payments are strictly prepaid and processed securely via Razorpay (UPI, Debit/Credit Cards, NetBanking). Orders are confirmed only upon successful payment verification.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">3. Service Area &amp; Custom Orders</h3>
        <p>
          Online website checkout serves all 38 districts of Tamil Nadu (excluding Puducherry UT PIN codes). Customers outside Tamil Nadu may reach out on Instagram ({siteConfig.instagramHandle}) for custom order assistance. Ready-to-ship orders dispatch in 1 business day; made-to-order items require 2–4 business days; custom orders require a minimum of 3 days after quote payment.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">4. Cancellations, Returns &amp; Refunds</h3>
        <p>
          Cancellations, replacements for transit damage, and refund timelines (5–7 business days to your original Razorpay payment source) are governed by our{' '}
          <Link href="/policies/returns" className="underline font-semibold text-brand-700">
            Cancellation, Return &amp; Refund Policy
          </Link>{' '}
          and{' '}
          <Link href="/policies/shipping" className="underline font-semibold text-brand-700">
            Shipping &amp; Delivery Policy
          </Link>
          .
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">5. User Responsibilities &amp; Prohibited Use</h3>
        <p>
          You agree to provide accurate delivery and contact information when placing an order and not to misuse our site, attempt fraudulent transactions, scrape content, or bypass security controls. We reserve the right to cancel suspected fraudulent or unserviceable orders with a full refund to the original payment method.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">6. Intellectual Property &amp; Liability</h3>
        <p>
          All logos, images, designs, and content on {siteConfig.url} belong to {siteConfig.name} and may not be reproduced or resold without permission. Our liability for any order is strictly limited to the amount paid for that specific order.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">7. Governing Law &amp; Grievance Contact</h3>
        <p>
          These Terms &amp; Conditions are governed by the laws of India, subject to the jurisdiction of courts in Tamil Nadu. For support, grievances, or inquiries (Monday – Saturday, 10:00 AM – 6:00 PM IST), contact{' '}
          <a href={`mailto:${siteConfig.contactEmail}`} className="underline font-semibold text-brand-700">
            {siteConfig.contactEmail}
          </a>{' '}
          or visit{' '}
          <Link href="/contact" className="underline font-semibold text-brand-700">
            Contact Us
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
