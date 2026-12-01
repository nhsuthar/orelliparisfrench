import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ORELLI_BLOGS } from '@/lib/blogs-data';
import BlogDetailClient from '@/components/BlogDetailClient';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return ORELLI_BLOGS.map((blog) => ({
    slug: blog.id,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = ORELLI_BLOGS.find((b) => b.id === slug);

  if (!article) {
    return {
      title: 'Article Not Found | ORELLI PARIS',
    };
  }

  return {
    title: `${article.title} — ORELLI PARIS Blogs`,
    description: article.excerpt,
    openGraph: {
      title: `${article.title} — ORELLI PARIS`,
      description: article.excerpt,
      images: [
        {
          url: `https://orelli-paris.com/${article.img}`,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    alternates: {
      canonical: `https://orelli-paris.com/blogs/${article.id}`,
    },
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = ORELLI_BLOGS.find((b) => b.id === slug);

  if (!article) {
    notFound();
  }

  const blogJsonLd = {
    '@context': 'https://schema.org/',
    '@type': 'Article',
    headline: article.title,
    image: [`https://orelli-paris.com/${article.img}`],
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
      <BlogDetailClient article={article} />
    </>
  );
}
