import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogDetailClient from '@/components/BlogDetailClient';
import {
  fetchStorefrontBlog,
  fetchStorefrontProducts,
  fetchStorefrontSettings,
} from '@/lib/storefront-api';
import { resolveSiteUrl, toAbsoluteUrl } from '@/lib/site-url';
import { buildAlternates } from '@/lib/seo';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [result, { branding }] = await Promise.all([
    fetchStorefrontBlog(slug),
    fetchStorefrontSettings(),
  ]);

  if (!result) {
    return {
      title: 'Article Not Found | ORELLI PARIS',
    };
  }

  const siteUrl = await resolveSiteUrl(branding?.siteUrl);
  const { post: article } = result;

  return {
    title: `${article.title} — ORELLI PARIS Blogs`,
    description: article.excerpt,
    openGraph: {
      title: `${article.title} — ORELLI PARIS`,
      description: article.excerpt,
      url: toAbsoluteUrl(siteUrl, `/blog/${article.slug}`),
      locale: 'en_FR',
      type: 'article',
      images: [
        {
          url: toAbsoluteUrl(siteUrl, article.coverImageUrl || '/assets/blog-retinol-vs-antiageing.png'),
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    alternates: buildAlternates(siteUrl, `/blog/${article.slug}`),
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const [result, products, { branding }] = await Promise.all([
    fetchStorefrontBlog(slug),
    fetchStorefrontProducts(),
    fetchStorefrontSettings(),
  ]);

  if (!result) {
    notFound();
  }

  const siteUrl = await resolveSiteUrl(branding?.siteUrl);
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
    image: [toAbsoluteUrl(siteUrl, article.coverImageUrl || '/assets/blog-retinol-vs-antiageing.png')],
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
        url: toAbsoluteUrl(siteUrl, branding?.logoUrl || '/assets/orelli-paris-logo.png'),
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
        branding={branding}
      />
    </>
  );
}
