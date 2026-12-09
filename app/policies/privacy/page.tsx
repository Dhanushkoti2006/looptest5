import React from 'react';
import Link from 'next/link';
import { siteConfig } from '@/src/config/site';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:py-16 space-y-6">
      <h1 className="font-serif text-3xl font-bold text-brand-900">Privacy Policy</h1>
      <div className="bg-white p-8 rounded-3xl border border-canvas-border shadow-cozy text-xs text-gray-700 leading-relaxed space-y-4">
        <p>
          <strong>Last Updated: December 2026</strong>
        </p>
        <p>
          <strong>{siteConfig.name}</strong> (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) operates the storefront at{' '}
          <strong>{siteConfig.url}</strong>. We are committed to protecting your personal information and handling customer data transparently and responsibly.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">1. Information We Collect</h3>
        <p>
          When you browse our store, create an account, submit a custom order request, or place an order, we collect:
          <br />- Contact details: Full name, email address, and 10-digit mobile number.
          <br />- Delivery information: Street/house address, locality, Tamil Nadu city/district, and PIN code.
          <br />- Order &amp; customization details: Product selections, optional gift notes, and optional reference images uploaded for custom orders.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">2. How We Use Your Information</h3>
        <p>
          We use your information strictly to verify login OTPs, confirm and handcraft your orders, process prepaid payments, arrange Tamil Nadu courier/local delivery, generate GST-free order invoices, and respond to your support inquiries. We never sell or rent your personal data to third-party marketers.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">3. Payment Security (Razorpay)</h3>
        <p>
          We never collect or store your debit/credit card numbers, CVV, UPI PIN, or net-banking passwords on our servers. All online transactions are processed directly by <strong>Razorpay</strong> over 256-bit SSL encrypted connections compliant with PCI-DSS standards.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">4. Cookies &amp; Service Providers</h3>
        <p>
          Essential cookies and browser local storage are used to maintain your login session, shopping cart, and wishlist. We share minimum necessary order data only with trusted service providers (Supabase for secure database/authentication, Razorpay for payment processing, email delivery providers for order notifications, and courier partners for shipping).
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">5. Data Retention &amp; Your Rights</h3>
        <p>
          Order and invoice records are retained as needed for customer support, refunds, and statutory bookkeeping. You may request correction or deletion of your account profile at any time by writing to{' '}
          <a href={`mailto:${siteConfig.contactEmail}`} className="underline font-semibold text-brand-700">
            {siteConfig.contactEmail}
          </a>
          .
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">6. Contact &amp; Grievance Support</h3>
        <p>
          For any privacy questions or concerns, please contact:
          <br />
          <strong>{siteConfig.name}</strong> • {siteConfig.location}
          <br />
          Email:{' '}
          <a href={`mailto:${siteConfig.contactEmail}`} className="underline font-semibold text-brand-700">
            {siteConfig.contactEmail}
          </a>{' '}
          •{' '}
          <Link href="/contact" className="underline font-semibold text-brand-700">
            Contact Us Page
          </Link>
        </p>
      </div>
    </div>
  );
}
