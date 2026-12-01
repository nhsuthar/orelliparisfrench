import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import AnnouncementBar from '@/components/AnnouncementBar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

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
  openGraph: {
    title: 'ORELLI PARIS — Glow, the French Way.',
    description:
      'Skincare formulated in France, shaped by Korean skin science. Discover the first skincare collection from Orelli Paris.',
    url: 'https://orelliparis.com',
    siteName: 'Orelli Paris',
    images: [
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
  alternates: {
    canonical: 'https://orelliparis.com',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLdOrg = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Orelli Paris',
    url: 'https://orelliparis.com',
    logo: 'https://orelliparis.com/assets/orelli-paris-logo.png',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'contact@orelliparis.com',
      availableLanguage: ['English'],
    },
    sameAs: ['https://instagram.com/orelliparis'],
  };

  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <script src="https://unpkg.com/@phosphor-icons/web" async />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }}
        />
      </head>
      <body>
        <AnnouncementBar />
        <Header />
        <CartDrawer />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
