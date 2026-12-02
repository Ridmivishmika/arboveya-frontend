import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getProducts, getCategories, getWellnessNeeds } from '@/lib/api';
import ShopClient from '@/components/shop/ShopClient';
import { isSupportedLocale, LOCALIZED_CONTENT, SUPPORTED_LOCALES } from '@/lib/i18n';
import { buildAlternates, getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

type ShopSearchParams = Promise<{
  category?: string;
  categoryId?: string;
  wellnessNeed?: string;
  need?: string;
  q?: string;
  search?: string;
}>;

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
    title: content.shop.title,
    description: content.shop.subtitle,
    alternates: buildAlternates(`/${locale}/shop`, false),
    openGraph: {
      title: `${content.shop.title} | Arboveya`,
      description: content.shop.subtitle,
      locale: content.ogLocale,
      url: `${baseUrl}/${locale}/shop`,
      type: 'website',
    },
  };
}

export default async function LocalizedShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams?: ShopSearchParams;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const resolvedParams = searchParams ? await searchParams : {};
  const initialCategoryParam = resolvedParams.category || resolvedParams.categoryId || 'All Products';
  const initialWellnessNeedParam = resolvedParams.wellnessNeed || resolvedParams.need || 'All Wellness Needs';
  const initialSearchQuery = resolvedParams.q || resolvedParams.search || '';

  const [products, categories, wellnessNeeds] = await Promise.all([
    getProducts(),
    getCategories(),
    getWellnessNeeds(),
  ]);

  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ShopClient
        initialProducts={products}
        initialCategories={categories}
        initialWellnessNeeds={wellnessNeeds}
        initialCategoryParam={initialCategoryParam}
        initialWellnessNeedParam={initialWellnessNeedParam}
        initialSearchQuery={initialSearchQuery}
      />
    </Suspense>
  );
}
