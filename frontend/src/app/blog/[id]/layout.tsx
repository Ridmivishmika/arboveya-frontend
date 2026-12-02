import type { Metadata } from 'next';
import { getBlogById, resolveBackendImageUrl } from '@/lib/api';
import {
  buildAlternates,
  buildBlogPostJsonLd,
  buildBreadcrumbJsonLd,
  getSiteUrl,
  truncateDescription,
} from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const blog = await getBlogById(id).catch(() => null);

  if (!blog) {
    return {
      title: 'Wellness Article',
      alternates: buildAlternates(`/blog/${id}`),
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
    alternates: buildAlternates(`/blog/${id}`),
    openGraph: {
      title: `${blog.title} | Arboveya Journal`,
      description,
      type: 'article',
      publishedTime: blog.createdAt,
      modifiedTime: blog.updatedAt || blog.createdAt,
      url: `${getSiteUrl()}/blog/${id}`,
      images: [
        {
          url: absoluteImage,
          alt: blog.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: blog.title,
      description,
      images: [absoluteImage],
    },
  };
}

export default async function BlogDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const blog = await getBlogById(id).catch(() => null);

  if (!blog) {
    return <>{children}</>;
  }

  const imageUrl = resolveBackendImageUrl(blog.imageUrl);
  const absoluteImage = imageUrl.startsWith('http')
    ? imageUrl
    : `${getSiteUrl()}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  const articleJsonLd = buildBlogPostJsonLd(blog, absoluteImage);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: blog.title, path: `/blog/${id}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {children}
    </>
  );
}
