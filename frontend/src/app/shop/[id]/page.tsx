import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductById, getRelatedProducts, resolveBackendImageUrl } from '@/lib/api';
import ProductDetailClient from '@/components/shop/ProductDetailClient';
import {
  buildAlternates,
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
  getSiteUrl,
  truncateDescription,
} from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  const categoryLabel = product.categoryName ? ` | ${product.categoryName}` : '';
  const title = `${product.name}${categoryLabel}`;
  const description = truncateDescription(
    product.description || product.keyBenefits,
    158
  );
  const imageUrl = resolveBackendImageUrl(product.imageUrl);
  const absoluteImage = imageUrl.startsWith('http')
    ? imageUrl
    : `${getSiteUrl()}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;

  return {
    title,
    description,
    alternates: buildAlternates(`/shop/${id}`),
    openGraph: {
      title: `${product.name} | Arboveya`,
      description,
      type: 'website',
      url: `${getSiteUrl()}/shop/${id}`,
      images: [
        {
          url: absoluteImage,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} | Arboveya`,
      description,
      images: [absoluteImage],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: product.name, path: `/shop/${id}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetailClient product={product} relatedProducts={related} />
    </>
  );
}
