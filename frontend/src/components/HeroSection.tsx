'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Leaf } from 'lucide-react';
import { getLocaleFromPathname, localizePath } from '@/lib/i18n';

interface HeroSectionProps {
  heroText?: string;
  description?: string;
  badgeText?: string;
  titleLine1?: string;
  titleLine2?: string;
  shopLabel?: string;
  learnMoreLabel?: string;
}

export default function HeroSection({
  description = "Premium herbal wellness products crafted from nature's finest ingredients to support a healthier and balanced lifestyle.",
  badgeText = "100% Pure & Ethical Botanical Formulations",
  titleLine1 = "Nature's",
  titleLine2 = "Healing, Perfected",
  shopLabel = "SHOP NOW",
  learnMoreLabel = "LEARN MORE",
}: HeroSectionProps) {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  return (
    <section className="relative w-full overflow-hidden bg-[#eef3ec] bg-[url('/images/hero-banner-hd.jpg')] bg-cover bg-[center_right] sm:bg-right md:bg-center bg-no-repeat border-b border-[#254728]">
      
      {/* Mobile readability overlay */}
      <div className="md:hidden absolute inset-0 bg-white/60 backdrop-blur-[1px] z-0" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-md sm:max-w-lg py-14 sm:py-20 md:py-24 lg:py-28">
          
          {/* Pure Botanicals Tag */}
          <div className="inline-flex items-center gap-2 mb-4 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-xs border border-[#24492d]/20 text-[#17381f] text-xs font-medium shadow-2xs">
            <Leaf className="w-3.5 h-3.5 text-[#24492d]" />
            <span>{badgeText}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-normal text-[#17381f] leading-[1.12] tracking-tight mb-4">
            {titleLine1}<br />
            {titleLine2}
          </h1>

          <p className="text-[#3b4d40] text-sm sm:text-base leading-relaxed max-w-[360px] font-normal mb-7">
            {description}
          </p>

          <div className="flex items-center gap-3.5 flex-wrap sm:flex-nowrap">
            <Link
              href={localizePath('/shop', locale)}
              className="inline-flex items-center justify-center px-7 py-3 bg-[#24492d] hover:bg-[#1a3821] text-white text-xs font-semibold tracking-[0.14em] rounded-[3px] shadow-sm uppercase transition-all duration-200 active:scale-98"
            >
              {shopLabel}
            </Link>
            <Link
              href={localizePath('/about', locale)}
              className="inline-flex items-center justify-center px-7 py-3 bg-white/80 md:bg-transparent hover:bg-[#24492d]/5 border border-[#24492d] text-[#24492d] text-xs font-semibold tracking-[0.14em] rounded-[3px] uppercase transition-all duration-200"
            >
              {learnMoreLabel}
            </Link>
          </div>

        </div>
      </div>

    </section>
  );
}