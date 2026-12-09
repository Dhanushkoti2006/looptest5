'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/src/config/site';
import { Mail, Clock, MapPin, MessageSquare, Send, CheckCircle2, HelpCircle } from 'lucide-react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setSending(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim() || 'General Inquiry',
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        setTimeout(() => setSubmitted(false), 5000);
      } else {
        setErrorMsg(data.message || 'Could not send message. Please try again.');
      }
    } catch {
      setErrorMsg('Network error sending message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const faqs = [
    {
      q: 'How long does it take to make and deliver my crochet order?',
      a: 'Ready-to-ship items are dispatched within 24 hours and delivered in 1–2 business days across Tamil Nadu. Made-to-order items take 2–4 business days to handcraft and 3–5 business days for delivery. Custom orders take a minimum of 3 days depending on design.',
    },
    {
      q: 'Can I wash or clean my crochet products?',
      a: 'Yes! Spot cleaning with a damp cloth and mild soap is ideal. For our plush amigurumi toys and granny square bags, you can gently hand wash in cold water with mild baby detergent, reshape while damp, and flat-dry in the shade. Do not bleach or wring.',
    },
    {
      q: 'Can I request specific wedding bouquet or bridesmaid colors?',
      a: 'Absolutely! Our Custom Order Studio lets you pick your exact color theme (or upload a swatch photo of your wedding outfit). We will match yarns accordingly and send photo previews before shipping.',
    },
    {
      q: 'What payment methods do you accept?',
      a: 'We accept all secure payments powered by Razorpay: UPI (Google Pay, PhonePe, Paytm, BHIM), all major Credit/Debit Cards (RuPay, Visa, Mastercard), and 50+ NetBanking options.',
    },
    {
      q: 'Where do you deliver?',
      a: 'Online checkout is available across all 38 districts of Tamil Nadu (Free delivery on orders above ₹999). Living outside Tamil Nadu? Send us a DM on Instagram @loop__nd__love and we will gladly arrange your order!',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      <div className="text-center max-w-xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-500">Get in Touch</span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-brand-900 mt-1">We Would Love to Hear From You</h1>
        <p className="text-sm text-gray-500 mt-2">
          Have a query about product care, wholesale orders, or custom designs? Our artisan support team is here to assist.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info (1 col) */}
        <div className="bg-brand-900 text-cream-100 p-8 rounded-3xl space-y-6 flex flex-col justify-between">
          <div className="space-y-6">
            <h3 className="font-serif text-2xl font-bold text-white">Artisan Studio</h3>
            <p className="text-xs text-cream-200/80 leading-relaxed">
              Every stitch is handcrafted at our partner home workshops across India.
            </p>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-brand-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white">Email Us</span>
                  <a href={`mailto:${siteConfig.contactEmail}`} className="hover:underline text-cream-200">
                    {siteConfig.contactEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageSquare className="w-4 h-4 text-pink-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white">Instagram DM</span>
                  <a
                    href={siteConfig.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-cream-200 font-medium"
                  >
                    {siteConfig.instagramHandle}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brand-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white">Business Location</span>
                  <span className="text-cream-200">Loop &amp; Love Handmade Studio, {siteConfig.location}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-brand-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-white">Support Hours</span>
                  <span className="text-cream-200">Monday – Saturday, 10:00 AM – 6:00 PM IST</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2 text-[11px]">
              <Link href="/policies/shipping" className="px-2.5 py-1 rounded-full bg-brand-800 hover:bg-brand-700 text-cream-200">
                Shipping Policy
              </Link>
              <Link href="/policies/returns" className="px-2.5 py-1 rounded-full bg-brand-800 hover:bg-brand-700 text-cream-200">
                Cancellation &amp; Refunds
              </Link>
              <Link href="/policies/privacy" className="px-2.5 py-1 rounded-full bg-brand-800 hover:bg-brand-700 text-cream-200">
                Privacy Policy
              </Link>
              <Link href="/policies/terms" className="px-2.5 py-1 rounded-full bg-brand-800 hover:bg-brand-700 text-cream-200">
                Terms &amp; Conditions
              </Link>
            </div>

            <div className="p-4 bg-brand-800/80 rounded-2xl border border-brand-700/60 text-xs text-cream-100 space-y-2">
              <p className="font-bold text-white">💐 Planning a Bulk Order?</p>
              <p className="text-[11px] text-cream-200/90 leading-relaxed">
                For wedding favours, return gifts, or bulk orders, DM us directly on{' '}
                <a
                  href={siteConfig.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-bold text-white"
                >
                  Instagram {siteConfig.instagramHandle}
                </a>{' '}
                for custom bulk pricing!
              </p>
            </div>
          </div>

          <div className="p-4 bg-brand-800/80 rounded-2xl border border-brand-700/60 text-[11px] text-cream-300">
            🌸 <strong>Artisan Pledge:</strong> We communicate exclusively via Instagram DM & Email, and respond within 24 business hours.
          </div>
        </div>

        {/* Contact Form (2 cols) */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-canvas-border shadow-cozy space-y-6">
          <h3 className="font-serif font-bold text-xl text-brand-900 pb-2 border-b border-canvas-border">
            Send an Inquiry Message
          </h3>

          {submitted && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Thank you! Your message has been sent to our artisan team. We will get back to you shortly.</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs p-3 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. priya@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs p-3 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Subject</label>
              <input
                type="text"
                placeholder="e.g. Question about bouquet care or wholesale gifting"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full text-xs p-3 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Message *</label>
              <textarea
                required
                rows={4}
                placeholder="How can we assist you with our handmade creations?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full text-xs p-3 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="px-8 py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center gap-2 shadow-cozy transition-all disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" /> {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>

      {/* FAQS */}
      <section className="pt-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-500">Got Questions?</span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-900 mt-1">Frequently Asked Questions</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {faqs.map((faq, i) => (
            <div key={i} className="p-6 bg-white rounded-3xl border border-canvas-border shadow-2xs space-y-2">
              <h4 className="font-serif font-bold text-base text-brand-900 flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                {faq.q}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed pl-6">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
