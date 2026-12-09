import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { CartProvider } from '@/lib/CartContext';
import { AuthProvider } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  metadataBase: new URL('https://loopandlove.in'),
  title: 'Loop & Love | Artisanal Handmade Crochet Boutique',
  description:
    'Handmade with Love, Just for You. Discover everlasting crochet flower bouquets, granny square bags, adorable plush amigurumi, and custom bespoke gifts.',
  openGraph: {
    url: 'https://loopandlove.in',
    siteName: 'Loop & Love',
    type: 'website',
  },
  icons: {
    icon: '/images/loop-and-love-logo.jpg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:wght@200..800&display=swap"
          rel="stylesheet"
        />
        {/* Razorpay official checkout SDK */}
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      </head>
      <body className="min-h-screen flex flex-col bg-canvas-bg text-brand-900 font-sans antialiased selection:bg-brand-200">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-grow">{children}</main>
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
