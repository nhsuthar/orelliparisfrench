import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import AnnouncementBar from '@/components/AnnouncementBar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AffiliateTracker from '@/components/AffiliateTracker';
import AnalyticsScripts from '@/components/AnalyticsScripts';
import CartDrawer from '@/components/CartDrawer';
import { isCommerceEnabled } from '@/lib/commerce';
import {
  fetchStorefrontProducts,
  fetchStorefrontSettings,
} from '@/lib/storefront-api';
import { resolveSiteUrl, toAbsoluteUrl } from '@/lib/site-url';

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

export async function generateMetadata(): Promise<Metadata> {
  const { branding } = await fetchStorefrontSettings();
  const siteUrl = await resolveSiteUrl(branding?.siteUrl);
  const storeName = branding?.storeName || 'ORELLI PARIS';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${storeName} — Glow, the French Way.`,
      template: `%s | ${storeName}`,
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
        { url: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      shortcut: '/favicon.ico',
      apple: [{ url: '/assets/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    openGraph: {
      title: `${storeName} — Glow, the French Way.`,
      description:
        'Skincare formulated in France, shaped by Korean skin science. Discover the first skincare collection from Orelli Paris.',
      url: siteUrl,
      siteName: storeName,
      images: [
        {
          url: toAbsoluteUrl(siteUrl, branding?.defaultOgImageUrl || '/assets/og-share.png'),
          width: 1200,
          height: 630,
          alt: `${storeName} — Glow, the French Way.`,
        },
      ],
      locale: 'en_FR',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${storeName} — Glow, the French Way.`,
      description:
        'Skincare formulated in France, shaped by Korean skin science. Discover the first skincare collection from Orelli Paris.',
      images: [toAbsoluteUrl(siteUrl, branding?.defaultOgImageUrl || '/assets/og-share.png')],
    },
    ...(branding?.googleSiteVerification?.trim()
      ? { verification: { google: branding.googleSiteVerification.trim() } }
      : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [{ branding, navigation }, products] = await Promise.all([
    fetchStorefrontSettings(),
    fetchStorefrontProducts(),
  ]);

  const siteUrl = await resolveSiteUrl(branding?.siteUrl);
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
    url: siteUrl,
    logo: toAbsoluteUrl(siteUrl, logoUrl),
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
        <link rel="icon" href="/assets/icon-512.png" sizes="512x512" type="image/png" />
        <link rel="apple-touch-icon" href="/assets/apple-icon.png" sizes="180x180" />
        <script src="https://unpkg.com/@phosphor-icons/web" async />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }}
        />
      </head>
      <body>
        <AnnouncementBar initialBranding={branding} />
        <AffiliateTracker />
        <AnalyticsScripts
          gaMeasurementId={branding?.gaMeasurementId}
          gtmContainerId={branding?.gtmContainerId}
          metaPixelId={branding?.metaPixelId}
        />
        <Header
          initialBranding={branding}
          initialNavigation={navigation}
          initialProducts={products}
        />
        {isCommerceEnabled && <CartDrawer />}
        <main>{children}</main>
        <Footer initialBranding={branding} initialNavigation={navigation} />
      </body>
    </html>
  );
}
