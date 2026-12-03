import type { Metadata } from 'next';
import type { Product, BlogPost } from '@/types';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || 'https://arboveya.com';
  return raw.endsWith('/') ? raw.slice(0, -1) : raw;
}

/**
 * Target international markets served by Arboveya (Europe + USA, Canada, Brazil).
 */
export const TARGET_COUNTRIES = [
  'GB', 'DE', 'FR', 'NL', 'ES', 'IT', 'BE', 'AT',
  'CH', 'IE', 'SE', 'DK', 'PT', 'NO', 'FI', 'PL',
  'US', 'CA', 'BR',
];

export const DEFAULT_KEYWORDS = [
  'Arboveya',
  'dried herbal leaves',
  'whole dried herbs',
  'herbal leaf powders',
  'organic herbal seeds',
  'natural herbal foods',
  'dried medicinal herbs',
  'loose leaf herbal tea',
  'caffeine free herbal infusions',
  'buy dried herbs online',
  'Ceylon herbal products',
  'Ayurvedic herbs',
  'Dried Phyllanthus amarus',
  'Stone Breaker Chanca Piedra tea',
  'kidney cleanse herbal tea',
  'Asthma plant tawa tawa dried leaves',
  'Iramusu herbal tea bags',
  'Indian Sarsaparilla tea',
  'Kanda Macaranga peltata leaves',
  'Dried Turkey Berry seeds',
  'Dried Papaya leaves tea',
  'Dried Jackfruit leaves tea',
  'Dried Betel leaves',
  'Soursop leaves powder',
  'Graviola Guanabana dried leaves tea',
  'Dried Ceylon Areca nut',
  'Dried Jamaican Guaco leaves',
  'Paragis grass dried leaves tea',
  'Dried Moringa leaves tea',
  'Dried Vitex negundo Nika leaves',
  'Insulin plant Costus igneus dried leaves',
  'blood sugar support herbal tea',
  'Acalypha indica Kuppaimeni dried leaves',
  'Balloon vine Wel Penela Mudakathan leaves',
  'Dried Ceylon whole cloves',
  'Dried Gliricidia sepium leaves',
  'Dried Guava leaves herbal tea',
  'Dried Mango leaves tea',
  'Katupila dried leaves tea bags',
  'Indian Almond Catappa leaves aquarium',
  'Ketapang leaves betta shrimp tank',
  'herbal detox tea',
  'digestive herbal tea',
  'immune support herbs',
];

const PRODUCT_SYNONYM_MAP: { match: string[]; keywords: string[] }[] = [
  {
    match: ['phyllanthus', 'stone breaker'],
    keywords: [
      'Phyllanthus amarus',
      'Phyllanthus niruri',
      'Chanca Piedra',
      'Chanca Piedra tea',
      'Stone Breaker herb',
      'Gale of the Wind',
      'kidney cleanse herbal tea',
      'urinary wellness herb',
    ],
  },
  {
    match: ['asthma'],
    keywords: [
      'Euphorbia hirta',
      'Asthma plant',
      'Tawa tawa dried leaves',
      'Asthma weed tea',
      'respiratory herbal tea',
    ],
  },
  {
    match: ['iramusu'],
    keywords: [
      'Hemidesmus indicus',
      'Indian Sarsaparilla',
      'Iramusu herbal tea',
      'Iramusu tea bags',
      'Ceylon herbal cooling tea',
    ],
  },
  {
    match: ['peltata', 'kanda'],
    keywords: ['Macaranga peltata', 'Kanda leaves', 'Peltata dried leaves', 'Ceylon Kanda kola'],
  },
  {
    match: ['turkey berry'],
    keywords: ['Solanum torvum', 'Turkey Berry seeds', 'Thibbatu seeds', 'dried turkey berry'],
  },
  {
    match: ['papaya'],
    keywords: ['Carica papaya leaves', 'Dried Papaya leaf tea', 'organic papaya leaf tea', 'papaya leaf herbal infusion'],
  },
  {
    match: ['jack fruit', 'jackfruit'],
    keywords: ['Artocarpus heterophyllus', 'Dried Jackfruit leaves', 'Kos kola', 'jackfruit leaf tea'],
  },
  {
    match: ['betel'],
    keywords: ['Piper betle', 'Dried Betel leaves', 'Bulath leaves', 'betel leaf dried'],
  },
  {
    match: ['soursop'],
    keywords: [
      'Annona muricata',
      'Graviola leaves',
      'Graviola leaf tea',
      'Guanabana dried leaves',
      'Soursop leaf powder',
      'Katu Anoda leaves',
      'organic soursop tea',
    ],
  },
  {
    match: ['areca'],
    keywords: ['Areca catechu', 'Ceylon Areca nut', 'Puwak', 'dried betel nut'],
  },
  {
    match: ['guaco'],
    keywords: ['Mikania guaco', 'Jamaican Guaco leaves', 'Guaco herbal tea'],
  },
  {
    match: ['paragis'],
    keywords: ['Eleusine indica', 'Paragis grass', 'Paragis tea', 'Goosegrass dried leaves', 'organic paragis'],
  },
  {
    match: ['moringa'],
    keywords: ['Moringa oleifera', 'Drumstick leaves', 'Murunga leaves', 'moringa leaf tea', 'organic moringa leaves'],
  },
  {
    match: ['vitex', 'negundo'],
    keywords: ['Vitex negundo', 'Nika leaves', 'Nirgundi leaves', 'Five-leaved Chaste Tree'],
  },
  {
    match: ['insulin'],
    keywords: [
      'Costus igneus',
      'Chamaecostus cuspidatus',
      'Insulin plant dried leaves',
      'Fiery Costus',
      'insulin plant tea for blood sugar',
    ],
  },
  {
    match: ['acalypha'],
    keywords: ['Acalypha indica', 'Kuppaimeni', 'Kuppameniya', 'Indian Nettle leaves'],
  },
  {
    match: ['balloon vine'],
    keywords: [
      'Cardiospermum halicacabum',
      'Wel Penela',
      'Mudakathan keerai',
      'Balloon vine dried leaves',
      'joint mobility herbal tea',
    ],
  },
  {
    match: ['clove'],
    keywords: ['Syzygium aromaticum', 'Ceylon cloves', 'Whole dried cloves', 'organic Ceylon spice'],
  },
  {
    match: ['gliricidia'],
    keywords: ['Gliricidia sepium', 'Quickstick dried leaves', 'Wetahiriya leaves'],
  },
  {
    match: ['guava'],
    keywords: ['Psidium guajava', 'Dried Guava leaf tea', 'guava leaves for hair and tea', 'organic guava leaves'],
  },
  {
    match: ['mango'],
    keywords: ['Mangifera indica', 'Dried Mango leaf tea', 'young mango leaves dried'],
  },
  {
    match: ['katupila'],
    keywords: ['Flueggea leucopyrus', 'Katupila herbal tea', 'Katupila dry leaves', 'Katupila tea bags'],
  },
  {
    match: ['almond'],
    keywords: [
      'Terminalia catappa',
      'Indian Almond leaves',
      'Catappa leaves for betta fish',
      'Ketapang leaves',
      'aquarium water conditioner leaves',
      'shrimp tank botanicals',
    ],
  },
  {
    match: ['vervain', 'porterweed'],
    keywords: ['Stachytarpheta jamaicensis', 'Blue Vervain', 'Jamaican Porterweed', 'blue vervain herbal tea'],
  },
];

export function getProductSpecificKeywords(productName?: string | null): string[] {
  if (!productName) return [];
  const lower = productName.toLowerCase();
  const extra: string[] = [];
  for (const entry of PRODUCT_SYNONYM_MAP) {
    if (entry.match.some((m) => lower.includes(m))) {
      extra.push(...entry.keywords);
    }
  }
  return extra;
}

export function buildAlternates(path = '/'): Metadata['alternates'] {
  const baseUrl = getSiteUrl();
  const normalizedPath = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${baseUrl}${normalizedPath}`;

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
    return "Premium herbal wellness products crafted from nature's finest ingredients, with worldwide shipping.";
  }
  const clean = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 3).trim()}...`;
}

export function buildOrganizationJsonLd(params?: {
  facebookLink?: string;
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
        logo: `${baseUrl}/icon-192.png`,
        description:
          "Premium herbal wellness and natural botanical products crafted from nature's finest ingredients, shipping worldwide.",
        sameAs,
        areaServed: TARGET_COUNTRIES.map((code) => ({
          '@type': 'Country',
          name: code,
        })),
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          email: params?.email || process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'arboveya@gmail.com',
          availableLanguage: ['English'],
          areaServed: [...TARGET_COUNTRIES, 'Worldwide'],
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: 'Arboveya',
        publisher: { '@id': `${baseUrl}/#organization` },
        inLanguage: 'en',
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

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  const baseUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path === '/' ? baseUrl : `${baseUrl}${item.path}`,
    })),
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

  if (product.countryOfOrigin) {
    schema.countryOfOrigin = {
      '@type': 'Country',
      name: product.countryOfOrigin,
    };
  }

  if (product.weight) {
    schema.weight = {
      '@type': 'QuantitativeValue',
      name: product.weight,
    };
  }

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
        url: `${baseUrl}/icon-192.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
    },
    inLanguage: 'en',
  };
}
