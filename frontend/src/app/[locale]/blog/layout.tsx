import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isSupportedLocale, LOCALIZED_CONTENT, SUPPORTED_LOCALES } from '@/lib/i18n';
import { buildAlternates, getSiteUrl } from '@/lib/seo';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) return {};
  const content = LOCALIZED_CONTENT[locale];
  const baseUrl = getSiteUrl();

  return {
    title: content.blog.seoTitle,
    description: content.blog.seoDescription,
    alternates: buildAlternates(`/${locale}/blog`),
    openGraph: {
      title: `${content.blog.seoTitle} | Arboveya`,
      description: content.blog.seoDescription,
      locale: content.ogLocale,
      url: `${baseUrl}/${locale}/blog`,
      type: 'website',
    },
  };
}

export default async function LocalizedBlogLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }
  return <>{children}</>;
}
