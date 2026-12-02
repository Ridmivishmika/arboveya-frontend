import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getBlogById, resolveBackendImageUrl } from '@/lib/api';
import { isSupportedLocale } from '@/lib/i18n';
import {
  buildAlternates,
  buildBlogPostJsonLd,
  getSiteUrl,
  truncateDescription,
} from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isSupportedLocale(locale)) return {};
  const blog = await getBlogById(id).catch(() => null);

  if (!blog) {
    return {
      title: 'Wellness Article',
      alternates: buildAlternates(`/${locale}/blog/${id}`),
    };
  }

  const description = truncateDescription(blog.content, 158);
  const imageUrl = resolveBackendImageUrl(blog.imageUrl);
  const absoluteImage = imageUrl.startsWith('http')
    ? imageUrl
    : `${getSiteUrl()}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;

  return {
    title: blog.title,
    description,
    alternates: buildAlternates(`/${locale}/blog/${id}`),
    openGraph: {
      title: `${blog.title} | Arboveya Journal`,
      description,
      type: 'article',
      publishedTime: blog.createdAt,
      modifiedTime: blog.updatedAt || blog.createdAt,
      url: `${getSiteUrl()}/${locale}/blog/${id}`,
      images: [{ url: absoluteImage, alt: blog.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: blog.title,
      description,
      images: [absoluteImage],
    },
  };
}

export default async function LocalizedBlogDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const blog = await getBlogById(id).catch(() => null);
  if (!blog) {
    return <>{children}</>;
  }

  const imageUrl = resolveBackendImageUrl(blog.imageUrl);
  const absoluteImage = imageUrl.startsWith('http')
    ? imageUrl
    : `${getSiteUrl()}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  const articleJsonLd = buildBlogPostJsonLd(blog, absoluteImage);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {children}
    </>
  );
}
