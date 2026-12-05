import React, { useState, useRef } from 'react';
import {
  RefreshCw,
  MoreHorizontal,
  ArrowRight,
  Check,
  Heart,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Tag,
} from 'lucide-react';
import { uploadImagesToCloud } from '../utils/uploadImage';

/**
 * ProductCard Component
 * Matches the Products catalog card format (category tag, serif title + right-aligned price,
 * craft metadata pill) while supporting multi-photo horizontal scroll & seller "+ Photo" upload.
 */
function ProductCard({ t, craft, syncingId, onSync, onToggleStar, onAddPhotos }) {
  const galleryRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const images = craft.images && craft.images.length > 0 ? craft.images : [craft.imageUrl];
  const categoryLabel = (craft.category || 'Ceramics').toUpperCase();

  const handleScroll = () => {
    const el = galleryRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setActiveIndex(idx);
  };

  const scrollToImage = (idx) => {
    const el = galleryRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(idx, images.length - 1));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    setActiveIndex(clamped);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !onAddPhotos) return;
    setIsUploading(true);
    try {
      const urls = await uploadImagesToCloud(files);
      if (urls.length > 0) {
        onAddPhotos(craft.id, urls);
        setTimeout(() => scrollToImage(images.length), 100);
      }
    } catch (err) {
      console.error('Photo upload error:', err);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <article className="group bg-[#FDFBF7] rounded-2xl overflow-hidden border border-[#EAE0D0] shadow-[0_4px_16px_rgba(140,88,48,0.05)] hover:shadow-warm-md hover:border-secondary/40 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Scrollable Multi-Image Container (4:3 aspect ratio matching Products page) */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-artisan-surface">
          <div
            ref={galleryRef}
            onScroll={handleScroll}
            className="flex w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
          >
            {images.map((imgUrl, idx) => (
              <img
                key={`${craft.id}-img-${idx}`}
                src={imgUrl}
                alt={`${craft.name} (${idx + 1}/${images.length})`}
                className="w-full h-full object-cover object-center shrink-0 snap-center animate-ken-burns group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
            ))}
          </div>

          {/* Left / Right Scroll Arrows when multiple images exist */}
          {images.length > 1 && activeIndex > 0 && (
            <button
              type="button"
              onClick={() => scrollToImage(activeIndex - 1)}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-sm transition-colors z-10"
              title="Previous photo"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {images.length > 1 && activeIndex < images.length - 1 && (
            <button
              type="button"
              onClick={() => scrollToImage(activeIndex + 1)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-sm transition-colors z-10"
              title="Scroll right for more photos"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

          {/* Top Left: Stock Status Badge matching Products page */}
          <div className="absolute top-3 left-3 z-10">
            {craft.isLowStock || craft.stockCount <= 2 ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border shadow-sm backdrop-blur-sm bg-status-lowStock-bg text-status-lowStock-text border-status-lowStock-border">
                {t.lowStock || 'Only'} {craft.stockCount} {t.left || 'left'}
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border shadow-sm backdrop-blur-sm bg-status-inStock-bg text-status-inStock-text border-status-inStock-border">
                {craft.stockCount} {t.inStock || 'in stock'}
              </span>
            )}
          </div>

          {/* Top Right: + Photo & Heart Favorite Button */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
            {onAddPhotos && (
              <label
                className="cursor-pointer inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-white/95 hover:bg-white text-primary text-[11px] font-semibold shadow-sm backdrop-blur-sm transition-colors"
                title="Add more photos of this product"
              >
                <ImagePlus className="w-3.5 h-3.5 text-secondary" />
                <span>{isUploading ? 'Uploading...' : '+ Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={isUploading}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            )}

            {onToggleStar && (
              <button
                type="button"
                onClick={() => onToggleStar(craft.id)}
                className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md shadow-sm transition-transform active:scale-90 ${
                  craft.isStarred
                    ? 'bg-white text-secondary'
                    : 'bg-black/30 hover:bg-black/50 text-white'
                }`}
                title={craft.isStarred ? 'Unstar product' : 'Star product'}
              >
                <Heart className={`w-4 h-4 ${craft.isStarred ? 'fill-secondary' : ''}`} />
              </button>
            )}
          </div>

          {/* Dot Indicators when multiple images exist */}
          {images.length > 1 && (
            <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 bg-black/35 backdrop-blur-sm px-2 py-1 rounded-full">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToImage(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/55'
                  }`}
                  aria-label={`View photo ${idx + 1}`}
                />
              ))}
            </div>
          )}

          {/* Subtle Bottom Image Gradient */}
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
        </div>

        {/* Card Content Area matching Products page */}
        <div className="p-4 sm:p-5">
          {/* Category & Tag in Small Caps */}
          <div className="text-[11px] uppercase tracking-wider font-bold text-secondary mb-1.5">
            <span className="truncate">{categoryLabel} • HAND-CRAFTED</span>
          </div>

          {/* Title (Serif) & Retail Price side-by-side */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <h4 className="font-serif font-bold text-lg sm:text-xl text-primary leading-snug line-clamp-2 group-hover:text-secondary transition-colors">
              {craft.name}
            </h4>
            <div className="text-right shrink-0">
              <span className="block font-serif font-bold text-lg sm:text-xl text-primary">
                ₹{Number(craft.price).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Craft Metadata Pill */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-artisan-bg border border-artisan-border text-[11px] font-medium text-neutral-muted max-w-full">
            <Tag className="w-3 h-3 text-secondary shrink-0" />
            <span className="truncate">{craft.craftSpecs}</span>
          </div>
        </div>
      </div>

      {/* Card Footer: Sales Velocity & Action Buttons */}
      <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-artisan-border/60 flex items-center justify-between text-xs text-neutral-muted">
        <span className="font-medium text-neutral">
          {craft.soldCount} {t.soldThisWeek || 'sold this week'}
        </span>

        {craft.hasSync ? (
          <button
            onClick={() => onSync(craft.id)}
            className="p-1.5 rounded-full hover:bg-artisan-bg text-neutral-muted hover:text-primary transition-colors"
            title="Sync inventory & sales across channels"
          >
            {syncingId === craft.id ? (
              <Check className="w-4 h-4 text-emerald-600 animate-bounce" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
          </button>
        ) : (
          <button
            className="p-1.5 rounded-full hover:bg-artisan-bg text-neutral-muted hover:text-primary transition-colors"
            title="More actions"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        )}
      </div>
    </article>
  );
}

/**
 * WorkbenchFocus Component
 * Shows Product Overview items on the Dashboard in the same card format as the Products page.
 */
export default function WorkbenchFocus({
  t = {},
  items,
  onSyncItem,
  onOpenAllItems,
  onToggleStar,
  onAddPhotos,
}) {
  const [syncingId, setSyncingId] = useState(null);

  const handleSync = (id) => {
    setSyncingId(id);
    if (onSyncItem) onSyncItem(id);
    setTimeout(() => setSyncingId(null), 1200);
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      
      {/* Section Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <h3 className="text-xl sm:text-2xl font-serif font-semibold text-[#1F2429] whitespace-nowrap">
            {t.productOverview || 'Product Overview'}
          </h3>
          <div className="hidden sm:block h-px bg-[#E6DFD3] flex-1 max-w-[140px]" />
        </div>

        <button
          onClick={onOpenAllItems}
          className="text-xs sm:text-sm font-medium text-[#7B776F] hover:text-[#A8422B] transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <span>{t.allItems || 'All 24 items'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Grid of Product Cards */}
      {items.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 border border-[#EFE9DE] text-center text-sm text-[#7B776F]">
          No matching products found. Try clearing your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {items.map((craft) => (
            <ProductCard
              key={craft.id}
              t={t}
              craft={craft}
              syncingId={syncingId}
              onSync={handleSync}
              onToggleStar={onToggleStar}
              onAddPhotos={onAddPhotos}
            />
          ))}
        </div>
      )}

    </div>
  );
}
