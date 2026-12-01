import { useEffect, useState } from 'react';

export type QualityMode = 'auto' | 'high' | 'balanced' | 'lite';

let cachedSoftwareGl: boolean | null = null;
let cachedWebGlAvailable: boolean | null = null;

export function detectWebGlSupport(): { available: boolean; isSoftwareGl: boolean } {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { available: false, isSoftwareGl: true };
  }
  if (cachedSoftwareGl !== null && cachedWebGlAvailable !== null) {
    return { available: cachedWebGlAvailable, isSoftwareGl: cachedSoftwareGl };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedWebGlAvailable = false;
      cachedSoftwareGl = true;
      return { available: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedWebGlAvailable = true;
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { available: true, isSoftwareGl: cachedSoftwareGl };
  } catch {
    cachedWebGlAvailable = false;
    cachedSoftwareGl = true;
    return { available: false, isSoftwareGl: true };
  }
}

export function useReducedMotionPreference(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export function useIsMobileViewport(): boolean {
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const check = () => setMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return mobile;
}

/**
 * Shared mutable store read inside R3F useFrame loops with zero React re-renders.
 */
export interface SharedSceneState {
  scrollProgress: number; // 0..1 across entire page
  sectionIndex: number; // 0..5
  mouseX: number; // -1..1
  mouseY: number; // -1..1
  activeMilestoneIndex: number; // 0..4
  portraitFocusMode: 'hero' | 'biography' | 'development' | 'gallery' | 'map' | 'grievance';
}

export const sharedSceneState: SharedSceneState = {
  scrollProgress: 0,
  sectionIndex: 0,
  mouseX: 0,
  mouseY: 0,
  activeMilestoneIndex: 0,
  portraitFocusMode: 'hero',
};
