import type { Metadata } from 'next';
import ContactClient from '@/components/contact/ContactClient';
import { getSiteSettings } from '@/lib/api';
import { buildAlternates, TARGET_COUNTRIES, getSiteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Contact Us — Customer Support & International Order Inquiries',
  description:
    'Reach out to the Arboveya team for product guidance, international shipping inquiries (Europe, USA, Canada, Brazil), or seller partnerships.',
  alternates: buildAlternates('/contact'),
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const baseUrl = getSiteUrl();

  const contactJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Arboveya',
    url: `${baseUrl}/contact`,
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
