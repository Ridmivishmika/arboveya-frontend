import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getSiteSettings } from '@/lib/api';
import {
  buildAlternates,
  buildOrganizationJsonLd,
  DEFAULT_KEYWORDS,
  getSiteUrl,
} from '@/lib/seo';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { Analytics } from '@vercel/analytics/next';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Arboveya — Natural Herbal Wellness & Botanical Products",
    template: "%s | Arboveya",
  },
  description:
    "Discover premium herbal wellness products, organic teas, and natural botanical remedies crafted from nature's finest ingredients, with worldwide shipping.",
  keywords: DEFAULT_KEYWORDS,
  alternates: buildAlternates('/'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['en_GB', 'en_CA', 'en_IE'],
    url: getSiteUrl(),
    siteName: 'Arboveya',
    title: "Arboveya — Natural Herbal Wellness & Botanical Products",
    description:
      "Premium herbal wellness products crafted from nature's finest ingredients, with worldwide shipping.",
    images: [
      {
        url: '/icon.png',
        width: 512,
        height: 512,
        alt: 'Arboveya Natural Herbal Wellness',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Arboveya — Natural Herbal Wellness & Botanical Products",
    description:
      "Premium herbal wellness products crafted from nature's finest ingredients, with worldwide shipping.",
    images: ['/icon.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteSettings = await getSiteSettings();
  const orgJsonLd = buildOrganizationJsonLd({
    facebookLink: siteSettings.facebookLink,
  });

  return (
    <html lang="en" className="h-full">
      <head>
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-MJB3MD98"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-ET4YR5JDG6');`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-[#1a2e20] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <AuthProvider>
        <CartProvider>
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer
          facebookLink={siteSettings.facebookLink}
          whatsAppNumber={siteSettings.whatsAppNumber}
        />
        </CartProvider>
        </AuthProvider>
        <Script
          src="https://www.payhere.lk/lib/payhere-2.0.js"
          strategy="afterInteractive"
        />
        <Analytics />
      </body>
    </html>
  );
}
