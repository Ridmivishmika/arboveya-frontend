export const dynamic = 'force-dynamic';

import type { Metadata } from 'next';
import React from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Sprout, ShieldCheck, Heart } from 'lucide-react';
import { getSiteSettings } from '@/lib/api';
import { isSupportedLocale, LOCALIZED_CONTENT, SUPPORTED_LOCALES } from '@/lib/i18n';
import { buildAlternates, getSiteUrl } from '@/lib/seo';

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
    title: content.about.seoTitle,
    description: content.about.seoDescription,
    alternates: buildAlternates(`/${locale}/about`, false),
    openGraph: {
      title: `${content.about.seoTitle} | Arboveya`,
      description: content.about.seoDescription,
      locale: content.ogLocale,
      url: `${baseUrl}/${locale}/about`,
      type: 'website',
    },
  };
}

export default async function LocalizedAboutUsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const content = LOCALIZED_CONTENT[locale];
  const data = await getSiteSettings();
  const storyParagraphs = (
    data?.aboutUsContent ||
    'Arboveya was created with a simple mission — to bring the healing power of nature to everyday life. We carefully select the finest herbs and ingredients from trusted sources to create premium wellness products that promote a healthier and balanced lifestyle.\n\nWe believe in purity, transparency, and sustainability in everything we do.'
  )
    .split(/\n+/)
    .filter((p) => p.trim().length > 0);

  return (
    <div className="bg-white min-h-screen text-[#1c3f24] selection:bg-[#24492d] selection:text-white">
      {/* 1. Botanical Header & Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#1c3f24] via-[#24492d] to-[#1c3f24] text-white pt-16 pb-20 sm:pt-20 sm:pb-24">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold uppercase tracking-widest text-emerald-200 mb-6">
            <span>🌿</span>
            <span>{content.about.badge}</span>
            <span>🌿</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
            {content.about.title}
          </h1>

          <p className="text-emerald-100/90 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-light">
            {content.about.subtitle}
          </p>
        </div>
      </section>

      {/* 2. OUR STORY SECTION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-16 sm:pb-20 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-14 lg:gap-16 items-center">
          <div className="relative group">
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-md border border-stone-200/70 bg-stone-100">
              <Image
                src="/images/about-story-herbs.jpg"
                alt="Natural herbs, mortar and pestle, and botanical oil bottle"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
                priority
              />
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[0.16em] text-[#1c3f24] uppercase mb-6">
              {content.about.ourStory}
            </h2>

            <div className="space-y-4 text-stone-600 text-sm sm:text-base leading-relaxed">
              {storyParagraphs.map((para, idx) => (
                <p key={idx} className="text-stone-600 leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. FOUR VALUES / GUARANTEES STRIP */}
      <section className="border-y border-stone-200/80 bg-[#f9faf9] py-12 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {content.trustBadgeItems.map((item, idx) => (
            <div key={item.title} className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-[#24492d] mb-3">
                {idx === 0 && <span className="font-serif text-lg font-bold">🌿</span>}
                {idx === 1 && <Sprout className="w-5 h-5 text-[#24492d]" />}
                {idx === 2 && <ShieldCheck className="w-5 h-5 text-[#24492d]" />}
                {idx === 3 && <Heart className="w-5 h-5 text-[#24492d]" />}
              </div>
              <h3 className="text-xs sm:text-sm font-bold tracking-wider text-stone-900 uppercase">
                {item.title}
              </h3>
              <p className="text-xs text-stone-500 mt-1 font-medium">{item.subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. OUR MISSION & OUR VISION SECTION */}
      <section className="relative overflow-hidden max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-start relative z-10">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[0.16em] text-[#1c3f24] uppercase mb-4">
              {content.about.missionTitle}
            </h2>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-md">
              {content.about.missionText}
            </p>
          </div>

          <div className="relative pr-24 sm:pr-32">
            <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[0.16em] text-[#1c3f24] uppercase mb-4">
              {content.about.visionTitle}
            </h2>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-md">
              {content.about.visionText}
            </p>
          </div>
        </div>

        <div className="absolute right-0 bottom-0 pointer-events-none opacity-85 z-0 select-none hidden sm:block">
          <div className="relative w-48 sm:w-64 md:w-80 h-48 sm:h-64 md:h-80">
            <Image
              src="/images/botanical-sprig.jpg"
              alt="Botanical herbal sprig"
              fill
              className="object-contain object-bottom-right"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
