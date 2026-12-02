'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { AppLocale, getLocaleFromPathname, localizePath } from '@/lib/i18n';

const LANGUAGE_OPTIONS: {
  code: AppLocale;
  label: string;
  region: string;
}[] = [
  { code: 'en', label: 'English', region: 'US · CA · UK · EU' },
  { code: 'de', label: 'Deutsch', region: 'DE · AT · CH' },
  { code: 'fr', label: 'Français', region: 'FR · BE · CA' },
  { code: 'es', label: 'Español', region: 'España' },
  { code: 'it', label: 'Italiano', region: 'Italia' },
  { code: 'pt', label: 'Português', region: 'Brasil · PT' },
];

interface LanguageSwitcherProps {
  variant?: 'desktop' | 'mobile';
  onSelect?: () => void;
}

export default function LanguageSwitcher({
  variant = 'desktop',
  onSelect,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeLocale = getLocaleFromPathname(pathname);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (variant === 'mobile') {
    return (
      <div className="pt-3 border-t border-stone-100">
        <div className="flex items-center gap-1.5 px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-[#5a7560]">
          <Globe className="w-3.5 h-3.5" />
          <span>Language / Region</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 px-2">
          {LANGUAGE_OPTIONS.map((opt) => {
            const isActive = opt.code === activeLocale;
            const targetHref = localizePath(pathname, opt.code);
            return (
              <Link
                key={opt.code}
                href={targetHref}
                onClick={() => {
                  setOpen(false);
                  onSelect?.();
                }}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#24492d] text-white'
                    : 'bg-[#f7faf7] text-[#1c3f24] hover:bg-[#edf5ee]'
                }`}
              >
                <span>{opt.label}</span>
                <span className={`text-[10px] uppercase ${isActive ? 'text-emerald-200' : 'text-[#6b8571]'}`}>
                  {opt.code}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#1c3f24] hover:bg-[#f0f4f0] border border-transparent hover:border-[#dce6dc] transition cursor-pointer"
        aria-label="Switch language or region"
        aria-expanded={open}
      >
        <Globe className="w-4 h-4 text-[#24492d]" />
        <span className="uppercase tracking-wide">{activeLocale}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-[#e5ebe5] shadow-lg py-1.5 z-50">
          <div className="px-3 py-1.5 border-b border-stone-100 text-[10px] font-bold uppercase tracking-wider text-[#6b8571]">
            Region &amp; Language
          </div>
          {LANGUAGE_OPTIONS.map((opt) => {
            const isActive = opt.code === activeLocale;
            const targetHref = localizePath(pathname, opt.code);
            return (
              <Link
                key={opt.code}
                href={targetHref}
                onClick={() => {
                  setOpen(false);
                  onSelect?.();
                }}
                className={`flex items-center justify-between px-3 py-2 text-xs transition-colors ${
                  isActive
                    ? 'bg-[#edf5ee] text-[#1c3f24] font-semibold'
                    : 'text-[#1c3f24] hover:bg-[#f7faf7]'
                }`}
              >
                <div>
                  <div className="font-medium">{opt.label}</div>
                  <div className="text-[10px] text-[#6b8571]">{opt.region}</div>
                </div>
                {isActive && <Check className="w-3.5 h-3.5 text-[#24492d]" />}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
