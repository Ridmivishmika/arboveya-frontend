import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductById, getRelatedProducts, resolveBackendImageUrl } from '@/lib/api';
import ProductDetailClient from '@/components/shop/ProductDetailClient';
import { isSupportedLocale } from '@/lib/i18n';
import {
  buildAlternates,
  buildProductJsonLd,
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
  const product = await getProductById(id);

  if (!product) {
    return { title: 'Product Not Found' };
  }

  const categoryLabel = product.categoryName ? ` | ${product.categoryName}` : '';
  const title = `${product.name}${categoryLabel}`;
  const description = truncateDescription(product.description || product.keyBenefits, 158);
  const imageUrl = resolveBackendImageUrl(product.imageUrl);
  const absoluteImage = imageUrl.startsWith('http')
    ? imageUrl
    : `${getSiteUrl()}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;

  return {
    title,
    description,
    alternates: buildAlternates(`/${locale}/shop/${id}`),
    openGraph: {
      title: `${product.name} | Arboveya`,
      description,
      type: 'website',
      url: `${getSiteUrl()}/${locale}/shop/${id}`,
      images: [{ url: absoluteImage, alt: product.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} | Arboveya`,
      description,
      images: [absoluteImage],
    },
  };
}

export default async function LocalizedProductPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const [product, related] = await Promise.all([
    getProductById(id),
    getRelatedProducts(id, 4),
  ]);

  if (!product) {
    notFound();
  }

  const imageUrl = resolveBackendImageUrl(product.imageUrl);
  const absoluteImage = imageUrl.startsWith('http')
    ? imageUrl
    : `${getSiteUrl()}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  const productJsonLd = buildProductJsonLd(product, absoluteImage);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient product={product} relatedProducts={related} />
    </>
  );
}
