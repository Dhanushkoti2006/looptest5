import React from 'react';
import Link from 'next/link';
import { siteConfig } from '@/src/config/site';

export default function ReturnsPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:py-16 space-y-6">
      <h1 className="font-serif text-3xl font-bold text-brand-900">Cancellation, Return &amp; Refund Policy</h1>
      <div className="bg-white p-8 rounded-3xl border border-canvas-border shadow-cozy text-xs text-gray-700 leading-relaxed space-y-4">
        <p>
          <strong>Last Updated: December 2026</strong>
        </p>
        <p>
          At <strong>{siteConfig.name}</strong> ({siteConfig.url}), every product is individually handcrafted by skilled artisans. Because each stitch is made with care, slight natural variations in stitch tension or yarn dye shade are genuine characteristics of handmade craft.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">1. Order Cancellation Policy</h3>
        <p>
          - <strong>Ready-to-ship orders:</strong> May be cancelled before the order has been packed or dispatched via your{' '}
          <Link href="/account/orders" className="underline font-semibold text-brand-700">
            Account Orders
          </Link>{' '}
          page or by emailing{' '}
          <a href={`mailto:${siteConfig.contactEmail}`} className="underline font-semibold text-brand-700">
            {siteConfig.contactEmail}
          </a>
          . Once dispatched, orders cannot be cancelled.
          <br />- <strong>Made-to-order &amp; bespoke custom orders:</strong> Cannot be cancelled once crafting has started, as yarns and custom specifications are prepared specifically for your order.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">2. Returns &amp; Replacements (Damaged / Incorrect Items)</h3>
        <p>
          Due to the personalized and artisanal nature of crochet goods, we accept returns or free replacements only if an item arrives <strong>damaged in transit</strong>, <strong>defective</strong>, or <strong>incorrect</strong> compared to your confirmed order.
        </p>
        <p>
          Please report the issue within <strong>48 hours of delivery</strong> by emailing{' '}
          <a href={`mailto:${siteConfig.contactEmail}`} className="underline font-bold text-brand-700">
            {siteConfig.contactEmail}
          </a>{' '}
          or messaging us on Instagram{' '}
          <a
            href={siteConfig.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-bold text-brand-700"
          >
            {siteConfig.instagramHandle}
          </a>{' '}
          with your order number and a clear unboxing photo or short unboxing video.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">3. Non-Returnable Items</h3>
        <p>
          - Bespoke custom orders or personalized items (unless received damaged or defective).
          <br />- Products showing signs of use, washing damage, or missing original packaging/tags, or requests raised after 48 hours of delivery.
        </p>

        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">4. Refund Processing &amp; Timelines</h3>
        <p>
          Once an eligible cancellation or return/damage claim is verified and approved, refunds are initiated within <strong>1–2 business days</strong> and credited back directly to your <strong>original payment method</strong> (Razorpay UPI, Debit/Credit Card, or NetBanking) within <strong>5–7 business days</strong>, subject to your bank&apos;s processing schedule.
        </p>
      </div>
    </div>
  );
}
