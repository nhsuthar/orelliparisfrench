import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PDP_PRODUCTS } from '@/lib/pdp-data';
import ProductDetailClient from '@/components/ProductDetailClient';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(PDP_PRODUCTS).map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = PDP_PRODUCTS[slug];

  if (!product) {
    return {
      title: 'Product Not Found | ORELLI PARIS',
    };
  }

  return {
    title: `${product.name} | ${product.formula} | ORELLI PARIS`,
    description: product.description,
    openGraph: {
      title: `${product.name} | ORELLI PARIS`,
      description: product.description,
      images: [
        {
          url: `https://orelli-paris.com/${product.img}`,
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
    },
    alternates: {
      canonical: `https://orelli-paris.com/products/${product.id}`,
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = PDP_PRODUCTS[slug];

  if (!product) {
    notFound();
  }

  const productJsonLd = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    image: [`https://orelli-paris.com/${product.img}`],
    description: product.description,
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: 'ORELLI PARIS',
    },
    offers: {
      '@type': 'Offer',
      url: `https://orelli-paris.com/products/${product.id}`,
      priceCurrency: 'INR',
      price: product.salePrice,
      priceValidUntil: '2027-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: 'ORELLI PARIS',
      },
    },
    ...(product.reviews > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating.toString(),
            reviewCount: product.reviews.toString(),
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
      <ProductDetailClient slug={slug} />
    </>
  );
}
