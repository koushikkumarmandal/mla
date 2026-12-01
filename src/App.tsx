import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowUp } from 'lucide-react';
import { NAV_CHAPTERS } from './data/constituencyData';
import {
  OfficialMediaProvider,
  useOfficialMedia,
} from './context/OfficialMediaContext';
import {
  QualityMode,
  sharedSceneState,
  useReducedMotionPreference,
} from './utils/webgl';
import { StoryExperienceCanvas } from './components/three/StoryExperienceCanvas';
import { Navbar3D } from './components/Navbar3D';
import { HeroSection } from './components/HeroSection';
import { LeadershipSection } from './components/LeadershipSection';
import { BiographySection } from './components/BiographySection';
import { DevelopmentShowcase } from './components/DevelopmentShowcase';
import { GallerySection } from './components/GallerySection';
import { ConstituencyMapSection } from './components/ConstituencyMapSection';
import { GrievancePortal } from './components/GrievancePortal';

gsap.registerPlugin(ScrollTrigger);

function AppExperience() {
  const { photos } = useOfficialMedia();
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const [qualityMode, setQualityMode] = useState<QualityMode>('auto');
  const [inspect3DMode, setInspect3DMode] = useState<boolean>(false);
  const reducedMotion = useReducedMotionPreference();
  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  // Smooth mouse parallax tracker updating shared mutable state (zero React re-renders)
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      sharedSceneState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      sharedSceneState.mouseY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  // Lock page scrolling when user enters 360° Free-Orbit Inspect Mode
  useEffect(() => {
    if (inspect3DMode) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [inspect3DMode]);

  // Lenis Smooth Scrolling + GSAP ScrollTrigger 3D Camera & Chapter Synchronization
  useEffect(() => {
    let rafCallback: ((time: number) => void) | null = null;

    if (!reducedMotion) {
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      rafCallback = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: mainRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          sharedSceneState.scrollProgress = self.progress;
        },
      });

      NAV_CHAPTERS.forEach((chapter, idx) => {
        const el = document.getElementById(chapter.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => {
            setActiveSectionId(chapter.id);
            sharedSceneState.sectionIndex = idx;
          },
          onEnterBack: () => {
            setActiveSectionId(chapter.id);
            sharedSceneState.sectionIndex = idx;
          },
        });
      });
    }, mainRef);

    return () => {
      ctx.revert();
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, [reducedMotion]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      setInspect3DMode(false);
      const target = document.getElementById(sectionId);
      if (!target) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.start();
        lenisRef.current.scrollTo(target, { offset: 0, duration: 1.1 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  return (
    <div ref={mainRef} className="relative min-h-screen bg-[#070709] text-[#F5F3EE]">
      {/* Persistent Continuous Full-Screen 3D Storytelling World */}
      <StoryExperienceCanvas
        qualityMode={qualityMode}
        photos={photos}
        inspect3DMode={inspect3DMode}
      />

      {/* Transparent Floating 3-Zone Navbar + Interactive 3D Spatial Menu */}
      <Navbar3D
        activeSectionId={activeSectionId}
        onNavigate={scrollToSection}
        qualityMode={qualityMode}
        onChangeQuality={setQualityMode}
      />

      {/* Continuous Cinematic Narrative Overlay */}
      <main className="relative z-10">
        <HeroSection
          onExploreLeadership={() => scrollToSection('leadership')}
          onOpenCitizenDesk={() => scrollToSection('grievance')}
          inspect3DMode={inspect3DMode}
          onToggleInspect3D={() => setInspect3DMode((prev) => !prev)}
        />

        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="h-px hairline-gold" />
        </div>

        <LeadershipSection qualityMode={qualityMode} />

        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="h-px hairline-gold" />
        </div>

        <BiographySection />

        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="h-px hairline-gold" />
        </div>

        <DevelopmentShowcase />

        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="h-px hairline-gold" />
        </div>

        <GallerySection qualityMode={qualityMode} />

        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="h-px hairline-gold" />
        </div>

        <ConstituencyMapSection qualityMode={qualityMode} />

        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
          <div className="h-px hairline-gold" />
        </div>

        <GrievancePortal />
      </main>

      {/* Quiet Editorial Civic Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#070709]/95 py-12 px-5 sm:px-8">
        <div className="max-w-[1380px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="font-display text-2xl text-[#F5F3EE]">
              Prashanta Digar
            </div>
            <div className="text-xs text-[#9A9891] mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span>Office of the Member of Legislative Assembly · 201 Goghat (SC)</span>
              <span aria-hidden="true">·</span>
              <span>Arambagh Subdivision, Hooghly, West Bengal</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#9A9891]">
            {NAV_CHAPTERS.map((chapter) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => scrollToSection(chapter.id)}
                className="hover:text-[#E8C57B] transition-colors whitespace-nowrap"
              >
                {chapter.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 hover:border-[#D4A853] text-[#F5F3EE] rounded-sm transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Top</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <OfficialMediaProvider>
      <AppExperience />
    </OfficialMediaProvider>
  );
}
