'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Star, 
  Check, 
  Minus, 
  Plus, 
  ShoppingBag, 
  ArrowRight, 
  Leaf, 
  ShieldCheck, 
  HeartHandshake, 
  Sparkles,
  CheckCircle2,
  Store,
  Lock,
  Globe,
  Calendar,
  Truck,
  FileText,
  MessageSquare,
  Loader2,
  X,
  AlertCircle,
  Clock,
  Tag,
  Upload,
  Eye,
  Camera
} from 'lucide-react';
import { Product, ProductReview } from '@/types';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { parseOfferMinQuantity, parseOfferTiers, calculateEffectivePrice } from '@/lib/offerUtils';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { getLocaleFromPathname, getUiTranslations, localizePath } from '@/lib/i18n';
import { submitPublicReview, uploadReviewImages, API_BASE_URL, resolveBackendImageUrl, startProductConversation } from '@/lib/api';

// Customer reviews loaded directly from database

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const { addToCart } = useCart();
  const { user, token } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const t = getUiTranslations(locale);
  // Gallery state
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Purchase state
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'ingredients' | 'howToUse' | 'reviews'>('description');
  const [addedToast, setAddedToast] = useState(false);
  const [buyNowModal, setBuyNowModal] = useState(false);

  // Contact Seller State
  const [contactSellerModalOpen, setContactSellerModalOpen] = useState(false);
  const [contactSellerMessage, setContactSellerMessage] = useState('');
  const [contactSellerLoading, setContactSellerLoading] = useState(false);
  const [contactSellerError, setContactSellerError] = useState<string | null>(null);

  // Auto-open Contact Seller modal when returning from login/registration
  useEffect(() => {
    if (searchParams && (searchParams.get('contactSeller') === '1' || searchParams.get('contactSeller') === 'true')) {
      if (user) {
        setContactSellerModalOpen(true);
      }
    }
  }, [searchParams, user]);

  const [selectedVariant, setSelectedVariant] = useState<import('@/types').ProductVariant | undefined>(
    () => {
      if (product.variants && product.variants.length > 0) {
        return [...product.variants].sort((a, b) => a.price - b.price)[0];
      }
      return undefined;
    }
  );

  useEffect(() => {
    if (product.variants && product.variants.length > 0) {
      const lowest = [...product.variants].sort((a, b) => a.price - b.price)[0];
      setSelectedVariant(lowest);
    }
  }, [product.variants]);

  // Standard shipping methods so buyer can always choose between all methods
  const DEFAULT_SHIPPING_OPTIONS = useMemo<import('@/types').ShippingOption[]>(() => [
    { name: 'Free Shipping', estimatedDeliveryTime: '5-7 business days', cost: 0 },
    { name: 'Standard Shipping', estimatedDeliveryTime: '3-5 business days', cost: 4.99 },
    { name: 'Express Shipping', estimatedDeliveryTime: '1-2 business days', cost: 14.99 }
  ], []);

  // Available Shipping Options parsed from Product with Free Shipping prioritized first and options to select all
  const availableShippingOptions = useMemo<import('@/types').ShippingOption[]>(() => {
    const map = new Map<string, import('@/types').ShippingOption>();

    DEFAULT_SHIPPING_OPTIONS.forEach(opt => {
      map.set(opt.name, { ...opt });
    });

    if (product.shippingCost && Number(product.shippingCost) > 0) {
      map.set('Standard Shipping', {
        name: 'Standard Shipping',
        estimatedDeliveryTime: product.estimatedDeliveryTime || '3-5 business days',
        cost: Number(product.shippingCost)
      });
    }

    if (product.shippingOptions) {
      try {
        const parsed = typeof product.shippingOptions === 'string'
          ? JSON.parse(product.shippingOptions)
          : product.shippingOptions;
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsed.forEach((o: any) => {
            const name = o.name || 'Standard Shipping';
            map.set(name, {
              name,
              estimatedDeliveryTime: o.estimatedDeliveryTime || '3-5 business days',
              cost: name === 'Free Shipping' ? 0 : (Number(o.cost) || 0)
            });
          });
        }
      } catch {}
    }

    if (map.has('Free Shipping')) {
      const f = map.get('Free Shipping')!;
      f.cost = 0;
    } else {
      map.set('Free Shipping', { name: 'Free Shipping', estimatedDeliveryTime: '5-7 business days', cost: 0 });
    }

    const list = Array.from(map.values());
    return list.sort((a, b) => {
      const aIsFree = a.cost === 0 || /free/i.test(a.name);
      const bIsFree = b.cost === 0 || /free/i.test(b.name);
      if (aIsFree && !bIsFree) return -1;
      if (!aIsFree && bIsFree) return 1;
      return a.cost - b.cost;
    });
  }, [product, DEFAULT_SHIPPING_OPTIONS]);

  const resolveDefaultShipping = (options: import('@/types').ShippingOption[]) => {
    if (!options || options.length === 0) {
      return { name: 'Free Shipping', estimatedDeliveryTime: '5-7 business days', cost: 0 };
    }
    const freeOpt = options.find(o => o.cost === 0 || /free/i.test(o.name));
    return freeOpt || options[0];
  };

  const [selectedShipping, setSelectedShipping] = useState<import('@/types').ShippingOption>(
    () => resolveDefaultShipping(availableShippingOptions)
  );

  useEffect(() => {
    if (availableShippingOptions.length > 0) {
      setSelectedShipping(resolveDefaultShipping(availableShippingOptions));
    }
  }, [availableShippingOptions]);

  const reviewsRef = useRef<HTMLDivElement>(null);

  const scrollToReviews = () => {
    setActiveTab('reviews');
    setTimeout(() => {
      reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  useEffect(() => {
    const fetchProductReviews = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/products/${product.id}/reviews`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            const mapped: ProductReview[] = data.map((r: any) => {
              let cleanComment = r.comment || '';
              let orderRef = r.orderId || null;
              const orderMatch = cleanComment.match(/^\[Order:([^\]]+)\]\s*/i);
              if (orderMatch) {
                orderRef = orderRef || orderMatch[1].trim();
                cleanComment = cleanComment.substring(orderMatch[0].length).trim();
              }
              cleanComment = cleanComment.replace(/^\[.*?\]\s*/, '').trim();

              return {
                id: r.id,
                authorName: r.authorName || r.userFullName || 'Verified Customer',
                rating: r.rating || 5,
                date: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recently',
                comment: cleanComment,
                verified: true,
                orderId: orderRef,
                images: Array.isArray(r.images) ? r.images : []
              };
            });
            setReviews(mapped);
          }
        }
      } catch (err) {
        console.warn('Failed to fetch reviews for product:', err);
      }
    };

    fetchProductReviews();
  }, [product.id]);

  // Review state
  const [reviews, setReviews] = useState<ProductReview[]>(() => {
    const raw = (product as any)?.reviews;
    if (Array.isArray(raw) && raw.length > 0) {
      return raw.map((r: any) => ({
        id: r.id,
        authorName: r.authorName || 'Verified Customer',
        rating: r.rating || 5,
        date: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recently',
        comment: r.comment || '',
        verified: true,
        images: Array.isArray(r.images) ? r.images : []
      }));
    }
    return [];
  });

  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState<string | null>(null);
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [isUploadingReviewImages, setIsUploadingReviewImages] = useState(false);
  const [reviewDragActive, setReviewDragActive] = useState(false);
  const reviewFileInputRef = useRef<HTMLInputElement>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    if (user && !newReviewAuthor) {
      setNewReviewAuthor(user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || '');
    }
  }, [user]);

  // Dynamic gallery images
  const galleryImages = useMemo(() => {
    const images: string[] = [];
    if (product?.imageUrl) {
      images.push(product.imageUrl);
    }
    if (product?.galleryImages) {
      const extras = product.galleryImages.split(',').map(s => s.trim()).filter(Boolean);
      images.push(...extras);
    }
    if (images.length === 0) {
      images.push('/images/moringa-capsules.jpg');
    }
    if (images.length === 1) {
      images.push(
        '/images/herbal-detox-tea.jpg',
        '/images/turmeric-curcumin.jpg',
        '/images/ashwagandha-capsules.jpg'
      );
    }
    return images.map(img => resolveBackendImageUrl(img, '/images/moringa-capsules.jpg'));
  }, [product]);

  // Dynamic key benefits (bullet points with checkmarks)
  const keyBenefitsList = useMemo(() => {
    if (product?.keyBenefits) {
      const items = product.keyBenefits
        .split(/\r?\n/)
        .map(s => s.trim())
        .filter(s => s.length > 0);
      if (items.length > 0) return items;
    }
    return [];
  }, [product?.keyBenefits]);

  const handleAddToCart = () => {
    if (user && (user.role === 'Seller' || user.role === 'Admin')) return;
    addToCart(product, quantity, selectedVariant, selectedShipping);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
  };

  const handleBuyNow = () => {
    if (user && (user.role === 'Seller' || user.role === 'Admin')) return;
    addToCart(product, quantity, selectedVariant, selectedShipping);
    router.push('/checkout');
  };

  const handleOpenContactSeller = () => {
    if (!user) {
      const returnUrl = encodeURIComponent(`${window.location.pathname}?contactSeller=1`);
      router.push(`/login?returnUrl=${returnUrl}`);
      return;
    }
    setContactSellerError(null);
    setContactSellerModalOpen(true);
  };

  const handleSubmitContactSeller = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !token) {
      const returnUrl = encodeURIComponent(`${window.location.pathname}?contactSeller=1`);
      router.push(`/login?returnUrl=${returnUrl}`);
      return;
    }
    const cleanMsg = contactSellerMessage.trim();
    if (!cleanMsg) {
      setContactSellerError('Please enter your question for the seller.');
      return;
    }

    try {
      setContactSellerLoading(true);
      setContactSellerError(null);
      const conv = await startProductConversation(product.id, cleanMsg, token);
      setContactSellerModalOpen(false);
      setContactSellerMessage('');
      router.push(`/account/messages?id=${conv.id}`);
    } catch (err: any) {
      setContactSellerError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setContactSellerLoading(false);
    }
  };

  const handleReviewFilesSelected = async (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (fileArray.length === 0) return;

    try {
      setIsUploadingReviewImages(true);
      const uploadedUrls = await uploadReviewImages(fileArray, token || undefined);
      setReviewImages(prev => [...prev, ...uploadedUrls]);
    } catch (err: any) {
      console.error('Failed to upload review images:', err);
      alert(err.message || 'Failed to upload review photos.');
    } finally {
      setIsUploadingReviewImages(false);
    }
  };

  const handleReviewDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setReviewDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleReviewFilesSelected(e.dataTransfer.files);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Only registered customers can submit a review. Please sign in.');
      router.push('/login');
      return;
    }
    const cleanAuthor = newReviewAuthor.trim() || user?.fullName || 'Verified Customer';
    const cleanComment = newReviewComment.trim();
    if (!cleanComment) return;

    try {
      setSubmittingReview(true);
      const created = await submitPublicReview(
        product.id,
        {
          authorName: cleanAuthor,
          rating: newReviewRating,
          comment: cleanComment,
          userId: user?.id,
          userEmail: user?.email,
          images: reviewImages
        },
        token || undefined
      );

      const newRev: ProductReview = {
        id: created?.id || 'rev-' + Date.now(),
        authorName: cleanAuthor,
        rating: newReviewRating,
        comment: cleanComment,
        date: 'Just now',
        verified: true,
        images: reviewImages
      };

      setReviews(prev => [newRev, ...prev]);
      setNewReviewComment('');
      setReviewImages([]);
      setReviewSuccessMsg('Thank you! Your botanical review is now live! Thank you for sharing your experience.');
      setTimeout(() => setReviewSuccessMsg(null), 4000);
    } catch (err: any) {
      console.error('Error submitting review:', err);
      alert(err.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const categoryNames = useMemo(() => {
    const list: string[] = [];
    if (product.categoryNames && product.categoryNames.length > 0) {
      product.categoryNames.forEach((c) => {
        if (c && !list.includes(c)) list.push(c);
      });
    } else if (product.categoryName) {
      list.push(product.categoryName);
    }
    return list.length > 0 ? list : ['Botanical'];
  }, [product]);

  const wellnessNeedNames = useMemo(() => {
    const list: string[] = [];
    if (product.wellnessNeedNames && product.wellnessNeedNames.length > 0) {
      product.wellnessNeedNames.forEach((w) => {
        if (w && !list.includes(w)) list.push(w);
      });
    } else if (product.wellnessNeedName) {
      list.push(product.wellnessNeedName);
    } else if (product.wellnessNeed) {
      list.push(product.wellnessNeed);
    }
    return list;
  }, [product]);

  const categoryName = categoryNames[0] || 'Botanical';
  const totalRatingSum = reviews.reduce((sum, r) => sum + (r.rating || 0), 0);
  const liveAvg = reviews.length > 0 ? totalRatingSum / reviews.length : (product.averageRating ?? product.rating ?? 0);
  const ratingValue = reviews.length > 0 ? Math.round(liveAvg) : 0;

  return (
    <div className="min-h-screen bg-white text-[#1c3f24] font-sans">
      
      {/* Breadcrumb Navigation (Matches Screenshot 2) */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 text-xs text-[#718875] border-b border-[#f2f6f2]">
        <div className="flex items-center gap-2 flex-wrap">
          <Link href="/" className="hover:text-[#1c3f24] transition-colors">Home</Link>
          <span>&gt;</span>
          <Link href={localizePath('/shop', locale)} className="hover:text-[#1c3f24] transition-colors">{t.nav.shop}</Link>
          <span>&gt;</span>
          <Link href={localizePath(`/shop?category=${encodeURIComponent(categoryName)}`, locale)} className="text-[#516b55] font-medium hover:underline">
            {categoryName}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1c3f24] font-semibold">{product.name}</span>
        </div>
      </nav>

      {/* Added to Cart Toast Notification */}
      {addedToast && (
        <div className="fixed top-24 right-5 z-50 bg-[#1c3f24] text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-[#3b6343] animate-slideIn">
          <CheckCircle2 className="w-5 h-5 text-[#86efac]" />
          <div>
            <p className="text-xs font-bold">Added to Cart!</p>
            <p className="text-[11px] text-[#c2dec6]">{quantity}x {product.name}</p>
          </div>
          <Link
            href="/cart"
            className="ml-2 px-3 py-1 bg-[#86efac] text-[#14331b] rounded text-[10px] font-bold uppercase hover:bg-white transition-colors"
          >
            View Cart
          </Link>
        </div>
      )}

      {/* Main Product Showcase (Matches Screenshot 2) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

          {/* ================= LEFT GALLERY (5-6 Columns) ================= */}
          <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-4">
            
            {/* Vertical Thumbnails Strip (Matches Screenshot 2) */}
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0">
              {galleryImages.map((img, idx) => {
                const isSelected = selectedImageIndex === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-[#f4f7f4] border-2 transition-all flex-shrink-0 cursor-pointer ${
                      isSelected
                        ? 'border-[#24492d] shadow-sm ring-1 ring-[#24492d]'
                        : 'border-[#e4ece4] hover:border-[#ccdacc]'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>

            {/* Main Featured Photo Box */}
            <div className="relative flex-1 aspect-square rounded-2xl overflow-hidden bg-[#f4f7f4] border border-[#e4ece4] shadow-xs group">
              <Image
                src={galleryImages[selectedImageIndex] || galleryImages[0]}
                alt={product.name}
                fill
                priority
                unoptimized
                className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {product.isBestSeller && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-[#24492d] text-white shadow-md">
                  Best Seller
                </span>
              )}
            </div>
          </div>

          {/* ================= RIGHT PRODUCT INFO (6-7 Columns) ================= */}
          <div className="lg:col-span-6 space-y-6">

            {/* Title & Reviews */}
            <div>
              {/* Category & Wellness Need */}
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-xs font-bold tracking-wider uppercase text-[#2d5c37]">
                  {categoryNames.length > 0 ? categoryNames.join(' / ') : categoryName}
                </span>
                {wellnessNeedNames.length > 0 && (
                  <>
                    <span className="text-stone-300">•</span>
                    <span className="text-xs font-semibold text-[#8a5d1b] tracking-wider uppercase">
                      {wellnessNeedNames.join(' / ')}
                    </span>
                  </>
                )}
                {(selectedVariant?.weight || product.weight) && (
                  <span className="text-xs text-[#6e8a73]">
                    • {selectedVariant?.weight || product.weight}
                  </span>
                )}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1c3f24] tracking-tight">
                {product.name}
              </h1>

              {/* Star Rating & Count (Clickable to jump directly to reviews) */}
              <div className="flex items-center gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={scrollToReviews}
                  className="flex items-center text-[#24492d] gap-0.5 group cursor-pointer transition-transform hover:scale-105"
                  title="View customer reviews"
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        reviews.length > 0 && i < ratingValue
                          ? 'fill-[#24492d] text-[#24492d]'
                          : 'text-[#d6dfd7]'
                      }`}
                    />
                  ))}
                </button>
                <button
                  type="button"
                  onClick={scrollToReviews}
                  className="text-xs text-[#2E4D38] hover:text-[#1c3f24] font-semibold hover:underline transition-colors cursor-pointer"
                  title="Click to view all reviews"
                >
                  ({reviews.length} {reviews.length === 1 ? 'Customer Review' : 'Customer Reviews'})
                </button>
              </div>
            </div>

              {/* Price & Available Promotional Offers */}
            {(() => {
              const rawPrice = Number(selectedVariant?.price ?? product.price);
              const calc = calculateEffectivePrice(
                rawPrice,
                Number(product.discountPercentage) || 0,
                product.offerName,
                quantity
              );
              const allTiers = calc.allTiers;
              const activeTier = calc.activeTier;

              return (
                <div className="space-y-3">
                  {/* Main Product Price Display (Standard Price - Not Discount Price upfront) */}
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span className="text-2xl sm:text-3xl font-bold text-[#1c3f24]">
                      ${rawPrice.toFixed(2)}
                    </span>
                    {(selectedVariant?.weight || product.weight) && (
                      <span className="inline-flex items-center text-xs sm:text-sm font-semibold text-[#24492d] bg-[#eef6f0] border border-[#c6dfca] px-2.5 py-1 rounded-md">
                        {selectedVariant?.weight || product.weight}
                      </span>
                    )}
                  </div>

                  {/* Display All Promotional Offers with Product (Offer Names Only - View Only) */}
                  {allTiers.length > 0 && (
                    <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/80 space-y-2">
                      <div className="flex items-center justify-between flex-wrap gap-1">
                        <span className="text-[11px] font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-amber-600" />
                          Available Offers:
                        </span>
                      </div>

                      {/* Offer Pills: Displaying Offer Name Only (buyer can only see, not click to select quantity) */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {allTiers.map((tier) => {
                          const isCurrentActive = activeTier?.id === tier.id;
                          return (
                            <div
                              key={tier.id}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-2xs select-none ${
                                isCurrentActive
                                  ? 'bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-500/40'
                                  : 'bg-white text-amber-950 border border-amber-300'
                              }`}
                            >
                              <Tag className={`w-3.5 h-3.5 ${isCurrentActive ? 'text-white' : 'text-amber-600'}`} />
                              <span>{tier.label}</span>
                              {isCurrentActive && (
                                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-emerald-800 text-white text-[9px] font-black uppercase">
                                  Active ({quantity} items)
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Active Status & Calculation Explanation */}
                      {activeTier ? (
                        <div className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1.5 pt-0.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>
                            Offer applied: <strong>{activeTier.label}</strong> (Valid for all {quantity} {quantity === 1 ? 'item' : 'items'} — Save ${calc.savingsTotal.toFixed(2)})
                          </span>
                        </div>
                      ) : allTiers.length > 0 && allTiers[0].minQty > quantity ? (
                        <div className="text-[11px] text-amber-800 font-medium pt-0.5">
                          💡 Add {allTiers[0].minQty - quantity} more item(s) to unlock <strong>{allTiers[0].label}</strong>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {/* Subtotal & Line Total Calculation for Buyer */}
                  {(quantity > 1 || calc.isDiscountApplied) && (
                    <div className="p-2.5 rounded-lg bg-[#f4f8f4] border border-[#d5e4d7] text-xs text-[#24492d] flex items-center justify-between flex-wrap gap-2">
                      <span className="font-semibold">
                        Subtotal for <strong>{quantity} {quantity === 1 ? 'item' : 'items'}</strong>:
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-bold text-[#1c3f24]">
                          ${calc.totalPrice.toFixed(2)}
                        </span>
                        {calc.isDiscountApplied && (
                          <span className="text-[11px] text-stone-400 line-through">
                            ${(rawPrice * quantity).toFixed(2)}
                          </span>
                        )}
                        {calc.isDiscountApplied && (
                          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                            ${calc.unitPrice.toFixed(2)} each (Save ${calc.savingsTotal.toFixed(2)})
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Botanical Origin, Condition, Timing & Expiration Badges */}
            <div className="flex items-center gap-2 flex-wrap text-[11px] pt-1">
              {product.countryOfOrigin && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#24492d] bg-[#edf6ef] border border-[#bcdbc0] px-2 py-0.5 rounded-full">
                  <Globe className="w-3 h-3 text-[#24492d]" />
                  <span>Origin: {product.countryOfOrigin}</span>
                </span>
              )}
              {product.whenToUse && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#1c3f24] bg-[#edf6ef] border border-[#bcdbc0] px-2 py-0.5 rounded-full">
                  <Clock className="w-3 h-3 text-[#24492d]" />
                  <span>When to use: {product.whenToUse}</span>
                </span>
              )}
              {product.isFreeShipping && (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <Truck className="w-3 h-3 text-emerald-700" />
                  <span>Free Shipping</span>
                </span>
              )}
              {(product.expirationDate || product.expiryDate) && (
                <span className="inline-flex items-center gap-1 text-stone-600 bg-stone-50 border border-stone-200 px-2 py-0.5 rounded-full">
                  <Calendar className="w-3 h-3 text-stone-400" />
                  <span>Expiration: {product.expirationDate || (product.expiryDate ? new Date(product.expiryDate).toLocaleDateString() : '')}</span>
                </span>
              )}
            </div>

            {/* Weight / Option Selector + Product Quantity Section */}
            <div className="space-y-3 p-3.5 rounded-xl bg-[#fbfdfb] border border-[#d6dfd7]">
              {/* Header: Select Weight / Option */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <p className="text-xs font-bold text-[#1c3f24] uppercase tracking-wider">
                  Select Weight / Option
                </p>
                {selectedVariant ? (
                  <span className="text-xs text-[#24492d] font-bold">
                    Selected: {selectedVariant.weight} &bull; ${selectedVariant.price.toFixed(2)}
                  </span>
                ) : product.weight ? (
                  <span className="text-xs text-[#24492d] font-bold">
                    {product.weight}
                  </span>
                ) : null}
              </div>

              {/* Variant Pills (if multiple options available) */}
              {product.variants && product.variants.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const isActive = selectedVariant?.weight === v.weight;
                    return (
                      <button
                        key={v.weight}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#24492d] text-white border-[#24492d] shadow-xs ring-2 ring-[#24492d]/20'
                            : 'bg-white text-[#3b5940] border-[#ccdacc] hover:border-[#24492d] hover:bg-[#edf5ee]'
                        }`}
                      >
                        <span>{v.weight}</span>
                        <span className="ml-1.5 opacity-90">&bull; ${v.price.toFixed(2)}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-lg border bg-[#24492d] text-white border-[#24492d] text-xs font-semibold shadow-xs">
                    {product.weight || 'Standard Size'} &bull; ${Number(product.price).toFixed(2)}
                  </span>
                </div>
              )}

              {/* Product Quantity directly near Select Weight / Option */}
              <div className="flex items-center gap-3 pt-2.5 border-t border-[#e2eae2]">
                <span className="text-xs font-bold text-[#1c3f24] uppercase tracking-wider">
                  Select Quantity:
                </span>

                <div className="inline-flex items-center border border-[#ccdacc] rounded-lg overflow-hidden bg-white shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="p-1.5 sm:p-2 hover:bg-[#f3f7f3] text-[#3e5642] transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-xs font-bold text-[#1c3f24]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(q => q + 1)}
                    className="p-1.5 sm:p-2 hover:bg-[#f3f7f3] text-[#3e5642] transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Short Description */}
            <p className="text-xs sm:text-sm text-[#4d6652] leading-relaxed">
              {product.description || null}
            </p>

            {/* Bullet Points with Green Checkmarks (Matches Screenshot 2) */}
            {keyBenefitsList.length > 0 && (
              <div className="space-y-2.5 pt-1">
                {keyBenefitsList.map((benefit, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs sm:text-[13px] font-medium text-[#1c3f24]">
                    <span className="w-4 h-4 rounded-full bg-[#edf6ef] text-[#24492d] flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            )}

            {/* In Stock Badge */}
            <div className="flex items-center gap-2 text-xs font-semibold text-[#16a34a]">
              <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse" />
              <span>In Stock</span>
            </div>

            {/* Buyer Delivery & Shipping Method Selector */}
            <div className="space-y-2 p-3.5 rounded-xl bg-[#f7faf7] border border-[#e0ede2]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1c3f24] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#24492d]" />
                  Select Delivery Method:
                </span>
                <span className="text-xs font-bold text-[#24492d]">
                  {selectedShipping.cost === 0 ? 'FREE Shipping' : `+$${selectedShipping.cost.toFixed(2)} USD`}
                </span>
              </div>
              <div className={`grid gap-2 ${
                availableShippingOptions.length === 1
                  ? 'grid-cols-1'
                  : availableShippingOptions.length === 3
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}>
                {availableShippingOptions.map((opt, idx) => {
                  const isSelected = selectedShipping.name === opt.name;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedShipping(opt)}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#24492d] bg-white ring-2 ring-[#24492d]/20 shadow-xs'
                          : 'border-[#d0dfd2] bg-white/70 hover:border-[#24492d]/50 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 w-full">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className={`w-3 h-3 rounded-full border flex items-center justify-center flex-shrink-0 ${
                            isSelected ? 'border-[#24492d] bg-[#24492d]' : 'border-stone-400 bg-white'
                          }`}>
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <span className="text-xs font-bold text-[#1c3f24] truncate">{opt.name}</span>
                        </div>
                        <span className={`text-[11px] font-bold flex-shrink-0 ${opt.cost === 0 ? 'text-emerald-700' : 'text-[#1c3f24]'}`}>
                          {opt.cost === 0 ? 'FREE' : `$${opt.cost.toFixed(2)}`}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#557159] mt-1 pl-4.5">
                        Est: {opt.estimatedDeliveryTime}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons (Disabled for Admins, Active for Buyers & Guests) */}
            {user && user.role === 'Admin' ? (
              <div className="rounded-xl border border-[#d6dfd7] bg-[#f8faf8] p-4.5 space-y-3 shadow-2xs">
                <div className="flex items-center gap-2 text-[#24492d] font-bold text-xs uppercase tracking-wider">
                  <span className="p-1 rounded-md bg-[#edf5ee] text-[#24492d]">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <span>Admin Preview Mode</span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  You are viewing this botanical product's specifications and details as an Arboveya Administrator.
                  <strong className="text-[#1c3f24] font-semibold block mt-1">
                    Purchasing products is reserved for customer accounts.
                  </strong>
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-100 text-stone-500 text-xs font-semibold cursor-not-allowed border border-stone-200">
                    <Lock className="w-3.5 h-3.5 text-stone-400" />
                    <span>Purchase Disabled for Administrators</span>
                  </div>
                  <Link
                    href="/admin/products"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#24492d] hover:bg-[#1a3821] text-white text-xs font-bold transition shadow-2xs"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Manage in Admin Portal</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3 pt-2">
                {/* ADD TO CART Button (Dark Forest Green) */}
                <button
                  onClick={handleAddToCart}
                  className="w-full py-3 px-6 rounded-lg bg-[#24492d] hover:bg-[#1a3821] text-white text-xs sm:text-sm font-bold tracking-[0.12em] uppercase shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{t.product.addToCart}</span>
                </button>

                {/* BUY IT NOW Button (Outline Button) */}
                <button
                  onClick={handleBuyNow}
                  className="w-full py-3 px-6 rounded-lg border-2 border-[#24492d] hover:bg-[#edf6ef] text-[#24492d] text-xs sm:text-sm font-bold tracking-[0.12em] uppercase transition-all cursor-pointer"
                >
                  BUY IT NOW
                </button>

                {/* CONTACT SELLER Button */}
                <button
                  type="button"
                  onClick={handleOpenContactSeller}
                  className="w-full py-3 px-4 rounded-lg border-2 border-[#bcd2bf] bg-[#edf5ee] hover:bg-[#dcebdd] text-[#1c3f24] text-xs sm:text-sm font-bold tracking-[0.08em] uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs mt-2 hover:border-[#24492d]"
                  id="contact-seller-button"
                >
                  <MessageSquare className="w-4 h-4 text-[#24492d]" />
                  <span>Chat with Seller</span>
                </button>
              </div>
            )}



          </div>
        </div>

        {/* ================= TABBED INFORMATION SECTION (Matches Screenshot 2) ================= */}
        <div ref={reviewsRef} className="mt-16 sm:mt-24 border-t border-[#e5ebe5] pt-8">
          
          {/* Tabs Navigation */}
          <div className="flex items-center justify-start sm:justify-center gap-4 sm:gap-10 border-b border-[#e5ebe5] pb-3 text-xs sm:text-sm font-bold tracking-[0.12em] uppercase overflow-x-auto whitespace-nowrap scrollbar-none px-2 sm:px-0">
            {(['description', 'specifications', 'ingredients', 'howToUse', 'reviews'] as const).map((tabKey) => {
              const isActive = activeTab === tabKey;
              const labels = {
                description: 'DESCRIPTION',
                specifications: 'SPECIFICATIONS & SHIPPING',
                ingredients: 'INGREDIENTS',
                howToUse: 'HOW TO USE',
                reviews: `REVIEWS (${reviews.length})`
              };

              return (
                <button
                  key={tabKey}
                  onClick={() => setActiveTab(tabKey)}
                  className={`pb-3 transition-colors relative cursor-pointer shrink-0 ${
                    isActive
                      ? 'text-[#1c3f24] font-bold'
                      : 'text-[#859c89] hover:text-[#1c3f24]'
                  }`}
                >
                  <span>{labels[tabKey]}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#24492d]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content Box */}
          <div className="py-8 max-w-3xl mx-auto text-xs sm:text-sm text-[#4d6652] leading-relaxed">
            
            {/* Description Tab */}
            {activeTab === 'description' && (
              <div className="space-y-4 animate-fadeIn">
                {product.description ? (
                  <p className="whitespace-pre-line text-[#35523b]">
                    {product.description}
                  </p>
                ) : (
                  <p className="text-[#859c89] italic">No description provided for this product.</p>
                )}
              </div>
            )}

            {/* Specifications & Shipping Tab */}
            {activeTab === 'specifications' && (
              <div className="space-y-6 animate-fadeIn">
                {/* Specifications Box */}
                <div className="p-5 rounded-xl bg-[#f7faf7] border border-[#e2eae2] space-y-4">
                  <h4 className="font-semibold text-[#1c3f24] text-sm flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#24492d]" />
                    Product Specifications
                  </h4>
                  {product.specifications ? (
                    <p className="text-sm text-[#1c3f24] leading-relaxed whitespace-pre-line">
                      {product.specifications}
                    </p>
                  ) : (
                    <p className="text-xs text-stone-500 italic">Standard botanical purity verified by Arboveya.</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 text-xs border-t border-[#e2eae2]">
                    <div>
                      <span className="text-stone-400 font-bold block uppercase text-[10px] mb-1">Categories:</span>
                      <div className="flex flex-wrap gap-1">
                        {categoryNames.map((c, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-white border border-[#d2e4d5] text-[#24492d] font-semibold text-[11px]">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                    {wellnessNeedNames.length > 0 && (
                      <div>
                        <span className="text-stone-400 font-bold block uppercase text-[10px] mb-1">Wellness Needs:</span>
                        <div className="flex flex-wrap gap-1">
                          {wellnessNeedNames.map((w, i) => (
                            <span key={i} className="px-2 py-0.5 rounded bg-white border border-[#f0debb] text-[#8a5d1b] font-semibold text-[11px]">
                              {w}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <span className="text-stone-400 font-bold block uppercase text-[10px]">Country of Origin:</span>
                      <span className="font-semibold text-[#1c3f24]">{product.countryOfOrigin || 'Sri Lanka'}</span>
                    </div>
                    {(product.expirationDate || product.expiryDate) && (
                      <div>
                        <span className="text-stone-400 font-bold block uppercase text-[10px]">Expiration Date:</span>
                        <span className="text-[#1c3f24] font-medium">{product.expirationDate || (product.expiryDate ? new Date(product.expiryDate).toLocaleDateString() : '')}</span>
                      </div>
                    )}
                    {product.whenToUse && (
                      <div>
                        <span className="text-stone-400 font-bold block uppercase text-[10px]">When To Use:</span>
                        <span className="text-[#24492d] font-semibold">{product.whenToUse}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Shipping Schedule & Return Policy Box */}
                <div className="p-5 rounded-xl bg-[#f7faf7] border border-[#e2eae2] space-y-4">
                  <h4 className="font-semibold text-[#1c3f24] text-sm flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#24492d]" />
                    Shipping &amp; Return Policy
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <span className="text-stone-400 font-bold block uppercase text-[10px] mb-2">Available Shipping Options:</span>
                      <div className={`grid gap-2.5 ${
                        availableShippingOptions.length === 1 
                          ? 'grid-cols-1' 
                          : availableShippingOptions.length === 2 
                          ? 'grid-cols-1 sm:grid-cols-2' 
                          : 'grid-cols-1 sm:grid-cols-3'
                      }`}>
                        {availableShippingOptions.map((opt, idx) => (
                          <div key={idx} className="p-3 bg-white rounded-lg border border-[#e0ede2] space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-[#1c3f24]">{opt.name}</span>
                              <span className={`text-[11px] font-bold ${opt.cost === 0 ? 'text-emerald-700' : 'text-[#1c3f24]'}`}>
                                {opt.cost === 0 ? 'FREE' : `$${opt.cost.toFixed(2)}`}
                              </span>
                            </div>
                            <p className="text-[10px] text-[#637d68]">Est: {opt.estimatedDeliveryTime}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                      <div>
                        <span className="text-stone-400 font-bold block uppercase text-[10px]">Handling &amp; Dispatch:</span>
                        <span className="text-[#1c3f24]">{product.handlingTime || 'Within 24-48 hours'}</span>
                      </div>
                    </div>
                  </div>

                  {product.returnPolicy && (
                    <div className="pt-2 border-t border-[#e2eae2] text-xs">
                      <span className="text-stone-400 font-bold block uppercase text-[10px] mb-1">Return Policy:</span>
                      <p className="text-stone-700 leading-relaxed">{product.returnPolicy}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Ingredients Tab */}
            {activeTab === 'ingredients' && (
              <div className="space-y-4 animate-fadeIn">
                <p className="font-semibold text-[#1c3f24]">Botanical Ingredients & Formula:</p>
                {product.ingredients ? (
                  <div className="p-5 rounded-xl bg-[#f7faf7] border border-[#e2eae2] space-y-3">
                    <p className="text-sm text-[#1c3f24] font-medium leading-relaxed whitespace-pre-line">
                      {product.ingredients}
                    </p>
                  </div>
                ) : (
                  <p className="text-[#859c89] italic">No ingredients specified for this product.</p>
                )}
              </div>
            )}

            {/* How To Use Tab */}
            {activeTab === 'howToUse' && (
              <div className="space-y-4 animate-fadeIn">
                {product.whenToUse && (
                  <div className="p-4 rounded-xl bg-[#ecf5ee] border border-[#bcdbc0] flex items-center gap-3 shadow-2xs">
                    <div className="w-8 h-8 rounded-lg bg-[#24492d] text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#24492d] tracking-wider block">When To Use / Suggested Timing</span>
                      <p className="text-sm font-bold text-[#1c3f24]">{product.whenToUse}</p>
                    </div>
                  </div>
                )}

                <p className="font-semibold text-[#1c3f24]">Recommended Daily Ritual &amp; Directions:</p>
                {product.howToUse ? (
                  <div className="p-5 rounded-xl bg-[#f7faf7] border border-[#e2eae2] space-y-3">
                    <p className="text-sm text-[#1c3f24] leading-relaxed whitespace-pre-line">
                      {product.howToUse}
                    </p>
                  </div>
                ) : (
                  <p className="text-[#859c89] italic">No usage instructions provided for this product.</p>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#e5ebe5]">
                  <div>
                    <h3 className="font-serif text-sm sm:text-base font-bold text-[#1c3f24]">
                      Customer Reviews & Experiences ({reviews.length})
                    </h3>
                  </div>
                </div>

                {reviews.length === 0 ? (
                  <div className="py-12 text-center text-stone-400 bg-[#fafcfa] rounded-2xl border border-stone-200/60 p-6">
                    <p className="text-sm font-medium text-stone-600">
                      No reviews
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 divide-y divide-[#f0f4f0]">
                    {reviews.map((rev, idx) => (
                      <div key={rev.id || idx} className="pt-4 first:pt-0 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs text-[#1c3f24]">{rev.authorName}</span>
                            {rev.verified && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-[#16a34a] font-semibold bg-[#ecf7ed] px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Verified Customer</span>
                              </span>
                            )}
                            {rev.orderId && (
                              <span className="inline-flex items-center text-[10px] text-stone-600 font-mono bg-stone-100 border border-stone-200 px-1.5 py-0.5 rounded">
                                Order #{rev.orderId}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#859c89]">{rev.date}</span>
                        </div>
                        <div className="flex items-center text-[#24492d]">
                          {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-[#24492d] text-[#24492d]" />
                          ))}
                        </div>
                        <p className="text-xs text-[#4d6652] leading-relaxed whitespace-pre-line">{rev.comment}</p>

                        {/* Customer Attached Review Photos */}
                        {rev.images && rev.images.length > 0 && (
                          <div className="pt-1.5 flex items-center gap-2 flex-wrap">
                            {rev.images.map((img, iIdx) => (
                              <button
                                key={iIdx}
                                type="button"
                                onClick={() => setLightboxImage(resolveBackendImageUrl(img))}
                                className="group relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-stone-200 bg-stone-100 cursor-zoom-in hover:border-[#24492d] hover:shadow-md transition"
                                title="Click to enlarge photo"
                              >
                                <Image
                                  src={resolveBackendImageUrl(img)}
                                  alt={`Review photo ${iIdx + 1}`}
                                  fill
                                  unoptimized
                                  className="object-cover group-hover:scale-105 transition-transform duration-200"
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                  <Eye className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Write a Review Section */}
                {user ? (
                  <div className="mt-8 pt-6 border-t border-[#e5ebe5]">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-serif text-sm font-bold text-[#1c3f24] flex items-center gap-1.5">
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span>Write a Customer Review</span>
                      </h4>
                      <span className="text-[11px] text-stone-500">
                        Share your authentic botanical remedy experience
                      </span>
                    </div>

                    {reviewSuccessMsg && (
                      <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-fadeIn">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{reviewSuccessMsg}</span>
                      </div>
                    )}

                    <form onSubmit={handleAddReview} className="space-y-4 bg-[#fbfdfb] p-5 rounded-2xl border border-[#e2eae2] shadow-2xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                            Your Rating *
                          </label>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setNewReviewRating(star)}
                                className="p-1 -ml-1 text-amber-500 hover:scale-110 transition-transform cursor-pointer"
                              >
                                <Star
                                  className={`w-5 h-5 ${
                                    star <= newReviewRating
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-stone-300'
                                  }`}
                                />
                              </button>
                            ))}
                            <span className="text-xs font-bold text-stone-700 ml-1.5">
                              {newReviewRating} / 5 Stars
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1 sm:w-1/2">
                          <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                            Your Name *
                          </label>
                          <input
                            type="text"
                            value={newReviewAuthor}
                            onChange={(e) => setNewReviewAuthor(e.target.value)}
                            placeholder="Your name or nickname"
                            required
                            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#24492d]/20 focus:border-[#24492d]"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                          Review Feedback & Experience *
                        </label>
                        <textarea
                          value={newReviewComment}
                          onChange={(e) => setNewReviewComment(e.target.value)}
                          placeholder="How did this botanical remedy feel or work for you? Share details about quality, aroma, flavor, or wellness effects..."
                          rows={3}
                          required
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#24492d]/20 focus:border-[#24492d] resize-none"
                        />
                      </div>

                      {/* Photo Upload: Drag & Drop or Upload from Device (Unlimited Photos) */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between flex-wrap gap-1">
                          <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                            Add Product Photos (Optional)
                          </label>
                        </div>

                        <div
                          onDragOver={(e) => { e.preventDefault(); setReviewDragActive(true); }}
                          onDragLeave={(e) => { e.preventDefault(); setReviewDragActive(false); }}
                          onDrop={handleReviewDrop}
                          className={`p-4 rounded-xl border-2 border-dashed transition-all text-center flex flex-col items-center justify-center gap-2 ${
                            reviewDragActive 
                              ? 'border-[#24492d] bg-emerald-50/80 scale-[1.01]' 
                              : 'border-stone-300 hover:border-[#24492d]/60 bg-stone-50/50'
                          }`}
                        >
                          <input
                            ref={reviewFileInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files) handleReviewFilesSelected(e.target.files);
                              e.target.value = '';
                            }}
                          />

                          <div className="w-10 h-10 rounded-full bg-emerald-100/70 text-[#24492d] flex items-center justify-center">
                            {isUploadingReviewImages ? (
                              <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                              <Upload className="w-5 h-5" />
                            )}
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-stone-800">
                              {isUploadingReviewImages ? 'Uploading photos...' : 'Drag & drop photos here, or'}
                            </p>
                            <button
                              type="button"
                              disabled={isUploadingReviewImages}
                              onClick={() => reviewFileInputRef.current?.click()}
                              className="mt-1 text-xs font-bold text-[#24492d] hover:underline cursor-pointer inline-flex items-center gap-1"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Browse from device</span>
                            </button>
                          </div>
                          <p className="text-[10px] text-stone-400">
                            Supports PNG, JPG, JPEG, WEBP · Add any number of photos
                          </p>
                        </div>

                        {/* Uploaded Photo Thumbnails Preview */}
                        {reviewImages.length > 0 && (
                          <div className="pt-2">
                            <span className="text-[11px] font-bold text-stone-600 block mb-1.5">
                              Attached Photos ({reviewImages.length}):
                            </span>
                            <div className="flex items-center gap-2.5 flex-wrap">
                              {reviewImages.map((imgUrl, imgIdx) => (
                                <div key={imgIdx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-stone-200 bg-stone-100 group shadow-2xs">
                                  <Image
                                    src={resolveBackendImageUrl(imgUrl)}
                                    alt={`Attached review photo ${imgIdx + 1}`}
                                    fill
                                    sizes="64px"
                                    className="object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setReviewImages(prev => prev.filter((_, i) => i !== imgIdx))}
                                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 hover:bg-rose-600 text-white flex items-center justify-center transition cursor-pointer"
                                    title="Remove photo"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="submit"
                          disabled={submittingReview || isUploadingReviewImages}
                          className="px-6 py-2.5 rounded-xl bg-[#24492d] hover:bg-[#1a3821] text-white text-xs font-bold uppercase tracking-wider shadow-sm disabled:opacity-50 cursor-pointer transition-colors flex items-center gap-2"
                        >
                          {submittingReview ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Submitting Review...</span>
                            </>
                          ) : (
                            <span>Submit Review Live</span>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <div className="mt-8 pt-6 border-t border-[#e5ebe5]">
                    <div className="p-4 rounded-xl bg-[#f8faf8] border border-[#e2eae2] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                      <div className="flex items-center gap-2.5">
                        <Lock className="w-4 h-4 text-[#4a6b51] shrink-0" />
                        <div>
                          <p className="text-xs font-semibold text-[#1c3f24]">
                            Reviews are available for registered customers
                          </p>
                          <p className="text-[11px] text-[#637d68]">
                            Please sign in or create an account to share your photos and remedy experience.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          href="/login"
                          className="px-3.5 py-1.5 rounded-lg bg-[#24492d] hover:bg-[#1a3821] text-white text-[11px] font-bold uppercase tracking-wider transition-colors"
                        >
                          Sign In
                        </Link>
                        <Link
                          href="/register"
                          className="px-3.5 py-1.5 rounded-lg border border-[#24492d] text-[#24492d] hover:bg-[#edf5ee] text-[11px] font-bold uppercase tracking-wider transition-colors"
                        >
                          Register
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* ================= YOU MAY ALSO LIKE SECTION (Matches Screenshot 2) ================= */}
        <div className="mt-16 sm:mt-24 border-t border-[#e5ebe5] pt-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[0.1em] text-[#1c3f24] uppercase">
              YOU MAY ALSO LIKE
            </h2>
            <Link
              href={localizePath('/shop', locale)}
              className="text-xs font-bold text-[#24492d] hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {relatedProducts.map((rel) => {
              const hasRelReviews = (rel.reviewCount ?? 0) > 0;
              const relRating = hasRelReviews ? Math.round(rel.averageRating ?? rel.rating ?? 0) : 0;
              const relLowestVariant = rel.variants && rel.variants.length > 0
                ? [...rel.variants].sort((a, b) => a.price - b.price)[0]
                : undefined;
              const relDisplayPrice = relLowestVariant ? relLowestVariant.price : rel.price;
              const relDisplayWeight = relLowestVariant ? relLowestVariant.weight : rel.weight;

              return (
                <Link
                  key={rel.id}
                  href={localizePath(`/shop/${rel.id}`, locale)}
                  className="group flex flex-col justify-between"
                >
                  <div className="relative w-full aspect-[4/5] rounded-xl overflow-hidden bg-[#f4f7f4] border border-[#e4ece4] mb-3 group-hover:border-[#24492d]/40 transition-all">
                    {rel.imageUrl ? (
                      <Image
                        src={resolveBackendImageUrl(rel.imageUrl, '/images/herbal-detox-tea.jpg')}
                        alt={rel.name}
                        fill
                        sizes="250px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#75947b]">
                        <Leaf className="w-8 h-8" />
                      </div>
                    )}
                    {rel.isBestSeller && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase bg-[#24492d] text-white shadow-sm">
                        Best Seller
                      </span>
                    )}
                  </div>
                  <h4 className="font-serif text-sm font-bold text-[#1c3f24] group-hover:text-[#2c5c36] transition-colors line-clamp-1">
                    {rel.name}
                  </h4>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <p className="text-xs font-bold text-[#1c3f24]">
                      ${Number(relDisplayPrice).toFixed(2)}
                    </p>
                    {relDisplayWeight && (
                      <span className="text-[10px] font-semibold text-[#24492d] bg-[#edf5ee] border border-[#d2e4d5] px-1.5 py-0.5 rounded">
                        {relDisplayWeight}
                      </span>
                    )}
                    {rel.variants && rel.variants.length > 1 && (
                      <span className="text-[10px] text-[#6b8570]">({rel.variants.length} options)</span>
                    )}
                  </div>
                  <div className="flex items-center text-[#24492d] mt-1 gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < relRating
                            ? 'fill-[#24492d] text-[#24492d]'
                            : 'text-[#d6dfd7]'
                        }`}
                      />
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

      </div>

      {/* Quick Buy Now Modal */}
      {buyNowModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="relative w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl border border-[#dbe6dc] text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#edf6ef] text-[#24492d] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#1c3f24]">Instant Botanical Checkout</h3>
            <p className="text-xs text-[#526a57]">
              Proceed to checkout {quantity}x <span className="font-bold text-[#1c3f24]">{product.name}</span>
              {selectedVariant && ` (${selectedVariant.weight})`} for ${ (Number(selectedVariant?.price ?? product.price) * quantity).toFixed(2)} USD.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setBuyNowModal(false)}
                className="px-4 py-2 rounded-lg border border-[#ccdacc] text-xs font-semibold text-[#4d6b53] hover:bg-[#f2f6f3]"
              >
                Continue Shopping
              </button>
              <Link
                href="/cart"
                className="px-5 py-2 rounded-lg bg-[#24492d] hover:bg-[#1a3821] text-white text-xs font-bold uppercase tracking-wider shadow-sm"
              >
                Go to Cart
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ================= CONTACT SELLER MODAL ================= */}
      {contactSellerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl border border-[#dbe6dc] space-y-4">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#e5ebe5]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#edf5ee] flex items-center justify-center text-[#24492d]">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#1c3f24] leading-tight">
                    Contact Seller
                  </h3>
                  <span className="text-[11px] text-[#52785a]">
                    Ask a question about this item before purchasing
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setContactSellerModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Product Summary Preview Card */}
            <div className="p-3 rounded-xl bg-[#f7faf7] border border-[#dbe6dc] flex items-center gap-3">
              {product.imageUrl && (
                <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-white border border-[#d2ded3] flex-shrink-0">
                  <Image
                    src={resolveBackendImageUrl(product.imageUrl)}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-xs text-[#1c3f24] truncate">{product.name}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs font-extrabold text-[#24492d]">
                    ${Number(product.price).toFixed(2)} USD
                  </span>
                  {product.sellerName && (
                    <span className="text-[10px] text-stone-500">Seller: {product.sellerName}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Error Message if any */}
            {contactSellerError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                <span>{contactSellerError}</span>
              </div>
            )}

            {/* Question Input Form */}
            <form onSubmit={handleSubmitContactSeller} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1c3f24] mb-1.5">
                  Your Message or Question
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={4000}
                  placeholder="e.g. Hello, do you offer shipping to Canada? What is the estimated delivery time?"
                  value={contactSellerMessage}
                  onChange={(e) => setContactSellerMessage(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#cfded0] text-xs sm:text-sm text-[#1c3f24] placeholder-[#8ea894] focus:outline-none focus:ring-2 focus:ring-[#24492d] resize-none"
                />
                <div className="flex items-center justify-between text-[10px] text-stone-500 mt-1">
                  <span>Sellers typically reply within 24 hours.</span>
                  <span>{contactSellerMessage.length} / 4000</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#e5ebe5]">
                <button
                  type="button"
                  onClick={() => setContactSellerModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={contactSellerLoading || !contactSellerMessage.trim()}
                  className="px-5 py-2.5 rounded-xl bg-[#24492d] hover:bg-[#1a3821] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
                >
                  {contactSellerLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Send Question</span>
                    </>
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* LIGHTBOX FOR REVIEW PHOTOS */}
      {lightboxImage && (
        <div 
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 cursor-zoom-out animate-fadeIn"
        >
          <div className="relative max-w-4xl max-h-[90vh] w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute -top-12 right-0 p-2 rounded-full bg-white/20 hover:bg-white/40 text-white transition cursor-pointer"
              title="Close"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={lightboxImage}
              alt="Enlarged remedy review photo"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-white/10"
            />
          </div>
        </div>
      )}

    </div>
  );
}
