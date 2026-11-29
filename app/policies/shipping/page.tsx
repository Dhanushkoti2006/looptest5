import React from 'react';

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:py-16 space-y-6">
      <h1 className="font-serif text-3xl font-bold text-brand-900">Shipping & Delivery Policy</h1>
      <div className="bg-white p-8 rounded-3xl border border-canvas-border shadow-cozy text-xs text-gray-700 leading-relaxed space-y-4">
        <p><strong>Last Updated: November 2026</strong></p>
        <p>
          At <strong>Loop & Love</strong>, every single product is meticulously handcrafted by skilled women artisans. Online checkout is currently available across all 38 districts of <strong>Tamil Nadu</strong> (if you live outside Tamil Nadu, DM us on Instagram <strong>@loop__nd__love</strong> to place your order).
        </p>
        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">1. Preparation & Delivery Time</h3>
        <p>
          - <strong>Ready-to-ship items:</strong> Dispatched within 24 hours; delivered in <strong>1–2 business days</strong> across Tamil Nadu.<br />
          - <strong>Made-to-order items:</strong> Handcrafted in <strong>2–4 business days</strong>; delivered in <strong>3–5 business days</strong> across Tamil Nadu.<br />
          - <strong>Custom & personalized orders:</strong> Minimum 3 days preparation time depending on design complexity.
        </p>
        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">2. Shipping Charges & Free Shipping Threshold</h3>
        <p>
          - <strong>Free Delivery:</strong> Available on all orders with a subtotal of ₹999 or above.<br />
          - A standard flat delivery fee of <strong>₹60</strong> applies to orders under ₹999 across Tamil Nadu.
        </p>
        <h3 className="font-serif font-bold text-base text-brand-900 pt-2">3. Courier Partners & Tracking</h3>
        <p>
          All orders are shipped via trusted express courier partners (BlueDart, Delhivery, DTDC). A live tracking link is emailed and available inside your Loop & Love account dashboard.
        </p>
      </div>
    </div>
  );
}
