'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import {
  ShoppingBag,
  Menu,
  X,
  Store,
  LogOut,
  LogIn,
  PenTool,
  Plus,
  ChevronDown,
  CheckCircle2,
  Clock,
  ShieldCheck,
  User,
  UserCheck,
  ArrowLeft,
  Package,
  BookOpen,
  Building2,
  Search,
  MessageSquare
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import NavbarSearch from '@/components/search/NavbarSearch';
import ProfileModal from '@/components/profile/ProfileModal';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { getLocaleFromPathname, getUiTranslations, localizePath, stripLocalePrefix } from '@/lib/i18n';

interface NavbarProps {
  cartCount?: number;
}

export default function Navbar({ cartCount: propCount }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { cartCount: liveCount } = useCart();
  const { user, logout } = useAuth();
  const cartCount = propCount !== undefined ? propCount : liveCount;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [cartHighlighted, setCartHighlighted] = useState(false);

  useEffect(() => {
    const handleCartHighlight = () => {
      setCartHighlighted(true);
      setTimeout(() => setCartHighlighted(false), 2500);
    };

    window.addEventListener('arboveya:cart-highlight', handleCartHighlight);
    return () => window.removeEventListener('arboveya:cart-highlight', handleCartHighlight);
  }, []);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Seller Dashboard Tab State
  const [sellerTab, setSellerTab] = useState<'products' | 'articles' | 'orders' | 'payouts'>('products');

  useEffect(() => {
    const handleSellerTabChanged = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail === 'products' || customEvent.detail === 'articles' || customEvent.detail === 'orders' || customEvent.detail === 'payouts') {
        setSellerTab(customEvent.detail);
      }
    };
    window.addEventListener('arboveya:seller-tab-changed', handleSellerTabChanged as EventListener);
    return () => window.removeEventListener('arboveya:seller-tab-changed', handleSellerTabChanged as EventListener);
  }, []);

  const handleSellerProductsClick = () => {
    setSellerTab('products');
    if (pathname === '/seller') {
      window.dispatchEvent(new CustomEvent('arboveya:set-seller-tab', { detail: 'products' }));
    } else {
      router.push('/seller?tab=products');
    }
  };

  const handleSellerArticlesClick = () => {
    setSellerTab('articles');
    if (pathname === '/seller') {
      window.dispatchEvent(new CustomEvent('arboveya:set-seller-tab', { detail: 'articles' }));
    } else {
      router.push('/seller?tab=articles');
    }
  };

  const handleSellerOrdersClick = () => {
    setSellerTab('orders');
    if (pathname === '/seller') {
      window.dispatchEvent(new CustomEvent('arboveya:set-seller-tab', { detail: 'orders' }));
    } else {
      router.push('/seller?tab=orders');
    }
  };

  const handleSellerPayoutsClick = () => {
    setSellerTab('payouts');
    if (pathname === '/seller') {
      window.dispatchEvent(new CustomEvent('arboveya:set-seller-tab', { detail: 'payouts' }));
    } else {
      router.push('/seller?tab=payouts');
    }
  };

  // Buyer Dashboard Tab State
  const [buyerTab, setBuyerTab] = useState<'orders' | 'articles' | 'cart'>('orders');

  useEffect(() => {
    const handleBuyerTabChanged = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail === 'orders' || customEvent.detail === 'articles' || customEvent.detail === 'cart') {
        setBuyerTab(customEvent.detail);
      }
    };
    window.addEventListener('arboveya:buyer-tab-changed', handleBuyerTabChanged as EventListener);
    return () => window.removeEventListener('arboveya:buyer-tab-changed', handleBuyerTabChanged as EventListener);
  }, []);

  const handleBuyerOrdersClick = () => {
    setBuyerTab('orders');
    if (pathname === '/buyer') {
      window.dispatchEvent(new CustomEvent('arboveya:set-buyer-tab', { detail: 'orders' }));
    } else {
      router.push('/buyer?tab=orders');
    }
  };

  const handleBuyerArticlesClick = () => {
    setBuyerTab('articles');
    if (pathname === '/buyer') {
      window.dispatchEvent(new CustomEvent('arboveya:set-buyer-tab', { detail: 'articles' }));
    } else {
      router.push('/buyer?tab=articles');
    }
  };

  const handleBuyerCartClick = () => {
    setBuyerTab('cart');
    if (pathname === '/buyer') {
      window.dispatchEvent(new CustomEvent('arboveya:set-buyer-tab', { detail: 'cart' }));
    } else {
      router.push('/buyer?tab=cart');
    }
  };


  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    }
    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownOpen]);

  // Close dropdown on route change
  useEffect(() => {
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
  }, [pathname]);

  const handleSignOut = () => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    logout('/');
  };

  const isSellerStudio = pathname?.startsWith('/seller') || (pathname?.startsWith('/account/messages') && user?.role === 'Seller');
  const isBuyerPortal = pathname?.startsWith('/buyer') || (pathname?.startsWith('/account/messages') && user?.role === 'Customer');
  const isAdminPortal = pathname?.startsWith('/admin');

  // Admin pages have their dedicated AdminHeader component with store navigation
  if (isAdminPortal) {
    return null;
  }

  // =========================================================================
  // 1. SELLER STUDIO DASHBOARD NAVBAR
  // =========================================================================
  if (isSellerStudio) {
    const sellerInitial = user?.firstName ? user.firstName.charAt(0).toUpperCase() : (user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'R');
    const sellerDisplayName = user?.fullName || `${user?.firstName || 'Herbal'} ${user?.lastName || 'Artisan'}`.trim();
    const isApproved = user?.isSellerApproved ?? false;

    return (
      <>
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#e5ebe5] transition-all shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">

            {/* Brand Emblem & Seller Dashboard Title */}
            <Link href="/" className="flex items-center gap-3 flex-shrink-0 group mr-6 sm:mr-8 lg:mr-10">
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#2a4d31]/20 shadow-xs group-hover:scale-105 transition-transform">
                <Image
                  src="/images/logo-badge.png"
                  alt="Arboveya Logo"
                  fill
                  sizes="40px"
                  className="object-cover"
                  priority
                />
              </div>
              <div>
                <span className="font-serif text-lg sm:text-xl font-bold tracking-[0.18em] text-[#1c3f24] block leading-none">
                  ARBOVEYA
                </span>
                <span className="text-[10px] font-bold tracking-widest text-[#2d5c37] uppercase mt-1 block">
                  Seller Dashboard
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Tabs & Actions (Large screens) */}
            <div className="hidden lg:flex items-center gap-2 sm:gap-2.5 justify-end">

              {/* Single button navigating back to main store & main navbar */}
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#bcd2bf] bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold transition-all shadow-2xs cursor-pointer"
                title="Return to main Arboveya store and main navigation bar"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Arboveya Store</span>
              </Link>

              {/* Products Tab Button */}
              <button
                onClick={handleSellerProductsClick}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-2xs cursor-pointer ${sellerTab === 'products'
                    ? 'bg-[#2E4D38] text-white shadow-xs'
                    : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                  }`}
                title="Products"
              >
                <Package className="w-3.5 h-3.5" />
                <span>Products</span>
              </button>

              {/* Articles Tab Button */}
              <button
                onClick={handleSellerArticlesClick}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-2xs cursor-pointer ${sellerTab === 'articles'
                    ? 'bg-[#2E4D38] text-white shadow-xs'
                    : 'border border-[#2E4D38] text-[#2E4D38] bg-emerald-50/70 hover:bg-emerald-100'
                  }`}
                title="Blogs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Blogs</span>
              </button>

              {/* Orders Tab Button */}
              <button
                onClick={handleSellerOrdersClick}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-2xs cursor-pointer ${sellerTab === 'orders'
                    ? 'bg-[#2E4D38] text-white shadow-xs'
                    : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                  }`}
                title="Customer Orders"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Orders</span>
              </button>

              {/* Bank & Payouts Tab Button */}
              <button
                onClick={handleSellerPayoutsClick}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-2xs cursor-pointer ${sellerTab === 'payouts'
                    ? 'bg-[#2E4D38] text-white shadow-xs'
                    : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                  }`}
                title="Bank Account & Payouts"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Bank & Payouts</span>
              </button>

              {/* Messages Nav Link */}
              <Link
                href="/account/messages"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-2xs ${pathname?.startsWith('/account/messages')
                    ? 'bg-[#2E4D38] text-white shadow-xs'
                    : 'border border-[#bcd2bf] bg-white hover:bg-[#edf5ee] text-[#1c3f24]'
                  } cursor-pointer`}
                title="Customer Messages & Inquiries"
              >
                <MessageSquare className={`w-3.5 h-3.5 ${pathname?.startsWith('/account/messages') ? 'text-white' : 'text-[#24492d]'}`} />
                <span>Messages</span>
              </Link>

              {/* Search Bar in Seller Dashboard */}
              <div className="hidden md:block w-36 lg:w-44 xl:w-52 mx-2 lg:mx-3 flex-shrink-0">
                <NavbarSearch variant="small" placeholder="Search..." />
              </div>

              {/* Profile Dropdown Trigger */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 py-1 px-2 rounded-full border border-[#ccdacc] bg-[#f7faf7] hover:bg-[#eef4ee] text-xs font-semibold text-[#1c3f24] transition shadow-2xs cursor-pointer"
                  title="Click to view seller profile & options"
                >
                  <div className="w-7 h-7 rounded-full bg-[#24492d] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {sellerInitial}
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-stone-500 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Details Popover */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-stone-200 p-5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-serif text-lg font-bold text-stone-900 leading-tight">
                          {sellerDisplayName}
                        </h4>
                        <p className="text-xs text-stone-500 mt-0.5 truncate">
                          {user?.email}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-stone-100 space-y-2">
                        <Link
                          href="/account/messages"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="w-full py-2 px-3 rounded-xl border border-stone-200 hover:border-[#2E4D38] hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#2E4D38]" />
                          <span>Messages & Inbox</span>
                        </Link>

                        <button
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            setProfileModalOpen(true);
                          }}
                          className="w-full py-2 px-3 rounded-xl border border-[#2E4D38]/30 hover:border-[#2E4D38] bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-[#2E4D38]" />
                          <span>Update Profile</span>
                        </button>

                        <button
                          onClick={handleSignOut}
                          className="w-full py-2 px-3 rounded-xl border border-stone-200 hover:border-rose-300 hover:bg-rose-50 text-stone-600 hover:text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Cart Icon */}
              <button
                onClick={handleBuyerCartClick}
                className={`relative p-2 rounded-xl transition-all duration-300 cursor-pointer ${cartHighlighted
                    ? 'bg-emerald-100 text-[#24492d] ring-4 ring-emerald-400/70 shadow-lg scale-110 animate-bounce'
                    : buyerTab === 'cart'
                      ? 'bg-[#edf5ee] text-[#24492d] ring-2 ring-[#24492d]/40'
                      : 'text-[#1c3f24] hover:text-[#2d5c37]'
                  }`}
                aria-label="Shopping Cart"
                title="Your Cart & Checkout in Buyer Dashboard"
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
                {cartCount > 0 && (
                  <span className={`absolute -top-1 -right-1 bg-[#24492d] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-xs transition-all duration-300 ${cartHighlighted ? 'bg-emerald-600 ring-2 ring-white scale-125 animate-pulse' : ''
                    }`}>
                    {cartCount}
                  </span>
                )}
              </button>
            </div>

            {/* Mobile & Tablet Controls (Below lg breakpoint) */}
            <div className="flex items-center gap-1.5 lg:hidden">
              {/* Mobile Search Toggle Button */}
              <button
                onClick={() => {
                  setMobileSearchOpen(!mobileSearchOpen);
                  if (mobileMenuOpen) setMobileMenuOpen(false);
                }}
                className="p-2 text-[#1c3f24] hover:text-[#2d5c37] rounded-xl hover:bg-[#edf5ee] transition focus:outline-none"
                aria-label="Toggle search"
                title="Search products"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Quick Cart button */}
              <button
                onClick={handleBuyerCartClick}
                className="relative p-2 rounded-xl border border-stone-200 bg-stone-50 text-[#1c3f24] transition-all cursor-pointer"
                aria-label="Cart"
              >
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#24492d] text-white text-[10px] font-bold min-w-[16px] h-[16px] px-0.5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile Hamburger Button */}
              <button
                onClick={() => {
                  setMobileMenuOpen((prev) => !prev);
                  if (mobileSearchOpen) setMobileSearchOpen(false);
                }}
                className="p-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-[#1c3f24] transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2E4D38]"
                aria-label="Toggle seller navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5 text-stone-700" /> : <Menu className="w-5 h-5 text-stone-700" />}
              </button>
            </div>
          </div>

          {/* Mobile Quick Search Bar Dropdown */}
          {mobileSearchOpen && (
            <div className="lg:hidden px-4 py-3 bg-[#f7faf7] border-t border-[#e5ebe5] shadow-xs animate-in fade-in slide-in-from-top-2 duration-150">
              <NavbarSearch
                variant="mobile-bar"
                autoFocus
                onClose={() => setMobileSearchOpen(false)}
              />
            </div>
          )}

          {/* Mobile & Tablet Dropdown Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden bg-white/98 backdrop-blur-xl border-b border-stone-200 shadow-xl transition-all duration-200 animate-in slide-in-from-top-2">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">
                {/* Mobile Drawer Search Bar */}
                <div className="pb-1">
                  <NavbarSearch
                    variant="mobile-drawer"
                    onClose={() => setMobileMenuOpen(false)}
                  />
                </div>

                {/* Merchant Identity Card */}
                <div className="p-3.5 rounded-2xl bg-[#f4f8f4] border border-[#d5e5d7] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#24492d] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                      {sellerInitial}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-stone-900">{sellerDisplayName}</span>
                        <span className="text-[9px] uppercase font-bold px-1.5 py-0.2 rounded bg-[#edf5ee] text-[#1c3f24]">
                          Merchant
                        </span>
                      </div>
                      <span className="text-[11px] text-stone-500 block truncate">{user?.email}</span>
                    </div>
                  </div>
                </div>

                {/* Navigation Tabs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      handleSellerProductsClick();
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${sellerTab === 'products'
                        ? 'bg-[#2E4D38] text-white shadow-xs'
                        : 'border border-stone-200 bg-stone-50/70 text-stone-700 hover:bg-stone-100'
                      }`}
                  >
                    <Package className="w-4 h-4" />
                    <span>Products</span>
                  </button>

                  <button
                    onClick={() => {
                      handleSellerArticlesClick();
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${sellerTab === 'articles'
                        ? 'bg-[#2E4D38] text-white shadow-xs'
                        : 'border border-stone-200 bg-stone-50/70 text-stone-700 hover:bg-stone-100'
                      }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Blogs</span>
                  </button>

                  <button
                    onClick={() => {
                      handleSellerOrdersClick();
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${sellerTab === 'orders'
                        ? 'bg-[#2E4D38] text-white shadow-xs'
                        : 'border border-stone-200 bg-stone-50/70 text-stone-700 hover:bg-stone-100'
                      }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Orders</span>
                  </button>

                  <button
                    onClick={() => {
                      handleSellerPayoutsClick();
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${sellerTab === 'payouts'
                        ? 'bg-[#2E4D38] text-white shadow-xs'
                        : 'border border-stone-200 bg-stone-50/70 text-stone-700 hover:bg-stone-100'
                      }`}
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Bank & Payouts</span>
                  </button>

                  <Link
                    href="/account/messages"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 p-3 rounded-xl text-xs font-bold uppercase tracking-wider transition border border-[#bcd2bf] bg-white text-[#1c3f24] hover:bg-[#edf5ee]"
                  >
                    <MessageSquare className="w-4 h-4 text-[#24492d]" />
                    <span>Messages</span>
                  </Link>
                </div>

                {/* Additional Actions */}
                <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row items-center gap-2">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-[#bcd2bf] bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold transition"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Return to Arboveya Store</span>
                  </Link>

                  <button
                    onClick={handleSignOut}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-600" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>
        <ProfileModal
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
        />
      </>
    );
  }

  // =========================================================================
  // 2. BUYER DASHBOARD NAVBAR
  // =========================================================================
  if (isBuyerPortal) {
    const buyerInitial = user?.firstName ? user.firstName.charAt(0).toUpperCase() : (user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'V');
    const buyerDisplayName = user?.fullName || `${user?.firstName || 'Valued'} ${user?.lastName || 'Customer'}`.trim();

    return (
      <>
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#e5ebe5] transition-all shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">

            {/* Brand Emblem & Buyer Dashboard Title */}
            <Link href="/buyer" className="flex items-center gap-3 flex-shrink-0 group mr-6 sm:mr-8 lg:mr-10">
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#2a4d31]/20 shadow-xs group-hover:scale-105 transition-transform">
                <Image
                  src="/images/logo-badge.png"
                  alt="Arboveya Logo"
                  fill
                  sizes="40px"
                  className="object-cover"
                  priority
                />
              </div>
              <div>
                <span className="font-serif text-lg sm:text-xl font-bold tracking-[0.18em] text-[#1c3f24] block leading-none">
                  ARBOVEYA
                </span>
                <span className="text-[10px] font-bold tracking-widest text-[#2d5c37] uppercase mt-1 block">
                  Buyer Dashboard
                </span>
              </div>
            </Link>

            {/* Desktop Navigation (Large screens) */}
            <div className="hidden lg:flex items-center gap-2 sm:gap-2.5 justify-end">

              {/* Single Store button */}
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#bcd2bf] bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold transition-all shadow-2xs cursor-pointer"
                title="Return to main Arboveya store"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Arboveya Store</span>
              </Link>

              {/* Orders Nav Button */}
              <button
                onClick={handleBuyerOrdersClick}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-2xs cursor-pointer ${buyerTab === 'orders'
                    ? 'bg-[#2E4D38] text-white shadow-xs'
                    : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                  }`}
                title="Recent Orders"
              >
                <Package className="w-3.5 h-3.5" />
                <span>Orders</span>
              </button>

              {/* Messages Nav Link */}
              <Link
                href="/account/messages"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-2xs ${pathname?.startsWith('/account/messages')
                    ? 'bg-[#2E4D38] text-white shadow-xs'
                    : 'border border-[#bcd2bf] bg-white hover:bg-[#edf5ee] text-[#1c3f24]'
                  } cursor-pointer`}
                title="Customer Messages & Inquiries"
              >
                <MessageSquare className={`w-3.5 h-3.5 ${pathname?.startsWith('/account/messages') ? 'text-white' : 'text-[#24492d]'}`} />
                <span>Messages</span>
              </Link>

              {/* Articles Tab Button */}
              <button
                onClick={handleBuyerArticlesClick}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-2xs cursor-pointer ${buyerTab === 'articles'
                    ? 'bg-[#2E4D38] text-white shadow-xs'
                    : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                  }`}
                title="Blogs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Blogs</span>
              </button>

              {/* Search Bar in Buyer Dashboard */}
              <div className="hidden xl:block w-28 2xl:w-32 mr-1">
                <NavbarSearch variant="compact" placeholder="Search..." />
              </div>

              {/* Profile Dropdown Trigger */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 py-1 px-2 rounded-full border border-[#ccdacc] bg-[#f7faf7] hover:bg-[#eef4ee] text-xs font-semibold text-[#1c3f24] transition shadow-2xs cursor-pointer"
                  title="Click to view profile & options"
                >
                  <div className="w-7 h-7 rounded-full bg-[#24492d] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {buyerInitial}
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-stone-500 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Details Popover */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-stone-200 p-5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-serif text-lg font-bold text-stone-900 leading-tight">
                          {buyerDisplayName}
                        </h4>
                        <p className="text-xs text-stone-500 mt-0.5 truncate">
                          {user?.email}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-stone-100 space-y-2">
                        <Link
                          href="/account/messages"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="w-full py-2 px-3 rounded-xl border border-stone-200 hover:border-[#2E4D38] hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#2E4D38]" />
                          <span>Messages & Inbox</span>
                        </Link>

                        <button
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            setProfileModalOpen(true);
                          }}
                          className="w-full py-2 px-3 rounded-xl border border-[#2E4D38]/30 hover:border-[#2E4D38] bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-[#2E4D38]" />
                          <span>Update Profile</span>
                        </button>

                        <button
                          onClick={handleSignOut}
                          className="w-full py-2 px-3 rounded-xl border border-stone-200 hover:border-rose-300 hover:bg-rose-50 text-stone-600 hover:text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile & Tablet Controls (Below lg breakpoint) */}
            <div className="flex items-center gap-2 lg:hidden">
              {/* Quick Cart button */}
              <button
                onClick={handleBuyerCartClick}
                className="relative p-2 rounded-xl border border-stone-200 bg-stone-50 text-[#1c3f24] transition-all cursor-pointer"
                aria-label="Cart"
              >
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#24492d] text-white text-[10px] font-bold min-w-[16px] h-[16px] px-0.5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile Hamburger Button */}
              <button
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="p-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-[#1c3f24] transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2E4D38]"
                aria-label="Toggle buyer navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5 text-stone-700" /> : <Menu className="w-5 h-5 text-stone-700" />}
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Dropdown Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden bg-white/98 backdrop-blur-xl border-b border-stone-200 shadow-xl transition-all duration-200 animate-in slide-in-from-top-2">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">

                {/* Buyer Profile Card */}
                <div className="p-3.5 rounded-2xl bg-[#f4f8f4] border border-[#d5e5d7] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#24492d] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                      {buyerInitial}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-stone-900">{buyerDisplayName}</span>
                      </div>
                      <span className="text-[11px] text-stone-500 block truncate">{user?.email}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 font-bold text-xs hover:bg-red-100 transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-600" />
                    <span>Exit</span>
                  </button>
                </div>

                {/* Navigation Tabs Grid */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      handleBuyerOrdersClick();
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${buyerTab === 'orders'
                        ? 'bg-[#2E4D38] text-white shadow-xs'
                        : 'border border-stone-200 bg-stone-50/70 text-stone-700 hover:bg-stone-100'
                      }`}
                  >
                    <Package className="w-4 h-4" />
                    <span>Orders</span>
                  </button>

                  <button
                    onClick={() => {
                      handleBuyerArticlesClick();
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${buyerTab === 'articles'
                        ? 'bg-[#2E4D38] text-white shadow-xs'
                        : 'border border-stone-200 bg-stone-50/70 text-stone-700 hover:bg-stone-100'
                      }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Blogs</span>
                  </button>
                </div>

                {/* Additional Actions */}
                <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row items-center gap-2">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-[#bcd2bf] bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold transition"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Return to Arboveya Store</span>
                  </Link>

                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setProfileModalOpen(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-[#2E4D38]/30 bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold transition cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#2E4D38]" />
                    <span>Update Profile</span>
                  </button>

                  <button
                    onClick={handleSignOut}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-600" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>
        <ProfileModal
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
        />
      </>
    );
  }

  // =========================================================================
  // 3. MAIN STOREFRONT RETAIL NAVBAR
  // =========================================================================
  const profileDestination = !user
    ? '/login'
    : user.role === 'Admin'
      ? '/admin/products'
      : user.role === 'Seller'
        ? '/seller'
        : '/buyer';

  const locale = getLocaleFromPathname(pathname);
  const t = getUiTranslations(locale);
  const basePath = stripLocalePrefix(pathname || '/');
  const isHomeActive = basePath === '/';
  const isShopActive = basePath.startsWith('/shop');
  const isAboutActive = basePath.startsWith('/about');
  const isBlogActive = basePath.startsWith('/blog');
  const isContactActive = basePath.startsWith('/contact');

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#e5ebe5] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">

          {/* Brand Logo & Name */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group flex-shrink-0 mr-2 sm:mr-6 lg:mr-10 xl:mr-12">
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-[#2a4d31]/20 shadow-sm group-hover:scale-105 transition-transform">
              <Image
                src="/images/logo-badge.png"
                alt="Arboveya Logo Emblem"
                fill
                sizes="40px"
                className="object-cover"
                priority
              />
            </div>
            <span className="font-serif text-lg sm:text-2xl font-bold tracking-[0.14em] sm:tracking-[0.2em] text-[#1c3f24] group-hover:text-[#2d5c37] transition-colors">
              ARBOVEYA
            </span>
          </Link>

          {/* Desktop Navigation Links with Dynamic Active Underline */}
          <nav className="hidden md:flex items-center space-x-4 lg:space-x-6 text-sm font-medium text-[#2d3a30] flex-shrink-0">
            <Link
              href={localizePath('/', locale)}
              className={`pb-1 transition-all ${isHomeActive
                  ? 'text-[#1c3f24] font-bold border-b-2 border-[#1c3f24]'
                  : 'hover:text-[#1c3f24] border-b-2 border-transparent hover:border-[#1c3f24]/30'
                }`}
            >
              {t.nav.home}
            </Link>
            <Link
              href={localizePath('/shop', locale)}
              className={`pb-1 transition-all ${isShopActive
                  ? 'text-[#1c3f24] font-bold border-b-2 border-[#1c3f24]'
                  : 'hover:text-[#1c3f24] border-b-2 border-transparent hover:border-[#1c3f24]/30'
                }`}
            >
              {t.nav.shop}
            </Link>
            <Link
              href={localizePath('/about', locale)}
              className={`pb-1 transition-all ${isAboutActive
                  ? 'text-[#1c3f24] font-bold border-b-2 border-[#1c3f24]'
                  : 'hover:text-[#1c3f24] border-b-2 border-transparent hover:border-[#1c3f24]/30'
                }`}
            >
              {t.nav.about}
            </Link>
            <Link
              href={localizePath('/blog', locale)}
              className={`pb-1 transition-all ${isBlogActive
                  ? 'text-[#1c3f24] font-bold border-b-2 border-[#1c3f24]'
                  : 'hover:text-[#1c3f24] border-b-2 border-transparent hover:border-[#1c3f24]/30'
                }`}
            >
              {t.nav.blogs}
            </Link>
            <Link
              href={localizePath('/contact', locale)}
              className={`pb-1 transition-all ${isContactActive
                  ? 'text-[#1c3f24] font-bold border-b-2 border-[#1c3f24]'
                  : 'hover:text-[#1c3f24] border-b-2 border-transparent hover:border-[#1c3f24]/30'
                }`}
            >
              {t.nav.contact}
            </Link>

            {/* Role Portal Shortcut */}
            {user && user.role === 'Customer' && (
              <Link
                href="/buyer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#24492d]/30 bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold transition shadow-2xs"
              >
                <User className="w-3.5 h-3.5 text-[#24492d]" />
                <span>Buyer Portal</span>
              </Link>
            )}

            {user && user.role === 'Seller' && (
              <Link
                href="/seller"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#24492d]/30 bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold transition shadow-2xs"
              >
                <Store className="w-3.5 h-3.5 text-[#24492d]" />
                <span>Seller Portal</span>
              </Link>
            )}

            {user && user.role === 'Admin' && (
              <Link
                href="/admin/products"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#24492d]/30 bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold transition shadow-2xs"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#24492d]" />
                <span>Admin Dashboard</span>
              </Link>
            )}
          </nav>

          {/* Desktop Search Bar */}
          <div className="hidden md:block w-36 lg:w-44 xl:w-52 mx-2 lg:mx-3 flex-shrink-0">
            <NavbarSearch variant="small" placeholder="Search..." />
          </div>

          {/* Right Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3 text-[#243d2b] flex-shrink-0">
            {/* Mobile Search Toggle Button */}
            <button
              onClick={() => {
                setMobileSearchOpen(!mobileSearchOpen);
                if (mobileMenuOpen) setMobileMenuOpen(false);
              }}
              className="md:hidden p-2 text-[#1c3f24] hover:text-[#2d5c37] rounded-xl hover:bg-[#edf5ee] transition focus:outline-none"
              aria-label="Toggle search"
              title="Search products"
            >
              <Search className="w-5 h-5 stroke-[1.75]" />
            </button>

            {/* Language / Region Switcher (Desktop) */}
            <div className="hidden md:block">
              <LanguageSwitcher variant="desktop" />
            </div>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 py-1 px-2 rounded-full border border-[#ccdacc] bg-[#f7faf7] hover:bg-[#eef4ee] text-xs font-semibold text-[#1c3f24] transition shadow-2xs cursor-pointer"
                  title={`Account Menu (${user.role})`}
                >
                  <div className="w-7 h-7 rounded-full bg-[#24492d] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {user.firstName ? user.firstName.charAt(0).toUpperCase() : (user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U')}
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-stone-500 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Details Popover */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-stone-200 p-5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-serif text-lg font-bold text-stone-900 leading-tight">
                          {user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User'}
                        </h4>
                        <p className="text-xs text-stone-500 mt-0.5 truncate">
                          {user.email}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-stone-100 space-y-2">
                        <Link
                          href={profileDestination}
                          onClick={() => setProfileDropdownOpen(false)}
                          className="w-full py-2 px-3 rounded-xl border border-stone-200 hover:border-[#2E4D38] hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                        >
                          <User className="w-3.5 h-3.5 text-[#2E4D38]" />
                          <span>{user.role === 'Seller' ? 'Go to Seller Studio' : user.role === 'Admin' ? 'Go to Admin Portal' : 'Go to Buyer Portal'}</span>
                        </Link>

                        <Link
                          href="/account/messages"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="w-full py-2 px-3 rounded-xl border border-stone-200 hover:border-[#2E4D38] hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#2E4D38]" />
                          <span>{user.role === 'Admin' ? 'Seller & Buyer Chat' : 'Messages & Inbox'}</span>
                        </Link>

                        {user.role === 'Admin' && (
                          <>
                            <Link
                              href="/admin/orders"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="w-full py-2 px-3 rounded-xl border border-stone-200 hover:border-[#2E4D38] hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                            >
                              <ShoppingBag className="w-3.5 h-3.5 text-[#2E4D38]" />
                              <span>Manage Orders</span>
                            </Link>

                            <Link
                              href="/seller"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="w-full py-2 px-3 rounded-xl border border-stone-200 hover:border-[#2E4D38] hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                            >
                              <Store className="w-3.5 h-3.5 text-[#2E4D38]" />
                              <span>Seller Studio</span>
                            </Link>

                            <Link
                              href="/admin/messages"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="w-full py-2 px-3 rounded-xl border border-stone-200 hover:border-[#2E4D38] hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-[#2E4D38]" />
                              <span>Admin Communication Console</span>
                            </Link>
                          </>
                        )}

                        <button
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            setProfileModalOpen(true);
                          }}
                          className="w-full py-2 px-3 rounded-xl border border-[#2E4D38]/30 hover:border-[#2E4D38] bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-[#2E4D38]" />
                          <span>Update Profile</span>
                        </button>

                        <button
                          onClick={handleSignOut}
                          className="w-full py-2 px-3 rounded-xl border border-stone-200 hover:border-rose-300 hover:bg-rose-50 text-stone-600 hover:text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-1.5 rounded-lg text-xs font-semibold text-[#1c3f24] hover:bg-[#f0f4f0] transition"
                title="Sign In"
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}

            {/* Cart Icon with Live Count (Customers & Guests only) */}
            {(!user || (user.role !== 'Seller' && user.role !== 'Admin')) && (
              <Link
                href="/cart"
                className={`relative p-2 rounded-xl transition-all duration-300 ${cartHighlighted
                    ? 'bg-emerald-100 text-[#24492d] ring-4 ring-emerald-400/70 shadow-lg scale-110 animate-bounce'
                    : 'text-[#1c3f24] hover:text-[#2d5c37]'
                  }`}
                aria-label="Shopping Cart"
                title="Your Cart"
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
                {cartCount > 0 && (
                  <span className={`absolute -top-1 -right-1 bg-[#24492d] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-xs transition-all duration-300 ${cartHighlighted ? 'bg-emerald-600 ring-2 ring-white scale-125 animate-pulse' : ''
                    }`}>
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                if (mobileSearchOpen) setMobileSearchOpen(false);
              }}
              className="md:hidden p-2 text-[#1c3f24] hover:text-[#2d5c37] focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Quick Search Bar Dropdown */}
        {mobileSearchOpen && (
          <div className="md:hidden px-4 py-3 bg-[#f7faf7] border-t border-[#e5ebe5] shadow-xs animate-in fade-in slide-in-from-top-2 duration-150">
            <NavbarSearch
              variant="mobile-bar"
              autoFocus
              onClose={() => setMobileSearchOpen(false)}
            />
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-[#e5ebe5] px-4 pt-3 pb-6 space-y-3">
            {/* Mobile Drawer Search Bar */}
            <div className="pb-2">
              <NavbarSearch
                variant="mobile-drawer"
                onClose={() => setMobileMenuOpen(false)}
              />
            </div>
            <Link
              href={localizePath('/', locale)}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-base font-medium ${isHomeActive ? 'text-[#1c3f24] font-bold bg-[#edf5ee]' : 'text-stone-700 hover:bg-stone-50'
                }`}
            >
              {t.nav.home}
            </Link>
            <Link
              href={localizePath('/shop', locale)}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-base font-medium ${isShopActive ? 'text-[#1c3f24] font-bold bg-[#edf5ee]' : 'text-stone-700 hover:bg-stone-50'
                }`}
            >
              {t.nav.shop}
            </Link>
            <Link
              href={localizePath('/about', locale)}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-base font-medium ${isAboutActive ? 'text-[#1c3f24] font-bold bg-[#edf5ee]' : 'text-stone-700 hover:bg-stone-50'
                }`}
            >
              {t.nav.about}
            </Link>
            <Link
              href={localizePath('/blog', locale)}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-base font-medium ${isBlogActive ? 'text-[#1c3f24] font-bold bg-[#edf5ee]' : 'text-stone-700 hover:bg-stone-50'
                }`}
            >
              {t.nav.blogs}
            </Link>
            <Link
              href={localizePath('/contact', locale)}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-base font-medium ${isContactActive ? 'text-[#1c3f24] font-bold bg-[#edf5ee]' : 'text-stone-700 hover:bg-stone-50'
                }`}
            >
              {t.nav.contact}
            </Link>

            {user && user.role === 'Customer' && (
              <Link
                href="/buyer"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-[#1c3f24] bg-[#edf5ee]"
              >
                Buyer Portal
              </Link>
            )}

            {user && user.role === 'Seller' && (
              <Link
                href="/seller"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-[#1c3f24] bg-[#edf5ee]"
              >
                Seller Studio
              </Link>
            )}

            {user && user.role === 'Admin' && (
              <>
                <Link
                  href="/admin/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-base font-medium text-[#1c3f24] bg-[#edf5ee]"
                >
                  Admin Dashboard
                </Link>
                <Link
                  href="/admin/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-base font-medium text-[#1c3f24] hover:bg-[#edf5ee]"
                >
                  Manage Orders
                </Link>
                <Link
                  href="/seller"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-base font-medium text-[#1c3f24] hover:bg-[#edf5ee]"
                >
                  Seller Studio
                </Link>
              </>
            )}

            {user && (
              <>
                <Link
                  href="/account/messages"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-base font-medium text-[#1c3f24] hover:bg-[#edf5ee]"
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#24492d]" />
                    <span>{user.role === 'Admin' ? 'Seller & Buyer Chat' : 'Messages & Inbox'}</span>
                  </div>
                </Link>

                {user.role === 'Admin' && (
                  <Link
                    href="/admin/messages"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-lg text-base font-medium text-[#1c3f24] hover:bg-[#edf5ee]"
                  >
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-[#24492d]" />
                      <span>Admin Communication Console</span>
                    </div>
                  </Link>
                )}
              </>
            )}



            {/* Language / Region Switcher (Mobile Drawer) */}
            <LanguageSwitcher variant="mobile" onSelect={() => setMobileMenuOpen(false)} />

            {user ? (
              <div className="pt-4 border-t border-stone-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-stone-800">
                    {user.fullName || user.firstName}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E4D38] bg-[#edf5ee] px-2 py-0.5 rounded-full">
                    {user.role}
                  </span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setProfileModalOpen(true);
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-[#2E4D38]/30 bg-[#edf5ee] text-[#1c3f24] text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#2E4D38]" />
                    <span>Update Profile</span>
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="w-full py-2 px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-600" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="pt-4 border-t border-stone-100">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2.5 text-center text-sm font-bold bg-[#24492d] text-white rounded-xl"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        )}
      </header>
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </>
  );
}