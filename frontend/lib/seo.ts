import type { Metadata } from 'next';
import type { BrandingSettings } from '@/lib/types';
import { resolveSiteUrl, toAbsoluteUrl } from '@/lib/site-url';

interface BuildPageMetadataOptions {
  path: string;
  title: string;
  description?: string;
  imageUrl?: string;
  keywords?: string | string[];
  branding?: BrandingSettings | null;
  absoluteTitle?: boolean;
  noIndex?: boolean;
}

export function buildAlternates(siteUrl: string, path: string): NonNullable<Metadata['alternates']> {
  const canonicalUrl = toAbsoluteUrl(siteUrl, path);
  const frBase =
    process.env.NEXT_PUBLIC_FRANCE_SITE_URL?.trim() ||
    (siteUrl.includes('orelliparis.com') ? 'https://orelliparis.fr' : siteUrl);
  const globalBase =
    process.env.NEXT_PUBLIC_GLOBAL_SITE_URL?.trim() || 'https://orelliparis.com';

  return {
    canonical: canonicalUrl,
    languages: {
      'en-FR': toAbsoluteUrl(frBase, path),
      'en-IN': toAbsoluteUrl(globalBase, path),
      'x-default': toAbsoluteUrl(globalBase, path),
    },
  };
}

export async function buildPageMetadata({
  path,
  title,
  description,
  imageUrl,
  keywords,
  branding,
  absoluteTitle = false,
  noIndex = false,
}: BuildPageMetadataOptions): Promise<Metadata> {
  const siteUrl = await resolveSiteUrl(branding?.siteUrl);
  const storeName = branding?.storeName || 'ORELLI PARIS';
  const cleanTitle = title.trim() || `${storeName} — Glow, the French Way.`;
  const cleanDescription =
    description?.trim() ||
    'Skincare formulated in France, shaped by Korean skin science. Discover the skincare collection from Orelli Paris.';

  const canonicalUrl = toAbsoluteUrl(siteUrl, path);
  const ogImg = toAbsoluteUrl(
    siteUrl,
    imageUrl?.trim() || branding?.defaultOgImageUrl?.trim() || '/assets/og-share.png'
  );

  const hasBrandSuffix = cleanTitle.toUpperCase().includes(storeName.toUpperCase());
  const resolvedTitle: Metadata['title'] =
    absoluteTitle || hasBrandSuffix ? { absolute: cleanTitle } : cleanTitle;

  const keywordList = Array.isArray(keywords)
    ? keywords
    : typeof keywords === 'string' && keywords.trim()
      ? keywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
      : undefined;

  return {
    title: resolvedTitle,
    description: cleanDescription,
    ...(keywordList && keywordList.length > 0 ? { keywords: keywordList } : {}),
    openGraph: {
      title: cleanTitle,
      description: cleanDescription,
      url: canonicalUrl,
      siteName: storeName,
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: cleanTitle,
        },
      ],
      locale: 'en_FR',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: cleanTitle,
      description: cleanDescription,
      images: [ogImg],
    },
    alternates: buildAlternates(siteUrl, path),
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
