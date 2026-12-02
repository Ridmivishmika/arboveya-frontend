export const dynamic = 'force-dynamic';
import type { Metadata } from 'next';
import React from 'react';
import HeroSection from '@/components/HeroSection';
import ValueBanner from '@/components/ValueBanner';
import WellnessNeeds from '@/components/WellnessNeeds';
import BestSellers from '@/components/BestSellers';
import ProductTypeSection from '@/components/ProductTypeSection';
import TrustBadges from '@/components/TrustBadges';
import { getSiteSettings, getProducts, getCategories, getWellnessNeeds } from '@/lib/api';
import { buildAlternates } from '@/lib/seo';

export const metadata: Metadata = {
  title: "Arboveya — Natural Herbal Wellness & Botanical Products | Europe, USA, Canada & Brazil",
  description:
    "Shop authentic herbal wellness products, organic herbal teas, and natural botanical supplements at Arboveya. Crafted from nature's finest ingredients with international delivery to Europe, UK, USA, Canada & Brazil.",
  alternates: buildAlternates('/', true),
};

export default async function HomePage() {
  const [siteSettings, products, categories, wellnessNeeds] = await Promise.all([
    getSiteSettings(),
    getProducts(),
    getCategories(),
    getWellnessNeeds()
  ]);

  return (
    <div className="w-full">
      {/* 1. Hero Section */}
      <HeroSection
        heroText={siteSettings.homePageHeroText}
        description={siteSettings.aboutUsContent}
      />

      {/* 2. Value Proposition Green Banner */}
      <ValueBanner />

      {/* 3. Find Products by Wellness Need (Only shown if wellness need exists in DB and has assigned products) */}
      <WellnessNeeds wellnessNeeds={wellnessNeeds} products={products} />

      {/* 4. Best Sellers */}
      <BestSellers products={products} />

      {/* 5. Shop by Product Type (Dynamically linked to backend categories) */}
      <ProductTypeSection categories={categories} />

      {/* 6. Trust & Quality Banner */}
      <TrustBadges />
    </div>
  );
}