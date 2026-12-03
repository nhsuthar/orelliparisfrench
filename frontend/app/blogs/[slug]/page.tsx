import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogDetailClient from '@/components/BlogDetailClient';
import {
  fetchStorefrontBlog,
  fetchStorefrontProducts,
} from '@/lib/storefront-api';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

function normalizeAbsoluteUrl(url?: string): string {
  if (!url) return 'https://orelli-paris.com/assets/blog-retinol-vs-antiageing.png';
  if (url.startsWith('http')) return url;
  return `https://orelli-paris.com${url.startsWith('/') ? url : `/${url}`}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchStorefrontBlog(slug);

  if (!result) {
    return {
      title: 'Article Not Found | ORELLI PARIS',
    };
  }

  const { post: article } = result;

  return {
    title: `${article.title} — ORELLI PARIS Blogs`,
    description: article.excerpt,
    openGraph: {
      title: `${article.title} — ORELLI PARIS`,
      description: article.excerpt,
      images: [
        {
          url: normalizeAbsoluteUrl(article.coverImageUrl),
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    alternates: {
      canonical: `https://orelli-paris.com/blogs/${article.slug}`,
    },
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const [result, products] = await Promise.all([
    fetchStorefrontBlog(slug),
    fetchStorefrontProducts(),
  ]);

  if (!result) {
    notFound();
  }

  const { post: article, relatedPosts } = result;

  // Match recommended products dynamically from MySQL catalog based on article content/title
  const searchBlob = `${article.title} ${article.excerpt} ${article.category}`.toLowerCase();
  const matchedProducts = products
    .filter((p) => {
      const tokens = `${p.name} ${p.slug} ${p.concern}`.toLowerCase().split(/[\s-]+/);
      return tokens.some((tok) => tok.length > 3 && searchBlob.includes(tok));
    })
    .slice(0, 2);
  const recommendedProducts =
    matchedProducts.length > 0 ? matchedProducts : products.slice(0, 2);

  const blogJsonLd = {
    '@context': 'https://schema.org/',
    '@type': 'Article',
    headline: article.title,
    image: [normalizeAbsoluteUrl(article.coverImageUrl)],
    datePublished: article.date,
    author: {
      '@type': 'Organization',
      name: 'ORELLI Paris Formulation Lab',
    },
    publisher: {
      '@type': 'Organization',
      name: 'ORELLI PARIS',
      logo: {
        '@type': 'ImageObject',
        url: 'https://orelli-paris.com/assets/orelli-paris-logo.png',
      },
    },
    description: article.excerpt,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      <BlogDetailClient
        article={article}
        relatedArticles={relatedPosts}
        recommendedProducts={recommendedProducts}
      />
    </>
  );
}
