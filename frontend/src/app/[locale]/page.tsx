import type { Metadata } from 'next';
import React from 'react';
import { notFound } from 'next/navigation';
import HeroSection from '@/components/HeroSection';
import ValueBanner from '@/components/ValueBanner';
import WellnessNeeds from '@/components/WellnessNeeds';
import BestSellers from '@/components/BestSellers';
import ProductTypeSection from '@/components/ProductTypeSection';
import TrustBadges from '@/components/TrustBadges';
import {
  getCategories,
  getProducts,
  getSiteSettings,
  getWellnessNeeds,
} from '@/lib/api';
import {
  isSupportedLocale,
  LOCALIZED_CONTENT,
  SUPPORTED_LOCALES,
} from '@/lib/i18n';
import { buildAlternates, getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    return {};
  }

  const content = LOCALIZED_CONTENT[locale];
  const baseUrl = getSiteUrl();

  return {
    title: content.seoTitle,
    description: content.seoDescription,
    keywords: content.keywords,
    alternates: buildAlternates(`/${locale}`, true),
    openGraph: {
      type: 'website',
      locale: content.ogLocale,
      url: `${baseUrl}/${locale}`,
      siteName: 'Arboveya',
      title: content.seoTitle,
      description: content.seoDescription,
      images: [
        {
          url: '/icon.png',
          width: 512,
          height: 512,
          alt: content.seoTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: content.seoTitle,
      description: content.seoDescription,
      images: ['/icon.png'],
    },
  };
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const content = LOCALIZED_CONTENT[locale];
  const baseUrl = getSiteUrl();

  const [siteSettings, products, categories, wellnessNeeds] = await Promise.all([
    getSiteSettings(),
    getProducts(),
    getCategories(),
    getWellnessNeeds(),
  ]);

  const localizedJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: content.seoTitle,
    description: content.seoDescription,
    url: `${baseUrl}/${locale}`,
    inLanguage: content.htmlLang,
    isPartOf: {
      '@id': `${baseUrl}/#website`,
    },
  };

  return (
    <div className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localizedJsonLd) }}
      />

      {/* 1. Hero Section (Identical UI, Localized Text) */}
      <HeroSection
        heroText={siteSettings.homePageHeroText}
        badgeText={content.heroBadge}
        titleLine1={content.heroTitleLine1}
        titleLine2={content.heroTitleLine2}
        description={content.heroDescription}
        shopLabel={content.ctaShop}
        learnMoreLabel={content.ctaLearnMore}
      />

      {/* 2. Value Proposition Green Banner (Identical UI, Localized Text) */}
      <ValueBanner items={content.valueBannerItems} />

      {/* 3. Find Products by Wellness Need */}
      <WellnessNeeds
        wellnessNeeds={wellnessNeeds}
        products={products}
        sectionTitle={content.wellnessSectionTitle}
      />

      {/* 4. Best Sellers */}
      <BestSellers
        products={products}
        sectionTitle={content.bestSellersTitle}
        badgeLabel={content.bestSellerBadge}
      />

      {/* 5. Shop by Product Type */}
      <ProductTypeSection
        categories={categories}
        sectionTitle={content.productTypeSectionTitle}
        shopAllLabel={content.shopAllLabel}
      />

      {/* 6. Trust & Quality Banner */}
      <TrustBadges items={content.trustBadgeItems} />
    </div>
  );
}
