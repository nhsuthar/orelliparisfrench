import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import AnnouncementBar from '@/components/AnnouncementBar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AffiliateTracker from '@/components/AffiliateTracker';
import CartDrawer from '@/components/CartDrawer';
import {
  fetchStorefrontProducts,
  fetchStorefrontSettings,
} from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#000731',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://orelliparis.com'),
  title: {
    default: 'ORELLI PARIS — Glow, the French Way.',
    template: '%s | ORELLI PARIS',
  },
  description:
    'Skincare formulated in France, shaped by Korean skin science. Discover the first skincare collection from Orelli Paris.',
  keywords: [
    'French skincare',
    'Orelli Paris',
    'Korean skin science',
    '24K Gold Elixir Serum',
    '377 Tone & Dark Spot Corrector',
    'PDRN Collagen Jelly Cream',
    'Retinol Collagen',
    'Vitamin C Radiance Cream',
  ],
  authors: [{ name: 'Orelli Paris' }],
  creator: 'Orelli Paris',
  publisher: 'Orelli Paris',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/assets/logo-crop.png', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/assets/logo-crop.png',
  },
  openGraph: {
    title: 'ORELLI PARIS — Glow, the French Way.',
    description:
      'Skincare formulated in France, shaped by Korean skin science. Discover the first skincare collection from Orelli Paris.',
    url: 'https://orelliparis.com',
    siteName: 'Orelli Paris',
    images: [
      {
        url: '/assets/orelli-paris-logo.png',
        width: 1200,
        height: 630,
        alt: 'ORELLI PARIS Logo',
      },
      {
        url: '/assets/hero-cosmetic-elixir.jpg',
        width: 1200,
        height: 630,
        alt: 'Orelli Paris Skincare',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ORELLI PARIS — Glow, the French Way.',
    description:
      'Skincare formulated in France, shaped by Korean skin science. Discover the first skincare collection from Orelli Paris.',
    images: ['/assets/orelli-paris-logo.png'],
  },
  alternates: {
    canonical: 'https://orelliparis.com',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [{ branding, navigation }, products] = await Promise.all([
    fetchStorefrontSettings(),
    fetchStorefrontProducts(),
  ]);

  const storeName = branding?.storeName || 'ORELLI PARIS';
  const supportEmail = branding?.supportEmail || 'contact@orelliparis.com';
  const logoUrl = branding?.logoUrl || '/assets/orelli-paris-logo.png';
  const sameAs = [
    branding?.socialInstagram,
    branding?.socialFacebook,
    branding?.socialLinkedin,
  ].filter(Boolean) as string[];

  const jsonLdOrg = {
    '@context': 'https://schema.org/',
    '@type': 'Organization',
    name: storeName,
    url: 'https://orelliparis.com',
    logo: logoUrl.startsWith('http')
      ? logoUrl
      : `https://orelliparis.com${logoUrl.startsWith('/') ? logoUrl : `/${logoUrl}`}`,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: supportEmail,
      availableLanguage: ['English'],
    },
    sameAs,
  };

  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/assets/logo-crop.png" type="image/png" />
        <link rel="apple-touch-icon" href="/assets/logo-crop.png" />
        <script src="https://unpkg.com/@phosphor-icons/web" async />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }}
        />
      </head>
      <body>
        <AnnouncementBar initialBranding={branding} />
        <AffiliateTracker />
        <Header
          initialBranding={branding}
          initialNavigation={navigation}
          initialProducts={products}
        />
        <CartDrawer />
        <main>{children}</main>
        <Footer initialBranding={branding} initialNavigation={navigation} />
      </body>
    </html>
  );
}
