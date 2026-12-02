import type { Metadata } from 'next';
import type { Product, BlogPost } from '@/types';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || 'https://arboveya.com';
  return raw.endsWith('/') ? raw.slice(0, -1) : raw;
}

/**
 * Target European countries served by Arboveya.
 */
export const EUROPEAN_TARGET_COUNTRIES = [
  'GB', // United Kingdom
  'DE', // Germany
  'FR', // France
  'NL', // Netherlands
  'ES', // Spain
  'IT', // Italy
  'BE', // Belgium
  'AT', // Austria
  'CH', // Switzerland
  'IE', // Ireland
  'SE', // Sweden
  'DK', // Denmark
  'PT', // Portugal
  'NO', // Norway
  'FI', // Finland
  'PL', // Poland
];

/**
 * Target international markets: Europe + USA, Canada, and Brazil.
 * Used in Schema.org areaServed / eligibleRegion for geo-targeted rich results.
 */
export const TARGET_COUNTRIES = [
  ...EUROPEAN_TARGET_COUNTRIES,
  'US', // United States
  'CA', // Canada
  'BR', // Brazil
];

export const DEFAULT_KEYWORDS = [
  'Arboveya',
  'herbal wellness products',
  'organic herbal tea',
  'natural botanical supplements',
  'Ayurvedic herbs Europe',
  'herbal supplements USA Canada',
  'produtos naturais ervas Brasil',
  'natural skincare botanicals',
  'holistic wellness store',
  'herbal remedies UK Europe',
  'Sri Lankan herbal products',
  'plant-based wellness',
];

export function buildHomeHreflangMap(): Record<string, string> {
  const baseUrl = getSiteUrl();
  return {
    en: baseUrl,
    'en-US': baseUrl,
    'en-CA': baseUrl,
    'en-GB': baseUrl,
    'en-IE': baseUrl,
    de: `${baseUrl}/de`,
    fr: `${baseUrl}/fr`,
    'fr-CA': `${baseUrl}/fr`,
    es: `${baseUrl}/es`,
    it: `${baseUrl}/it`,
    pt: `${baseUrl}/pt`,
    'pt-BR': `${baseUrl}/pt`,
    'x-default': baseUrl,
  };
}

export function buildAlternates(
  path = '/',
  includeLocalizedCluster = false
): Metadata['alternates'] {
  const baseUrl = getSiteUrl();
  const normalizedPath = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${baseUrl}${normalizedPath}`;

  if (includeLocalizedCluster) {
    return {
      canonical: canonicalUrl,
      languages: buildHomeHreflangMap(),
    };
  }

  return {
    canonical: canonicalUrl,
    languages: {
      en: canonicalUrl,
      'en-US': canonicalUrl,
      'en-CA': canonicalUrl,
      'en-GB': canonicalUrl,
      'en-IE': canonicalUrl,
      'x-default': canonicalUrl,
    },
  };
}

export function truncateDescription(text?: string | null, maxLength = 158): string {
  if (!text) {
    return "Premium herbal wellness products crafted from nature's finest ingredients. Shipping across Europe, USA, Canada, Brazil, and worldwide.";
  }
  const clean = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 3).trim()}...`;
}

export function buildOrganizationJsonLd(params?: {
  facebookLink?: string;
  whatsAppNumber?: string;
  email?: string;
}) {
  const baseUrl = getSiteUrl();
  const sameAs = params?.facebookLink ? [params.facebookLink] : [];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: 'Arboveya',
        url: baseUrl,
        logo: `${baseUrl}/icon.png`,
        description:
          "Premium herbal wellness and natural botanical products crafted from nature's finest ingredients, shipping across Europe, USA, Canada, Brazil, and worldwide.",
        sameAs,
        areaServed: TARGET_COUNTRIES.map((code) => ({
          '@type': 'Country',
          name: code,
        })),
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          email: params?.email || process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'arboveya@gmail.com',
          availableLanguage: ['English', 'German', 'French', 'Spanish', 'Italian', 'Portuguese'],
          areaServed: [...TARGET_COUNTRIES, 'Worldwide'],
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: 'Arboveya',
        publisher: { '@id': `${baseUrl}/#organization` },
        inLanguage: ['en', 'de', 'fr', 'es', 'it', 'pt'],
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${baseUrl}/shop?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildProductJsonLd(product: Product, resolvedImageUrl: string) {
  const baseUrl = getSiteUrl();
  const productUrl = `${baseUrl}/shop/${product.id}`;
  const inStock = (product.stockQuantity ?? 0) > 0;
  const ratingValue = product.averageRating ?? product.rating;
  const reviewCount = product.reviewCount ?? 0;

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: truncateDescription(product.description, 300),
    image: [resolvedImageUrl],
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: 'Arboveya',
    },
    category: product.categoryName || 'Herbal Wellness',
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'USD',
      price: Number(product.price || 0).toFixed(2),
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      eligibleRegion: TARGET_COUNTRIES.map((code) => ({
        '@type': 'Country',
        name: code,
      })),
    },
  };

  if (ratingValue && ratingValue > 0 && reviewCount > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(ratingValue).toFixed(1),
      reviewCount,
    };
  }

  return schema;
}

export function buildBlogPostJsonLd(blog: BlogPost, resolvedImageUrl: string) {
  const baseUrl = getSiteUrl();
  const postUrl = `${baseUrl}/blog/${blog.id}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: blog.title,
    description: truncateDescription(blog.content, 200),
    image: [resolvedImageUrl],
    datePublished: blog.createdAt,
    dateModified: blog.updatedAt || blog.createdAt,
    author: {
      '@type': 'Person',
      name: blog.authorName || 'Arboveya Editorial',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Arboveya',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/icon.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
    },
    inLanguage: 'en',
  };
}
