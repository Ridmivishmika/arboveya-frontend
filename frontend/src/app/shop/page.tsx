import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getProducts, getCategories, getWellnessNeeds } from '@/lib/api';
import ShopClient from '@/components/shop/ShopClient';
import { buildAlternates } from '@/lib/seo';

export const revalidate = 60;

type ShopSearchParams = Promise<{
  category?: string;
  categoryId?: string;
  wellnessNeed?: string;
  need?: string;
  q?: string;
  search?: string;
}>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: ShopSearchParams;
}): Promise<Metadata> {
  const resolved = searchParams ? await searchParams : {};
  const category = resolved.category || resolved.categoryId;
  const need = resolved.wellnessNeed || resolved.need;
  const query = resolved.q || resolved.search;

  let title = 'Shop Natural Herbal Wellness & Botanicals';
  let description =
    'Explore Arboveya’s curated collection of natural herbal teas, organic supplements, botanical skincare, and holistic remedies with worldwide shipping.';
  let canonicalPath = '/shop';

  if (query) {
    title = `Search "${query}" — Herbal Wellness Shop`;
    description = `Browse natural herbal wellness products matching "${query}" at Arboveya with worldwide delivery.`;
  } else if (category && category !== 'All Products') {
    title = `${category} — Natural Herbal Products`;
    description = `Shop authentic ${category} crafted from pure botanical ingredients at Arboveya. Worldwide shipping available.`;
    canonicalPath = `/shop?category=${encodeURIComponent(category)}`;
  } else if (resolved.wellnessNeed && resolved.wellnessNeed !== 'All Wellness Needs') {
    title = `${resolved.wellnessNeed} — Herbal Wellness Solutions`;
    description = `Discover natural herbal products for ${resolved.wellnessNeed} at Arboveya. Pure plant-based remedies delivered worldwide.`;
    canonicalPath = `/shop?wellnessNeed=${encodeURIComponent(resolved.wellnessNeed)}`;
  } else if (need && need !== 'All Wellness Needs') {
    title = `${need} — Herbal Wellness Solutions`;
    description = `Discover natural herbal products for ${need} at Arboveya. Pure plant-based remedies delivered worldwide.`;
  }

  return {
    title,
    description,
    alternates: buildAlternates(canonicalPath),
    openGraph: {
      title: `${title} | Arboveya`,
      description,
      type: 'website',
    },
  };
}

export default async function ShopPage({
  searchParams
}: {
  searchParams?: ShopSearchParams;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const initialCategoryParam = resolvedParams.category || resolvedParams.categoryId || 'All Products';
  const initialWellnessNeedParam = resolvedParams.wellnessNeed || resolvedParams.need || 'All Wellness Needs';
  const initialSearchQuery = resolvedParams.q || resolvedParams.search || '';

  const [products, categories, wellnessNeeds] = await Promise.all([
    getProducts(),
    getCategories(),
    getWellnessNeeds()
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
