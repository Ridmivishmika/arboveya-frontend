import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ContactClient from '@/components/contact/ContactClient';
import { getSiteSettings } from '@/lib/api';
import { isSupportedLocale, LOCALIZED_CONTENT, SUPPORTED_LOCALES } from '@/lib/i18n';
import { buildAlternates, TARGET_COUNTRIES, getSiteUrl } from '@/lib/seo';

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
    title: content.contact.seoTitle,
    description: content.contact.seoDescription,
    alternates: buildAlternates(`/${locale}/contact`),
    openGraph: {
      title: `${content.contact.seoTitle} | Arboveya`,
      description: content.contact.seoDescription,
      locale: content.ogLocale,
      url: `${baseUrl}/${locale}/contact`,
      type: 'website',
    },
  };
}

export default async function LocalizedContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const settings = await getSiteSettings();
  const baseUrl = getSiteUrl();

  const contactJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Arboveya',
    url: `${baseUrl}/${locale}/contact`,
    mainEntity: {
      '@type': 'Organization',
      name: 'Arboveya',
      url: baseUrl,
      email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'arboveya@gmail.com',
      telephone: process.env.NEXT_PUBLIC_CONTACT_PHONE || '0767810420',
      areaServed: TARGET_COUNTRIES.map((code) => ({
        '@type': 'Country',
        name: code,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
      />
      <ContactClient initialSettings={settings} />
    </>
  );
}
