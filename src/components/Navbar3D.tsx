import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { NAV_CHAPTERS } from '@/src/data/constituencyData';
import { QualityMode } from '@/src/utils/webgl';

interface Navbar3DProps {
  activeSectionId: string;
  onNavigate: (sectionId: string) => void;
  qualityMode: QualityMode;
  onChangeQuality: (mode: QualityMode) => void;
}

const TOP_NAV_ITEMS = NAV_CHAPTERS.slice(0, 5);

export const Navbar3D: React.FC<Navbar3DProps> = ({
  activeSectionId,
  onNavigate,
  qualityMode,
  onChangeQuality,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleJump = (id: string) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#070709]/92 border-b border-white/[0.08]'
            : 'bg-gradient-to-b from-[#070709]/85 to-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleJump('hero');
            }}
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F3EE] hover:text-[#E8C57B] transition-colors whitespace-nowrap shrink-0"
          >
            Prashanta Digar
          </a>

          {/* Zone 2: 5 concise single-line nav links with animated gold underline */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#9A9891]"
          >
            {TOP_NAV_ITEMS.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleJump(item.id);
                  }}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive ? 'text-[#F5F3EE]' : 'hover:text-[#F5F3EE]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-gold-indicator"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#D4A853]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action opening Interactive 3D Spatial Menu */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="spatial-3d-menu"
              className="inline-flex items-center gap-2.5 px-4 py-2 text-xs font-medium tracking-wide text-[#070709] bg-[#D4A853] hover:bg-[#E8C57B] rounded-sm transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {menuOpen ? (
                <>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Close</span>
                </>
              ) : (
                <>
                  <Menu className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Menu</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Interactive 3D Perspective Spatial Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="spatial-3d-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Constituency Navigation Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-[#070709]/96 perspective-stage overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, rotateX: -14, y: -32, scale: 0.96 }}
              animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, rotateX: 12, y: 24, scale: 0.97 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="min-h-screen max-w-[1280px] mx-auto px-6 sm:px-10 py-6 flex flex-col justify-between preserve-3d"
            >
              {/* Menu Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-2xl font-semibold text-[#F5F3EE]">
                    Prashanta Digar
                  </span>
                  <span className="text-xs text-[#9A9891] hidden sm:inline">
                    MLA · 201 Goghat (SC), Hooghly, West Bengal
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F5F3EE] border border-white/15 hover:border-[#D4A853] rounded-sm transition-colors min-h-[40px]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>Close Menu</span>
                </button>
              </div>

              {/* 3D Staggered Chapter Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 my-10">
                {NAV_CHAPTERS.map((chapter, idx) => {
                  const isActive = activeSectionId === chapter.id;
                  return (
                    <motion.button
                      key={chapter.id}
                      type="button"
                      onClick={() => handleJump(chapter.id)}
                      initial={{ opacity: 0, y: 22, rotateY: -8 }}
                      animate={{ opacity: 1, y: 0, rotateY: 0 }}
                      transition={{
                        delay: 0.05 * idx,
                        duration: 0.36,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -4, scale: 1.01 }}
                      className={`group text-left p-6 rounded-sm border transition-colors ${
                        isActive
                          ? 'bg-[#171511] border-[#D4A853]/60'
                          : 'bg-[#101014] border-white/10 hover:border-[#D4A853]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-[#9A9891] mb-4">
                        <span className="font-mono tabular-nums text-[#D4A853]">
                          {chapter.index}
                        </span>
                        <ArrowUpRight
                          className="w-4 h-4 text-[#9A9891] group-hover:text-[#E8C57B] transition-colors"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="font-display text-3xl text-[#F5F3EE] group-hover:text-[#E8C57B] transition-colors">
                        {chapter.label}
                      </div>
                      <div className="text-xs text-[#D4A853]/85 mt-1 font-medium">
                        {chapter.bengaliLabel}
                      </div>
                      <p className="text-xs text-[#9A9891] mt-3 leading-relaxed">
                        {chapter.subtitle}
                      </p>
                    </motion.button>
                  );
                })}
              </div>

              {/* Bottom Utility Bar: Real Constituency Coordinates & 3D Performance Preference */}
              <div className="border-t border-white/10 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#9A9891]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>MLA Office · Goghat &amp; Kamarpukur, Hooghly</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-[#F5F3EE]/80">
                    22°53′54″N, 87°42′28″E
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[#9A9891]">3D Visual Quality:</span>
                  <div className="inline-flex items-center bg-[#121217] border border-white/10 rounded-sm p-0.5">
                    {(['auto', 'high', 'balanced', 'lite'] as QualityMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onChangeQuality(mode)}
                        className={`px-2.5 py-1 text-xs rounded-sm capitalize transition-colors whitespace-nowrap ${
                          qualityMode === mode
                            ? 'bg-[#D4A853] text-[#070709] font-medium'
                            : 'text-[#9A9891] hover:text-[#F5F3EE]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
