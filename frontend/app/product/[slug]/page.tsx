import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/ProductDetailClient';
import {
  fetchStorefrontFaqs,
  fetchStorefrontProduct,
  fetchStorefrontSettings,
} from '@/lib/storefront-api';
import { resolveSiteUrl, toAbsoluteUrl } from '@/lib/site-url';
import { buildAlternates } from '@/lib/seo';
import { isCommerceEnabled } from '@/lib/commerce';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [data, { branding }] = await Promise.all([
    fetchStorefrontProduct(slug),
    fetchStorefrontSettings(),
  ]);

  if (!data?.product) {
    return {
      title: 'Product Not Found | ORELLI PARIS',
    };
  }

  const siteUrl = await resolveSiteUrl(branding?.siteUrl);
  const product = data.product;
  const imgUrl = toAbsoluteUrl(siteUrl, product.imageUrl);

  return {
    title: product.metaTitle || `${product.name} | ${product.formulaNumber} | ORELLI PARIS`,
    description: product.metaDescription || product.description,
    openGraph: {
      title: `${product.name} | ORELLI PARIS`,
      description: product.description,
      url: toAbsoluteUrl(siteUrl, `/product/${product.slug}`),
      locale: 'en_FR',
      type: 'website',
      images: [
        {
          url: imgUrl,
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
    },
    alternates: buildAlternates(siteUrl, `/product/${product.slug}`),
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const [data, faqs, { branding, pdpCopy }] = await Promise.all([
    fetchStorefrontProduct(slug),
    fetchStorefrontFaqs(),
    fetchStorefrontSettings(),
  ]);

  if (!data?.product) {
    notFound();
  }

  const siteUrl = await resolveSiteUrl(branding?.siteUrl);
  const product = data.product;
  const imgUrl = toAbsoluteUrl(siteUrl, product.imageUrl);

  const productJsonLd = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    image: [imgUrl],
    description: product.description,
    sku: product.sku,
    brand: {
      '@type': 'Brand',
      name: 'ORELLI PARIS',
    },
    ...(isCommerceEnabled
      ? {
          offers: {
            '@type': 'Offer',
            url: toAbsoluteUrl(siteUrl, `/product/${product.slug}`),
            priceCurrency: 'EUR',
            price: product.basePrice,
            availability:
              product.stockQuantity > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient
        product={product}
        ritual={data.ritual}
        faqs={faqs}
        initialReviews={data.reviews}
        pdpCopy={pdpCopy}
      />
    </>
  );
}
