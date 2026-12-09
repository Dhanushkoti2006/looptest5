import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/src/config/site';
import { ArrowRight, Mail, MapPin, ShieldCheck, Sparkles, Truck, MessageSquare } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="space-y-16 pb-20">
      {/* HERO */}
      <section className="bg-brand-900 text-cream-100 py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <div className="relative w-24 h-24 rounded-full overflow-hidden mx-auto border-4 border-brand-400 shadow-md">
            <Image src="/images/loop-and-love-logo.jpg" alt="Loop & Love Logo" fill className="object-cover" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-cream-300">Our Artisanal Story</span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white">
            Handmade with Love, Crafted to Last.
          </h1>
          <p className="text-sm sm:text-base text-cream-200/90 max-w-2xl mx-auto leading-relaxed">
            Loop &amp; Love ({siteConfig.url}) began with a simple crochet hook, a skein of soft pastel yarn, and an enduring belief: that the most meaningful gifts in life are those crafted with patience, tenderness, and a human touch.
          </p>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">The Everlasting Bloom</span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-brand-900">
              Why We Craft Everlasting Crochet Creations
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Fresh bouquets fade within days, while handmade crochet flowers, keychains, amigurumi dolls, bookmarks, and home decor keepsakes stay vibrant for years on desks, bedside tables, and shelves.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Every tulip petal, rose leaf, amigurumi stitch, and personalized gift is hand-hooked using premium milk cotton yarn, carefully finished, and quality-checked before dispatch from our studio in {siteConfig.location}.
            </p>
          </div>

          <div className="relative aspect-4/3 rounded-3xl overflow-hidden shadow-cozy border border-canvas-border">
            <Image
              src="/images/loop-and-love-logo.jpg"
              alt="Loop & Love Handmade Crochet Studio"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* BUSINESS & TRANSPARENCY DETAILS (FOR CUSTOMERS & PAYMENT PARTNERS) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-canvas-border shadow-cozy p-6 sm:p-10 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">Business Overview</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-900">
              About Loop &amp; Love Storefront
            </h2>
            <p className="text-xs sm:text-sm text-gray-600">
              Direct-to-consumer handmade crochet boutique operating online at {siteConfig.url}.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
            <div className="p-5 rounded-2xl bg-canvas-subtle border border-canvas-border space-y-2">
              <Sparkles className="w-5 h-5 text-brand-600" />
              <h3 className="font-serif font-bold text-sm text-brand-900">What We Offer</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Everlasting crochet flower bouquets, keychains &amp; charms, plush amigurumi toys, bookmarks, floral coasters, crochet accessories, and bespoke made-to-order gifts priced transparently in Indian Rupees (INR).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-canvas-subtle border border-canvas-border space-y-2">
              <Truck className="w-5 h-5 text-brand-600" />
              <h3 className="font-serif font-bold text-sm text-brand-900">Fulfillment &amp; Delivery</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Ready-to-ship items dispatch within 1 business day and made-to-order items within 2–4 business days. Online checkout covers all 38 districts of Tamil Nadu (₹60 flat shipping, free ₹999+).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-canvas-subtle border border-canvas-border space-y-2">
              <ShieldCheck className="w-5 h-5 text-brand-600" />
              <h3 className="font-serif font-bold text-sm text-brand-900">Verified Payments &amp; Support</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Prepaid online checkout processed securely via Razorpay (UPI, RuPay/Visa/Mastercard, NetBanking). Customer support responds within 24 business hours via email and Instagram DM.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-canvas-border grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-gray-700">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
              <span>
                <strong>Location:</strong> {siteConfig.location}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-brand-600 shrink-0" />
              <span>
                <strong>Support:</strong>{' '}
                <a href={`mailto:${siteConfig.contactEmail}`} className="underline font-semibold text-brand-700">
                  {siteConfig.contactEmail}
                </a>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 text-brand-600 shrink-0" />
              <span>
                <strong>Instagram:</strong>{' '}
                <a
                  href={siteConfig.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-brand-700"
                >
                  {siteConfig.instagramHandle}
                </a>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ARTISAN COLLECTIVE */}
      <section className="bg-brand-50/70 py-16 border-y border-brand-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600">Women Empowerment</span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-brand-900">The Artisan Collective</h2>
          <p className="text-sm text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Behind every Loop &amp; Love creation is a dedicated community of home-based women crafters. By offering fair pay, flexible studio hours, and continuous quality yarn supply, every order directly supports independent handmade craftsmanship.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/shop"
              className="px-7 py-3 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-cozy inline-flex items-center gap-2"
            >
              Browse Storefront <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/custom-orders"
              className="px-7 py-3 rounded-full bg-white hover:bg-brand-50 text-brand-900 border border-brand-200 font-bold text-xs inline-flex items-center gap-2"
            >
              Request Custom Creation
            </Link>
            <Link
              href="/contact"
              className="px-7 py-3 rounded-full bg-white hover:bg-brand-50 text-brand-900 border border-brand-200 font-bold text-xs inline-flex items-center gap-2"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
