import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BIOGRAPHY_MILESTONES } from '@/src/data/constituencyData';
import { useOfficialMedia } from '@/src/context/OfficialMediaContext';
import { sharedSceneState } from '@/src/utils/webgl';
import { ResilientImage } from './ResilientImage';

export const BiographySection: React.FC = () => {
  const { photos } = useOfficialMedia();
  const [activeIndex, setActiveIndex] = useState(3);
  const activeMilestone = BIOGRAPHY_MILESTONES[activeIndex];
  const resolvedImage = activeMilestone.photoSlot
    ? photos[activeMilestone.photoSlot]
    : activeMilestone.image;

  const handleSelect = (idx: number) => {
    setActiveIndex(idx);
    sharedSceneState.activeMilestoneIndex = idx;
  };

  return (
    <section
      id="biography"
      className="relative min-h-screen py-24 sm:py-32 px-5 sm:px-8 flex items-center"
    >
      <div className="max-w-[1380px] w-full mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 5 columns: Deliberate open breathing room on desktop so the 3D Portrait Monolith glides here seamlessly */}
          <div className="lg:col-span-5 flex flex-col justify-between lg:min-h-[600px]">
            <div>
              <p className="text-xs sm:text-sm text-[#D4A853] tracking-wide mb-3">
                03. Interactive 3D Biography &amp; Career Journey
              </p>
              <h2
                className="font-display font-medium text-[#F5F3EE] leading-[1.02] tracking-tight"
                style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)' }}
              >
                Rooted in Goghat, Dedicated to Public Service
              </h2>
              <p className="text-sm sm:text-base text-[#B8B4AC] mt-5 max-w-md leading-relaxed">
                Select any milestone along the timeline to pivot the 3D portrait monolith and 3D archival timeline plates documenting Prashanta Digar&apos;s journey across Hooghly district.
              </p>
            </div>

            <div className="hidden lg:block mt-auto pt-16">
              <div className="surface-panel p-5 max-w-sm rounded-sm">
                <div className="text-xs text-[#9A9891]">Legislative Constituency</div>
                <div className="font-display text-2xl text-[#F5F3EE] mt-1">
                  201 Goghat (SC) · Hooghly District
                </div>
                <div className="flex items-center gap-2 text-xs text-[#D4A853] mt-2 font-mono tabular-nums">
                  <span>2008 — 2026</span>
                  <span aria-hidden="true" className="text-[#9A9891]">·</span>
                  <span>Arambagh Subdivision</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right 7 columns: Interactive Timeline Selector + Floating Documentary Frame */}
          <div className="lg:col-span-7 space-y-8">
            {/* Horizontal Interactive Timeline Selector */}
            <div
              role="tablist"
              aria-label="Career biography timeline"
              className="grid grid-cols-5 gap-2 sm:gap-3"
            >
              {BIOGRAPHY_MILESTONES.map((milestone, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={milestone.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(idx)}
                    className={`group text-left p-3 sm:p-4 rounded-sm border transition-all min-h-[72px] ${
                      isSelected
                        ? 'bg-[#171510] border-[#D4A853]'
                        : 'bg-[#0E0E12]/90 border-white/10 hover:border-[#D4A853]/45'
                    }`}
                  >
                    <div
                      className={`font-mono tabular-nums text-sm sm:text-base font-medium transition-colors ${
                        isSelected ? 'text-[#E8C57B]' : 'text-[#9A9891] group-hover:text-[#F5F3EE]'
                      }`}
                    >
                      {milestone.year}
                    </div>
                    <div className="text-[11px] sm:text-xs text-[#B8B4AC] mt-1 line-clamp-1">
                      {milestone.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Milestone Floating Monograph Card */}
            <AnimatePresence mode="wait">
              <motion.article
                key={activeMilestone.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="surface-panel-strong rounded-sm overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                  <div className="md:col-span-5 relative min-h-[240px] md:min-h-[340px] bg-[#0B0B0F]">
                    <ResilientImage
                      src={resolvedImage}
                      alt={activeMilestone.imageAlt}
                      fallbackTitle={activeMilestone.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/50 to-transparent" />
                    <div className="absolute bottom-3 left-4 font-mono tabular-nums text-xs text-[#E8C57B]">
                      {activeMilestone.year} · Archive Plate 0{activeIndex + 1}
                    </div>
                  </div>

                  <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9A9891]">
                        <span className="text-[#D4A853] font-medium">{activeMilestone.role}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeMilestone.location}</span>
                      </div>

                      <h3 className="font-display text-2xl sm:text-3xl text-[#F5F3EE] mt-3 leading-tight">
                        {activeMilestone.title}
                      </h3>

                      <p className="text-sm sm:text-[15px] text-[#C8C4BC] leading-relaxed mt-4">
                        {activeMilestone.summary}
                      </p>
                    </div>

                    <div className="mt-7 pt-5 border-t border-white/10">
                      <div className="text-xs text-[#9A9891]">Documented Outcome</div>
                      <div className="font-mono tabular-nums text-sm sm:text-base text-[#E8C57B] mt-1">
                        {activeMilestone.impactMetric}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>

            {/* Timeline Progress Track */}
            <div className="flex items-center justify-between text-xs text-[#9A9891] pt-1">
              <span>
                Chapter {activeIndex + 1} of {BIOGRAPHY_MILESTONES.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleSelect(
                      (activeIndex - 1 + BIOGRAPHY_MILESTONES.length) %
                        BIOGRAPHY_MILESTONES.length
                    )
                  }
                  className="px-3.5 py-2 surface-panel hover:border-[#D4A853]/60 text-[#F5F3EE] rounded-sm transition-colors min-h-[38px]"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSelect((activeIndex + 1) % BIOGRAPHY_MILESTONES.length)
                  }
                  className="px-3.5 py-2 surface-panel hover:border-[#D4A853]/60 text-[#F5F3EE] rounded-sm transition-colors min-h-[38px]"
                >
                  Next Milestone
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
