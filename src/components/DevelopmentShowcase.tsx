import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeftRight, CheckCircle2, MapPin } from 'lucide-react';
import { DEVELOPMENT_PROJECTS, DevelopmentProject } from '@/src/data/constituencyData';
import { ResilientImage } from './ResilientImage';

/**
 * Mouse-driven 3D Perspective Project Card with subtle golden specular light
 */
interface TiltCard3DProps {
  project: DevelopmentProject;
  isSelected: boolean;
  onSelect: () => void;
}

const TiltCard3D: React.FC<TiltCard3DProps> = ({ project, isSelected, onSelect }) => {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 14;
    const rotX = (0.5 - py) * 11;
    setTransform(`perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(8px)`);
    setGlare({ x: px * 100, y: py * 100, opacity: 0.24 });
  };

  const handlePointerLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onSelect}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform,
        transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`group relative text-left rounded-sm overflow-hidden border transition-colors ${
        isSelected
          ? 'bg-[#171510] border-[#D4A853]'
          : 'bg-[#0F0F14]/92 border-white/10 hover:border-[#D4A853]/50'
      }`}
    >
      {/* Dynamic Golden Specular Glare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(232,197,123,0.45), transparent 62%)`,
        }}
      />

      <div className="relative h-44 overflow-hidden bg-[#0A0A0E]">
        <ResilientImage
          src={project.afterImage}
          alt={project.title}
          fallbackTitle={project.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D12] via-[#0D0D12]/35 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
          <span className="font-mono tabular-nums text-[#E8C57B]">{project.budget}</span>
          <span className="text-[#D8D5CD]">{project.year}</span>
        </div>
      </div>

      <div className="p-5">
        <div className="text-xs text-[#9A9891] flex items-center gap-2">
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#D4A853]">{project.status}</span>
        </div>
        <h3 className="font-display text-xl text-[#F5F3EE] mt-2 leading-snug group-hover:text-[#E8C57B] transition-colors">
          {project.title}
        </h3>
        <div className="text-xs text-[#9A9891] mt-2 line-clamp-1">{project.location}</div>
      </div>
    </button>
  );
};

/**
 * Interactive Before-and-After Architectural Comparison Slider
 */
const BeforeAfterComparison: React.FC<{ project: DevelopmentProject }> = ({ project }) => {
  const [position, setPosition] = useState(52);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9A9891]">
        <span>Interactive Before &amp; After Architectural Record</span>
        <span className="font-mono tabular-nums text-[#E8C57B]">
          Drag slider or use arrow keys ({Math.round(position)}%)
        </span>
      </div>

      <div
        ref={containerRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative w-full aspect-[16/9] rounded-sm overflow-hidden border border-[#D4A853]/30 bg-[#0A0A0E] select-none cursor-ew-resize touch-none"
      >
        {/* AFTER Layer (Full width base) */}
        <ResilientImage
          src={project.afterImage}
          alt={`${project.title} — ${project.afterLabel}`}
          fallbackTitle={project.afterLabel}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* BEFORE Layer (Clipped cleanly with clip-path) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <ResilientImage
            src={project.beforeImage}
            alt={`${project.title} — ${project.beforeLabel}`}
            fallbackTitle={project.beforeLabel}
            className="w-full h-full object-cover"
            style={project.beforeFilter ? { filter: project.beforeFilter } : undefined}
          />
        </div>

        {/* Contrast Scrim for Labels */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

        {/* Divider Line & Brass Handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-[#E8C57B]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#09090D] border-2 border-[#E8C57B] flex items-center justify-center shadow-lg">
            <ArrowLeftRight className="w-4 h-4 text-[#E8C57B]" />
          </div>
        </div>

        {/* Measured Captions */}
        <div className="pointer-events-none absolute bottom-3 left-4 text-xs text-[#F5F3EE] font-medium">
          Before · {project.beforeLabel}
        </div>
        <div className="pointer-events-none absolute bottom-3 right-4 text-xs text-[#E8C57B] font-medium text-right">
          After · {project.afterLabel}
        </div>

        {/* Accessible Range Input Overlay for Keyboard Users */}
        <input
          type="range"
          min={4}
          max={96}
          value={Math.round(position)}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label={`Before and after comparison slider for ${project.title}`}
          className="sr-only"
        />
      </div>
    </div>
  );
};

export const DevelopmentShowcase: React.FC = () => {
  const [selectedId, setSelectedId] = useState(DEVELOPMENT_PROJECTS[0].id);
  const activeProject =
    DEVELOPMENT_PROJECTS.find((p) => p.id === selectedId) || DEVELOPMENT_PROJECTS[0];

  return (
    <section id="development" className="relative py-24 sm:py-32 px-5 sm:px-8">
      <div className="max-w-[1380px] mx-auto">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs sm:text-sm text-[#D4A853] tracking-wide mb-3">
              04. 3D Development Showcase · 201 Goghat Verified Works
            </p>
            <h2
              className="font-display font-medium text-[#F5F3EE] leading-[1.02] tracking-tight max-w-2xl"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)' }}
            >
              Infrastructure Built for Permanence
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#B8B4AC] max-w-md leading-relaxed">
            Tilt any project frame to inspect its depth, then drag the archival comparison slider to verify before-and-after ground transformation.
          </p>
        </div>

        {/* 4 Floating 3D Perspective Project Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {DEVELOPMENT_PROJECTS.map((project) => (
            <TiltCard3D
              key={project.id}
              project={project}
              isSelected={project.id === activeProject.id}
              onSelect={() => setSelectedId(project.id)}
            />
          ))}
        </div>

        {/* Detailed Interactive Inspector + Before/After Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProject.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="surface-panel-strong rounded-sm p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 7 Columns: Before & After Slider */}
              <div className="lg:col-span-7">
                <BeforeAfterComparison project={activeProject} />
              </div>

              {/* Right 5 Columns: Verified Specifications */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9A9891]">
                    <span className="font-mono tabular-nums text-[#D4A853]">
                      {activeProject.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F5F3EE]">{activeProject.status}</span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl text-[#F5F3EE] mt-3 leading-tight">
                    {activeProject.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs text-[#9A9891] mt-2.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D4A853] shrink-0" aria-hidden="true" />
                    <span>{activeProject.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{activeProject.coordinates}</span>
                  </div>

                  <p className="text-sm sm:text-[15px] text-[#C8C4BC] leading-relaxed mt-5">
                    {activeProject.summary}
                  </p>
                </div>

                {/* Key Quantitative Allocations */}
                <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/10">
                  <div>
                    <div className="text-xs text-[#9A9891]">Sanctioned Allocation</div>
                    <div className="font-mono tabular-nums text-lg text-[#E8C57B] mt-0.5">
                      {activeProject.budget}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#9A9891]">Public Reach</div>
                    <div className="text-sm text-[#F5F3EE] font-medium mt-0.5">
                      {activeProject.beneficiaries}
                    </div>
                  </div>
                </div>

                {/* Verified Deliverables */}
                <ul className="space-y-2.5">
                  {activeProject.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#D8D5CD]"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-[#D4A853] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
