import React, { Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { LEADERSHIP_MOMENTS, LeadershipMoment } from '@/src/data/constituencyData';
import { useOfficialMedia } from '@/src/context/OfficialMediaContext';
import { QualityMode } from '@/src/utils/webgl';
import { ResilientImage } from './ResilientImage';

const Leadership3DStage = React.lazy(() => import('./three/Leadership3DStage'));

interface LeadershipSectionProps {
  qualityMode: QualityMode;
}

export const LeadershipSection: React.FC<LeadershipSectionProps> = ({
  qualityMode,
}) => {
  const {
    photos,
    customCount,
    isCustomSlot,
    updatePhotoFromFile,
    batchUploadPhotos,
    resetSlot,
    resetAll,
  } = useOfficialMedia();
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxMoment, setLightboxMoment] = useState<LeadershipMoment | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [shouldLoad3D, setShouldLoad3D] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const singleFileInputRef = useRef<HTMLInputElement>(null);
  const batchFileInputRef = useRef<HTMLInputElement>(null);

  const activeMoment = LEADERSHIP_MOMENTS[activeIndex];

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
      { rootMargin: '400px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!lightboxMoment) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxMoment(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxMoment]);

  const handleUploadForCurrent = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus(null);
    try {
      await updatePhotoFromFile(activeMoment.slot, file);
      setUploadStatus('Official photo applied live to this 3D monument.');
      window.setTimeout(() => setUploadStatus(null), 4000);
    } catch (err) {
      setUploadStatus(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      if (singleFileInputRef.current) singleFileInputRef.current.value = '';
    }
  };

  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadStatus(null);
    try {
      const applied = await batchUploadPhotos(files);
      setUploadStatus(
        `${applied} official photo${applied > 1 ? 's' : ''} mapped live across the 3D monuments & Hero.`
      );
      window.setTimeout(() => setUploadStatus(null), 5000);
    } catch (err) {
      setUploadStatus(err instanceof Error ? err.message : 'Batch upload failed.');
    } finally {
      if (batchFileInputRef.current) batchFileInputRef.current.value = '';
    }
  };

  return (
    <section
      id="leadership"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-5 sm:px-8"
    >
      <div className="max-w-[1380px] mx-auto">
        {/* Section Heading + Multi-Photo 3D Importer */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs sm:text-sm text-[#D4A853] tracking-wide mb-3">
              02. 3D Hall of Statecraft · MLA Prashanta Digar · 201 Goghat (SC)
            </p>
            <h2
              className="font-display font-medium text-[#F5F3EE] leading-[1.02] tracking-tight"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)' }}
            >
              Leadership, Spiritual Heritage &amp; Mass Outreach
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end">
            <input
              ref={batchFileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={handleBatchUpload}
              className="sr-only"
              id="batch-official-photos-upload"
            />
            <label
              htmlFor="batch-official-photos-upload"
              className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#070709] bg-[#D4A853] hover:bg-[#E8C57B] rounded-sm transition-colors whitespace-nowrap min-h-[42px]"
            >
              <Images className="w-4 h-4" aria-hidden="true" />
              <span>Load All 7 Official Photos into 3D</span>
            </label>
            {customCount > 0 && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs text-[#9A9891] hover:text-[#F5F3EE] border border-white/15 rounded-sm transition-colors whitespace-nowrap min-h-[42px]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset All ({customCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Full-Width 3D Rotatable Hall of Statecraft */}
        <div className="surface-panel rounded-sm overflow-hidden">
          {qualityMode !== 'lite' && shouldLoad3D ? (
            <Suspense
              fallback={
                <div className="h-[500px] flex flex-col items-center justify-center gap-3 text-xs text-[#9A9891]">
                  <div className="w-8 h-8 rounded-full border border-[#D4A853]/30 border-t-[#D4A853] animate-spin" />
                  <span>Constructing 3D Hall of Statecraft…</span>
                </div>
              }
            >
              <Leadership3DStage
                moments={LEADERSHIP_MOMENTS}
                photos={photos}
                activeIndex={activeIndex}
                onSelectIndex={setActiveIndex}
                onInspectFull={setLightboxMoment}
              />
            </Suspense>
          ) : (
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              {LEADERSHIP_MOMENTS.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`text-left rounded-sm overflow-hidden border transition-colors ${
                    idx === activeIndex
                      ? 'border-[#D4A853] bg-[#171510]'
                      : 'border-white/10 bg-[#0D0D12] hover:border-[#D4A853]/50'
                  }`}
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <ResilientImage
                      src={photos[m.slot]}
                      alt={m.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <div className="text-xs text-[#D4A853]">{m.dignitaryRole}</div>
                    <div className="font-display text-xl text-[#F5F3EE] mt-1">{m.title}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Unified Bottom Dock: Monument Selector + Active Details + Single Photo Swap */}
          <div className="border-t border-white/10 bg-[#0A0A0E]">
            <div
              role="tablist"
              aria-label="Leadership and outreach moments"
              className="px-4 sm:px-6 py-3 border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                {LEADERSHIP_MOMENTS.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIndex}
                    onClick={() => setActiveIndex(idx)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap min-h-[36px] ${
                      idx === activeIndex
                        ? 'bg-[#D4A853] text-[#070709]'
                        : 'bg-[#13141A] text-[#9A9891] hover:text-[#F5F3EE]'
                    }`}
                  >
                    {m.title}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (prev) => (prev - 1 + LEADERSHIP_MOMENTS.length) % LEADERSHIP_MOMENTS.length
                    )
                  }
                  aria-label="Previous 3D monument"
                  className="w-9 h-9 flex items-center justify-center border border-white/15 hover:border-[#D4A853] text-[#F5F3EE] rounded-sm transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % LEADERSHIP_MOMENTS.length)
                  }
                  aria-label="Next 3D monument"
                  className="w-9 h-9 flex items-center justify-center border border-white/15 hover:border-[#D4A853] text-[#F5F3EE] rounded-sm transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-5 sm:px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9A9891]">
                  <span className="font-mono tabular-nums text-[#E8C57B]">
                    0{activeIndex + 1} / 0{LEADERSHIP_MOMENTS.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#D4A853]">{activeMoment.dignitaryRole}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeMoment.venue}</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl text-[#F5F3EE] mt-1.5">
                  {activeMoment.title}
                </h3>
                <div className="text-xs text-[#D4A853]/85 mt-0.5">
                  {activeMoment.bengaliTitle}
                </div>
                <p className="text-sm text-[#C8C4BC] mt-2 leading-relaxed">
                  {activeMoment.summary}
                </p>
                <div className="text-xs text-[#9A9891] mt-2">
                  Focus Agenda: <span className="text-[#F5F3EE]">{activeMoment.keyAgenda}</span>
                </div>
                {uploadStatus && (
                  <p className="text-xs text-[#E8C57B] mt-2 font-medium">{uploadStatus}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <input
                  ref={singleFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUploadForCurrent}
                  className="sr-only"
                  id="leadership-official-upload"
                />
                <label
                  htmlFor="leadership-official-upload"
                  className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F5F3EE] bg-[#15151C] border border-white/15 hover:border-[#D4A853] rounded-sm transition-colors whitespace-nowrap min-h-[40px]"
                >
                  <Upload className="w-3.5 h-3.5 text-[#D4A853]" aria-hidden="true" />
                  <span>Replace This Photo</span>
                </label>

                {isCustomSlot(activeMoment.slot) && (
                  <button
                    type="button"
                    onClick={() => resetSlot(activeMoment.slot)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs text-[#9A9891] hover:text-[#F5F3EE] border border-white/10 rounded-sm transition-colors whitespace-nowrap min-h-[40px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxMoment(activeMoment)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#070709] bg-[#D4A853] hover:bg-[#E8C57B] rounded-sm transition-colors whitespace-nowrap min-h-[40px]"
                >
                  <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>View Full-Screen</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Screen Lightbox */}
      <AnimatePresence>
        {lightboxMoment && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxMoment.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#050507]/96 flex flex-col justify-between p-5 sm:p-8"
          >
            <div className="max-w-[1380px] w-full mx-auto flex items-center justify-between border-b border-white/10 pb-4">
              <div className="text-xs text-[#9A9891] flex flex-wrap items-center gap-x-2.5">
                <span className="text-[#E8C57B] font-medium">
                  {lightboxMoment.dignitaryRole}
                </span>
                <span aria-hidden="true">·</span>
                <span>{lightboxMoment.venue}</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxMoment(null)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F5F3EE] border border-white/15 hover:border-[#D4A853] rounded-sm transition-colors min-h-[40px]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <div className="max-w-5xl w-full mx-auto my-6 flex-1 flex flex-col items-center justify-center min-h-0">
              <div className="w-full max-h-[66vh] aspect-[4/3] rounded-sm overflow-hidden border border-[#D4A853]/35 bg-[#0A0A0E]">
                <ResilientImage
                  src={photos[lightboxMoment.slot]}
                  alt={lightboxMoment.title}
                  className="w-full h-full object-contain bg-[#070709]"
                />
              </div>
              <div className="w-full mt-5">
                <h3 className="font-display text-2xl sm:text-3xl text-[#F5F3EE]">
                  {lightboxMoment.title}
                </h3>
                <p className="text-sm text-[#B8B4AC] mt-1 max-w-3xl">
                  {lightboxMoment.summary}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
