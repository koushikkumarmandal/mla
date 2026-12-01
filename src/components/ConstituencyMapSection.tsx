import React, { Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import {
  CONSTITUENCY_LANDMARKS,
  ConstituencyLandmark,
  MapLandmarkCategory,
} from '@/src/data/constituencyData';
import { QualityMode } from '@/src/utils/webgl';
import { ResilientImage } from './ResilientImage';

const ConstituencyMapCanvas = React.lazy(
  () => import('./three/ConstituencyMapCanvas')
);

const MAP_CATEGORIES: ('All' | MapLandmarkCategory)[] = [
  'All',
  'Healthcare',
  'Education',
  'Infrastructure',
  'Heritage',
];

interface ConstituencyMapSectionProps {
  qualityMode: QualityMode;
}

export const ConstituencyMapSection: React.FC<ConstituencyMapSectionProps> = ({
  qualityMode,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | MapLandmarkCategory>('All');
  const [selectedLandmark, setSelectedLandmark] = useState<ConstituencyLandmark>(
    CONSTITUENCY_LANDMARKS[0]
  );
  const [dockExpanded, setDockExpanded] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [shouldLoad3D, setShouldLoad3D] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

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

  const visibleLandmarks =
    activeCategory === 'All'
      ? CONSTITUENCY_LANDMARKS
      : CONSTITUENCY_LANDMARKS.filter((l) => l.category === activeCategory);

  const handleCategoryChange = (cat: 'All' | MapLandmarkCategory) => {
    setActiveCategory(cat);
    if (cat !== 'All' && selectedLandmark.category !== cat) {
      const firstMatch = CONSTITUENCY_LANDMARKS.find((l) => l.category === cat);
      if (firstMatch) setSelectedLandmark(firstMatch);
    }
  };

  return (
    <section
      id="constituency"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-5 sm:px-8"
    >
      <div className="max-w-[1380px] mx-auto">
        {/* Section Intro */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs sm:text-sm text-[#D4A853] tracking-wide mb-3">
              06. Interactive 3D Isometric Constituency Map
            </p>
            <h2
              className="font-display font-medium text-[#F5F3EE] leading-[1.02] tracking-tight"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)' }}
            >
              201 Goghat (SC) · Kamarpukur to Badanganj
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#B8B4AC] max-w-md leading-relaxed">
            Click any 3D architectural landmark across Goghat I &amp; II — from Kamarpukur Ramakrishna Math and Garh Mandaran Fort to Goghat Railway Station (GOGT) and Dwarakeswar basin — to inspect verified coordinates and works.
          </p>
        </div>

        {/* Full-Width 3D Isometric Viewport with Collapsible Bottom Dock (Zero Mid-Screen Occlusion) */}
        <div className="relative rounded-sm overflow-hidden border border-[#D4A853]/25 bg-[#080A0D]">
          {/* Discreet Top-Left Geographic Compass Marker */}
          <div className="pointer-events-none absolute top-4 left-4 z-10 px-3.5 py-2 bg-[#080A0D]/88 border border-white/10 rounded-sm flex items-center gap-2.5 text-xs text-[#D8D5CD]">
            <Compass className="w-3.5 h-3.5 text-[#D4A853]" aria-hidden="true" />
            <span>201 Goghat (SC) · Hooghly, West Bengal</span>
            <span aria-hidden="true" className="text-[#9A9891]">·</span>
            <span className="font-mono tabular-nums text-[#E8C57B]">
              22°53′54″N, 87°42′28″E
            </span>
          </div>

          {/* 3D Isometric Canvas Container */}
          <div className="w-full h-[540px] sm:h-[640px] relative">
            {qualityMode !== 'lite' && shouldLoad3D ? (
              <Suspense
                fallback={
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-xs text-[#9A9891]">
                    <div className="w-8 h-8 rounded-full border border-[#D4A853]/30 border-t-[#D4A853] animate-spin" />
                    <span>Loading 3D Isometric Map of 201 Goghat…</span>
                  </div>
                }
              >
                <ConstituencyMapCanvas
                  landmarks={CONSTITUENCY_LANDMARKS}
                  activeCategory={activeCategory}
                  selectedLandmark={selectedLandmark}
                  onSelectLandmark={(lm) => {
                    setSelectedLandmark(lm);
                    setDockExpanded(true);
                  }}
                  resetTrigger={resetTrigger}
                />
              </Suspense>
            ) : (
              <div className="w-full h-full p-6 pt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto">
                {visibleLandmarks.map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => setSelectedLandmark(lm)}
                    className={`text-left p-5 rounded-sm border transition-colors ${
                      selectedLandmark.id === lm.id
                        ? 'bg-[#171510] border-[#D4A853]'
                        : 'bg-[#0E1016] border-white/10 hover:border-[#D4A853]/50'
                    }`}
                  >
                    <div className="text-xs text-[#D4A853]">{lm.category}</div>
                    <div className="font-display text-xl text-[#F5F3EE] mt-1">{lm.name}</div>
                    <div className="font-mono tabular-nums text-[11px] text-[#9A9891] mt-1">
                      {lm.coordinates}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Unified Collapsible Bottom Control Dock (Zero Backdrop-Filter over WebGL) */}
          <div className="relative z-20 border-t border-white/10 bg-[#0A0B0F]">
            {/* Compact Top Control Bar of Dock */}
            <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06]">
              {/* Layer Filter Controls */}
              <div className="flex flex-wrap items-center gap-1.5">
                {MAP_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap min-h-[34px] ${
                      activeCategory === cat
                        ? 'bg-[#D4A853] text-[#070709]'
                        : 'bg-[#13151C] text-[#9A9891] hover:text-[#F5F3EE]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Camera Reset & Collapse/Expand Toggle */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setResetTrigger((n) => n + 1)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#D8D5CD] bg-[#13151C] hover:border-[#D4A853]/50 border border-white/10 rounded-sm transition-colors whitespace-nowrap min-h-[34px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDockExpanded((e) => !e)}
                  aria-expanded={dockExpanded}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#E8C57B] bg-[#171510] border border-[#D4A853]/35 rounded-sm transition-colors whitespace-nowrap min-h-[34px]"
                >
                  {dockExpanded ? (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hide Inspector</span>
                    </>
                  ) : (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Show Inspector</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Collapsible Landmark Quick-Selector & Verified Project Details */}
            <AnimatePresence initial={false}>
              {dockExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    {/* Landmark Selector Strip */}
                    <div className="lg:col-span-4 space-y-1.5 max-h-[210px] overflow-y-auto pr-1">
                      {visibleLandmarks.map((lm) => {
                        const isSelected = lm.id === selectedLandmark.id;
                        return (
                          <button
                            key={lm.id}
                            type="button"
                            onClick={() => setSelectedLandmark(lm)}
                            className={`w-full text-left px-3.5 py-2.5 rounded-sm border transition-colors flex items-center justify-between gap-3 ${
                              isSelected
                                ? 'bg-[#171510] border-[#D4A853]/70 text-[#F5F3EE]'
                                : 'bg-[#0E1015] border-white/[0.06] text-[#B8B4AC] hover:border-white/20 hover:text-[#F5F3EE]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium truncate">
                                {lm.name}
                              </div>
                              <div className="text-[11px] text-[#9A9891] truncate">
                                {lm.ward} · {lm.category}
                              </div>
                            </div>
                            <span className="font-mono tabular-nums text-[11px] text-[#D4A853] shrink-0">
                              {lm.budget}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Selected Landmark Verified Card */}
                    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch bg-[#0E1015] border border-white/10 rounded-sm overflow-hidden">
                      <div className="sm:col-span-5 min-h-[175px]">
                        <ResilientImage
                          src={selectedLandmark.image}
                          alt={selectedLandmark.name}
                          fallbackTitle={selectedLandmark.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="sm:col-span-7 p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#9A9891]">
                            <span className="text-[#D4A853] font-medium">
                              {selectedLandmark.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{selectedLandmark.ward}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#F5F3EE]">{selectedLandmark.completion}</span>
                          </div>
                          <h3 className="font-display text-2xl text-[#F5F3EE] mt-1.5 leading-snug">
                            {selectedLandmark.name}
                          </h3>
                          <div className="text-xs text-[#D4A853]/85 mt-0.5">
                            {selectedLandmark.bengaliName}
                          </div>
                          <p className="text-xs sm:text-sm text-[#C8C4BC] mt-2.5 leading-relaxed">
                            {selectedLandmark.verifiedSummary}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-[#9A9891] font-mono tabular-nums">
                            <MapPin className="w-3.5 h-3.5 text-[#D4A853]" aria-hidden="true" />
                            {selectedLandmark.coordinates}
                          </span>
                          <span className="font-mono tabular-nums text-[#E8C57B] font-medium">
                            Verified Outlay: {selectedLandmark.budget}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
