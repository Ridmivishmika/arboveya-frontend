'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Category } from '@/types';
import { Tag, Sparkles } from 'lucide-react';
import { resolveBackendImageUrl } from '@/lib/api';
import { getLocaleFromPathname, localizePath } from '@/lib/i18n';

interface ProductTypeSectionProps {
  categories?: Category[];
  sectionTitle?: string;
  shopAllLabel?: string;
}

export default function ProductTypeSection({
  categories = [],
  sectionTitle = "SHOP BY PRODUCT TYPE",
  shopAllLabel = "SHOP ALL",
}: ProductTypeSectionProps) {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const handleImgError = (catId: string) => {
    setImgErrors(prev => ({ ...prev, [catId]: true }));
  };

  return (
    <section className="py-12 sm:py-14 bg-[#fbfdfa] border-t border-[#e6ede6] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Centered Section Header with Leaf Icons */}
        <div className="flex items-center justify-center gap-2.5 sm:gap-3 mb-8 sm:mb-10 text-center">
          <span className="text-[#3b6040] text-base sm:text-lg">🌿</span>
          <h2 className="font-serif text-base sm:text-xl md:text-2xl font-semibold tracking-[0.18em] text-[#1c3f24] uppercase">
            {sectionTitle}
          </h2>
          <span className="text-[#3b6040] text-base sm:text-lg">🌿</span>
        </div>

        {/* Dynamic Categories in Balanced Responsive Centered Flex (Centered from middle like Wellness Needs) */}
        <div className="flex flex-wrap justify-center gap-4 sm:gap-7 max-w-5xl mx-auto">
          {categories.length > 0 ? (
            categories.map((category) => {
              const hasError = imgErrors[category.id];
              const hasUploaded = Boolean(category.imageUrl && !hasError && (category.imageUrl.startsWith('/') || category.imageUrl.startsWith('http')));

              return (
                <Link
                  key={category.id}
                  href={localizePath(`/shop?category=${encodeURIComponent(category.name)}`, locale)}
                  className="group flex flex-col items-center gap-2 text-center cursor-pointer w-[95px] sm:w-[120px]"
                >
                  {/* Circular Image Badge */}
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#edf4ee] border-2 border-[#ccdccd] group-hover:border-[#24492d] group-hover:scale-105 transition-all duration-300 shadow-2xs overflow-hidden flex items-center justify-center flex-shrink-0">
                    {hasUploaded ? (
                      <Image
                        src={resolveBackendImageUrl(category.imageUrl)}
                        alt={category.name}
                        fill
                        unoptimized
                        onError={() => handleImgError(category.id)}
                        className="object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-1 text-center" title={category.name}>
                        <Tag className="w-5 h-5 sm:w-6 sm:h-6 text-[#24492d] stroke-[1.7]" />
                      </div>
                    )}
                  </div>

                  {/* Category Name - wrapped neatly without crossing boundary */}
                  <span 
                    className="text-[11px] sm:text-xs font-semibold text-[#2d4b32] group-hover:text-[#193a20] capitalize transition-colors w-full line-clamp-2 break-words leading-tight" 
                    title={category.name}
                  >
                    {category.name}
                  </span>
                </Link>
              );
            })
          ) : (
            <div className="flex items-center gap-3 py-3 px-5 rounded-xl bg-[#f2f6f2] border border-[#d5e2d6] text-xs text-[#405644]">
              <Sparkles className="w-4 h-4 text-[#c7a45e]" />
              <span>Curating our pure botanical selections. Check back shortly.</span>
            </div>
          )}
        </div>



        {/* Centered SHOP ALL Button in the Middle */}
        <div className="mt-10 text-center">
          <Link
            href={localizePath('/shop?category=All+Products', locale)}
            className="inline-flex items-center justify-center px-8 py-2.5 bg-[#254b2d] hover:bg-[#1b3a22] text-white text-[11px] font-bold tracking-[0.18em] rounded-xs transition-all duration-200 shadow-sm hover:shadow-md uppercase cursor-pointer"
          >
            {shopAllLabel}
          </Link>
        </div>

      </div>
    </section>
  );
}
