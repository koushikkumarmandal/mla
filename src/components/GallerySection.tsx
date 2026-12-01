import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Pause,
  Play,
  X,
} from 'lucide-react';
import {
  GALLERY_ITEMS,
  GalleryCategory,
  GalleryItem,
} from '@/src/data/constituencyData';
import { useOfficialMedia } from '@/src/context/OfficialMediaContext';
import { QualityMode } from '@/src/utils/webgl';
import { ResilientImage } from './ResilientImage';

const SpatialGalleryCanvas = React.lazy(
  () => import('./three/SpatialGalleryCanvas')
);

const CATEGORIES: GalleryCategory[] = [
  'All',
  'Leadership',
  'Community',
  'Heritage',
];

interface GallerySectionProps {
  qualityMode: QualityMode;
}

export const GallerySection: React.FC<GallerySectionProps> = ({ qualityMode }) => {
  const { photos } = useOfficialMedia();
  const [category, setCategory] = useState<GalleryCategory>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [reelPlaying, setReelPlaying] = useState(false);
  const [reelProgress, setReelProgress] = useState(0);
  const [shouldLoad3D, setShouldLoad3D] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const hydratedItems = useMemo(
    () =>
      GALLERY_ITEMS.map((item) => ({
        ...item,
        image: item.photoSlot ? photos[item.photoSlot] : item.image,
      })),
    [photos]
  );

  const filteredItems = useMemo(() => {
    if (category === 'All') return hydratedItems;
    return hydratedItems.filter((item) => item.category === category);
  }, [category, hydratedItems]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filteredItems.length - 1));
  const currentItem = filteredItems[safeIndex] || hydratedItems[0];

  // Lazy-load 3D gallery canvas when near viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '350px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Reset active index on category switch
  const handleCategoryChange = (next: GalleryCategory) => {
    setCategory(next);
    setActiveIndex(0);
  };

  // Simulated documentary reel playback scrubber inside Lightbox for video entries
  useEffect(() => {
    if (!lightboxItem || !reelPlaying) return;
    const interval = window.setInterval(() => {
      setReelProgress((prev) => (prev >= 100 ? 0 : prev + 1.2));
    }, 150);
    return () => window.clearInterval(interval);
  }, [lightboxItem, reelPlaying]);

  // Keyboard navigation in Lightbox
  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
        setReelPlaying(false);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (safeIndex + 1) % filteredItems.length;
        setActiveIndex(nextIdx);
        setLightboxItem(filteredItems[nextIdx]);
        setReelProgress(0);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx = (safeIndex - 1 + filteredItems.length) % filteredItems.length;
        setActiveIndex(prevIdx);
        setLightboxItem(filteredItems[prevIdx]);
        setReelProgress(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem, safeIndex, filteredItems]);

  const handleStep = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + filteredItems.length) % filteredItems.length);
  };

  const openLightbox = (item: GalleryItem) => {
    setLightboxItem(item);
    setReelProgress(0);
    setReelPlaying(item.mediaType === 'Documentary Reel');
  };

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-5 sm:px-8"
    >
      <div className="max-w-[1380px] mx-auto">
        {/* Header & Category Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs sm:text-sm text-[#D4A853] tracking-wide mb-3">
              05. 3D Spatial Image &amp; Documentary Gallery
            </p>
            <h2
              className="font-display font-medium text-[#F5F3EE] leading-[1.02] tracking-tight"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)' }}
            >
              Goghat Assembly in Field &amp; Frame
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Gallery category filter"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#101015] border border-white/10 rounded-sm self-start lg:self-end"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap min-h-[38px] ${
                  category === cat
                    ? 'bg-[#D4A853] text-[#070709]'
                    : 'text-[#9A9891] hover:text-[#F5F3EE]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 3D Orbital Spatial Stage (Lazy-loaded, with clean fallback in Lite mode) */}
        <div className="surface-panel rounded-sm overflow-hidden">
          {qualityMode !== 'lite' && shouldLoad3D ? (
            <Suspense
              fallback={
                <div className="h-[440px] flex flex-col items-center justify-center text-xs text-[#9A9891] gap-3">
                  <div className="w-8 h-8 rounded-full border border-[#D4A853]/30 border-t-[#D4A853] animate-spin" />
                  <span>Preparing 3D Spatial Gallery…</span>
                </div>
              }
            >
              <SpatialGalleryCanvas
                items={filteredItems}
                activeIndex={safeIndex}
                onSelectIndex={setActiveIndex}
                onOpenLightbox={openLightbox}
              />
            </Suspense>
          ) : (
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              {filteredItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    openLightbox(item);
                  }}
                  className={`group text-left rounded-sm overflow-hidden border transition-colors ${
                    idx === safeIndex
                      ? 'border-[#D4A853] bg-[#16140F]'
                      : 'border-white/10 bg-[#0D0D12] hover:border-[#D4A853]/50'
                  }`}
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <ResilientImage
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <div className="text-xs text-[#9A9891]">
                      {item.category} · {item.date}
                    </div>
                    <div className="font-display text-lg text-[#F5F3EE] mt-1">
                      {item.title}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Active Frame Caption & Spatial Controls Footer */}
          <div className="border-t border-white/10 bg-[#0B0B0F] px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9A9891]">
                <span className="font-mono tabular-nums text-[#E8C57B]">
                  0{safeIndex + 1} / 0{filteredItems.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentItem.category}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {currentItem.mediaType}
                  {currentItem.duration ? ` (${currentItem.duration})` : ''}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentItem.date}</span>
              </div>
              <h3 className="font-display text-2xl text-[#F5F3EE] mt-1.5">
                {currentItem.title}
              </h3>
              <p className="text-sm text-[#B8B4AC] mt-1 leading-relaxed">
                {currentItem.caption}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous gallery item"
                className="w-10 h-10 flex items-center justify-center border border-white/15 hover:border-[#D4A853] text-[#F5F3EE] rounded-sm transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next gallery item"
                className="w-10 h-10 flex items-center justify-center border border-white/15 hover:border-[#D4A853] text-[#F5F3EE] rounded-sm transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => openLightbox(currentItem)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#070709] bg-[#D4A853] hover:bg-[#E8C57B] rounded-sm transition-colors whitespace-nowrap min-h-[40px]"
              >
                {currentItem.mediaType === 'Documentary Reel' ? (
                  <>
                    <Film className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Watch Reel</span>
                  </>
                ) : (
                  <>
                    <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Inspect Full-Screen</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Screen High-Resolution Lightbox & Documentary Reel Viewer */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#050507]/96 flex flex-col justify-between p-5 sm:p-8"
          >
            <div className="max-w-[1380px] w-full mx-auto flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="text-xs text-[#9A9891] flex flex-wrap items-center gap-x-2.5">
                <span className="text-[#E8C57B] font-medium">
                  {lightboxItem.mediaType}
                </span>
                <span aria-hidden="true">·</span>
                <span>{lightboxItem.location}</span>
                <span aria-hidden="true">·</span>
                <span>{lightboxItem.date}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLightboxItem(null);
                  setReelPlaying(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F5F3EE] border border-white/15 hover:border-[#D4A853] rounded-sm transition-colors min-h-[40px]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <div className="max-w-5xl w-full mx-auto my-6 flex-1 flex flex-col items-center justify-center min-h-0">
              <div className="relative w-full max-h-[65vh] aspect-[16/10] rounded-sm overflow-hidden border border-[#D4A853]/30 bg-[#0A0A0E]">
                <ResilientImage
                  src={lightboxItem.image}
                  alt={lightboxItem.title}
                  className={`w-full h-full object-cover transition-transform duration-[4000ms] ease-out ${
                    reelPlaying ? 'scale-105' : 'scale-100'
                  }`}
                />
                {lightboxItem.mediaType === 'Documentary Reel' && (
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setReelPlaying((p) => !p)}
                        aria-label={reelPlaying ? 'Pause documentary reel' : 'Play documentary reel'}
                        className="w-10 h-10 rounded-full bg-[#D4A853] text-[#070709] flex items-center justify-center hover:bg-[#E8C57B] transition-colors shrink-0"
                      >
                        {reelPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4 ml-0.5" />
                        )}
                      </button>
                      <div className="flex-1">
                        <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#E8C57B] transition-all duration-150"
                            style={{ width: `${reelProgress}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#D8D5CD] mt-1.5">
                          <span>Documentary Field Dispatch</span>
                          <span>{lightboxItem.duration}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="w-full mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl text-[#F5F3EE]">
                    {lightboxItem.title}
                  </h3>
                  <p className="text-sm text-[#B8B4AC] mt-1 max-w-2xl">
                    {lightboxItem.caption}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const prevIdx =
                        (safeIndex - 1 + filteredItems.length) % filteredItems.length;
                      setActiveIndex(prevIdx);
                      setLightboxItem(filteredItems[prevIdx]);
                      setReelProgress(0);
                    }}
                    className="px-3.5 py-2 text-xs text-[#F5F3EE] border border-white/15 hover:border-[#D4A853] rounded-sm transition-colors min-h-[40px]"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (safeIndex + 1) % filteredItems.length;
                      setActiveIndex(nextIdx);
                      setLightboxItem(filteredItems[nextIdx]);
                      setReelProgress(0);
                    }}
                    className="px-3.5 py-2 text-xs text-[#F5F3EE] border border-white/15 hover:border-[#D4A853] rounded-sm transition-colors min-h-[40px]"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
