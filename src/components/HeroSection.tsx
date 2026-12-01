import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowRight, Box, RotateCcw, Upload } from 'lucide-react';
import { useOfficialMedia } from '@/src/context/OfficialMediaContext';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onExploreLeadership: () => void;
  onOpenCitizenDesk: () => void;
  inspect3DMode: boolean;
  onToggleInspect3D: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreLeadership,
  onOpenCitizenDesk,
  inspect3DMode,
  onToggleInspect3D,
}) => {
  const { photos, isCustomSlot, updatePhotoFromFile, resetSlot } = useOfficialMedia();
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);
  const portraitInputRef = useRef<HTMLInputElement>(null);

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await updatePhotoFromFile('portraitHero', file);
      setUploadFeedback('Portrait applied live to the 3D golden monument.');
      window.setTimeout(() => setUploadFeedback(null), 3500);
    } catch (err) {
      setUploadFeedback(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      if (portraitInputRef.current) portraitInputRef.current.value = '';
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-between pt-24 pb-10 px-5 sm:px-8"
    >
      {/* Floating Exit Banner when user enters Full 360° 3D Orbit Inspect Mode */}
      {inspect3DMode && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-[#09090D]/95 border border-[#D4A853]/65 rounded-sm flex flex-wrap items-center gap-4 shadow-2xl">
          <span className="text-xs text-[#F5F3EE]">
            360° 3D Stage Active · Drag to orbit &amp; scroll to zoom around MLA Prashanta Digar&apos;s monument
          </span>
          <button
            type="button"
            onClick={onToggleInspect3D}
            className="px-4 py-1.5 text-xs font-medium text-[#070709] bg-[#D4A853] hover:bg-[#E8C57B] rounded-sm transition-colors whitespace-nowrap"
          >
            Return to Story Scroll
          </button>
        </div>
      )}

      <div
        className={`max-w-[1380px] w-full mx-auto flex-1 flex items-center transition-opacity duration-300 ${
          inspect3DMode ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
          {/* Left Column: Monumental Editorial Typography over Continuous 3D Space */}
          <div className="lg:col-span-7 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#D4A853] tracking-wide mb-5"
            >
              <span>Member of Legislative Assembly</span>
              <span aria-hidden="true" className="text-[#9A9891]">·</span>
              <span className="text-[#F5F3EE]/85">201 Goghat (SC), Hooghly, West Bengal</span>
              <span aria-hidden="true" className="text-[#9A9891]">·</span>
              <span className="text-[#D4A853]/90">প্রশান্ত দিগার</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-medium tracking-[-0.025em] leading-[0.94] text-[#F5F3EE]"
              style={{ fontSize: 'clamp(3.3rem, 7.6vw, 6.9rem)' }}
            >
              Prashanta
              <br />
              <span className="italic font-normal text-[#E8C57B]">Digar</span>
            </motion.h1>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.9, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="origin-left h-px w-36 bg-[#D4A853]/65 my-7"
            />

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg text-[#D8D5CD] max-w-xl leading-relaxed"
            >
              Serving the people of Goghat I &amp; II in Hooghly district — connecting sacred Kamarpukur heritage, rural healthcare, rail mobility at Goghat (GOGT), and transparent village-level governance.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={onExploreLeadership}
                className="inline-flex items-center gap-3 px-6 py-3.5 text-sm font-medium text-[#070709] bg-[#D4A853] hover:bg-[#E8C57B] rounded-sm transition-colors whitespace-nowrap min-h-[44px]"
              >
                <span>Enter 3D Hall of Statecraft</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onToggleInspect3D}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#E8C57B] surface-panel hover:border-[#D4A853]/70 rounded-sm transition-colors whitespace-nowrap min-h-[44px]"
              >
                <Box className="w-4 h-4" aria-hidden="true" />
                <span>360° Inspect 3D Stage</span>
              </button>

              <button
                type="button"
                onClick={onOpenCitizenDesk}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#F5F3EE] surface-panel hover:border-white/30 rounded-sm transition-colors whitespace-nowrap min-h-[44px]"
              >
                <span>Citizen Desk</span>
              </button>
            </motion.div>

            {/* Discreet Live Portrait Replacement Utility for MLA Media Team */}
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[#9A9891]">
              <input
                ref={portraitInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePortraitUpload}
                className="sr-only"
                id="hero-portrait-upload"
              />
              <label
                htmlFor="hero-portrait-upload"
                className="cursor-pointer inline-flex items-center gap-1.5 text-[#D4A853] hover:text-[#E8C57B] transition-colors"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload Official MLA Portrait to 3D Frame</span>
              </label>
              {isCustomSlot('portraitHero') && (
                <button
                  type="button"
                  onClick={() => resetSlot('portraitHero')}
                  className="inline-flex items-center gap-1 text-[#9A9891] hover:text-[#F5F3EE]"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Restore default</span>
                </button>
              )}
              {uploadFeedback && (
                <span className="text-[#E8C57B] font-medium">{uploadFeedback}</span>
              )}
            </div>
          </div>

          {/* Right Column: Mobile portrait frame; Desktop left open for the 12-part 3D Portrait Monument + Orbiting PM/CM Plaques */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end justify-end">
            <div className="lg:hidden w-full max-w-[320px] aspect-[3/4] rounded-sm overflow-hidden border border-[#D4A853]/40 shadow-2xl">
              <ResilientImage
                src={photos.portraitHero}
                alt="Portrait of Prashanta Digar, MLA 201 Goghat (SC), West Bengal"
                className="w-full h-full object-cover"
              />
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.5 }}
              className="hidden lg:block mt-[380px] text-right text-xs text-[#9A9891] space-y-1"
            >
              <div className="font-mono tabular-nums text-[#E8C57B]">
                22°53′54″N · 87°42′28″E
              </div>
              <div>201 Goghat (SC) · Arambagh Subdivision, Hooghly</div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Full-Width Constituency Strip & Sophisticated 3D Scroll Indicator */}
      <div
        className={`max-w-[1380px] w-full mx-auto pt-8 border-t border-white/[0.08] flex flex-col md:flex-row md:items-end justify-between gap-6 transition-opacity duration-300 ${
          inspect3DMode ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10">
          <div>
            <div className="font-mono tabular-nums text-xl sm:text-2xl text-[#F5F3EE] font-medium">
              201 (SC)
            </div>
            <div className="text-xs text-[#9A9891] mt-1">
              Goghat Assembly Constituency, Hooghly
            </div>
          </div>
          <div>
            <div className="font-mono tabular-nums text-xl sm:text-2xl text-[#F5F3EE] font-medium">
              Goghat I &amp; II
            </div>
            <div className="text-xs text-[#9A9891] mt-1">
              Arambagh Subdivision · 16+ Gram Panchayats
            </div>
          </div>
          <div>
            <div className="font-mono tabular-nums text-xl sm:text-2xl text-[#F5F3EE] font-medium">
              Kamarpukur
            </div>
            <div className="text-xs text-[#9A9891] mt-1">
              Sacred Heritage &amp; Rural Hospital Hub
            </div>
          </div>
          <div>
            <div className="font-mono tabular-nums text-xl sm:text-2xl text-[#F5F3EE] font-medium">
              GOGT Rail
            </div>
            <div className="text-xs text-[#9A9891] mt-1">
              Sheoraphuli–Bishnupur Commuter Corridor
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onExploreLeadership}
          aria-label="Scroll to 3D Hall of Statecraft"
          className="group self-start md:self-end inline-flex items-center gap-3 text-xs text-[#9A9891] hover:text-[#E8C57B] transition-colors py-1"
        >
          <span className="tracking-wide">Scroll through 3D corridor</span>
          <span className="relative w-9 h-9 flex items-center justify-center">
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-full border border-[#D4A853]/45 border-t-[#E8C57B]"
            />
            <motion.span
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#E8C57B]" aria-hidden="true" />
            </motion.span>
          </span>
        </button>
      </div>
    </section>
  );
};
