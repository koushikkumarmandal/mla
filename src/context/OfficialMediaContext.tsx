import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ASSETS } from '@/src/data/constituencyData';

export type OfficialPhotoSlot =
  | 'portraitHero'
  | 'withSukantaMajumdar'
  | 'withSuvenduAdhikari'
  | 'withDilipGhosh'
  | 'spiritualMath'
  | 'tirangaRally'
  | 'rakhiUtsav';

export type OfficialPhotoMap = Record<OfficialPhotoSlot, string>;

export const ALL_PHOTO_SLOTS: OfficialPhotoSlot[] = [
  'portraitHero',
  'withSukantaMajumdar',
  'withSuvenduAdhikari',
  'withDilipGhosh',
  'spiritualMath',
  'tirangaRally',
  'rakhiUtsav',
];

const FILENAME_HINTS: { pattern: RegExp; slot: OfficialPhotoSlot }[] = [
  { pattern: /821523467/, slot: 'portraitHero' },
  { pattern: /785678124/, slot: 'withSukantaMajumdar' },
  { pattern: /780242229/, slot: 'withSuvenduAdhikari' },
  { pattern: /799149458/, slot: 'withDilipGhosh' },
  { pattern: /781525903/, slot: 'spiritualMath' },
  { pattern: /773121088/, slot: 'tirangaRally' },
  { pattern: /788326055/, slot: 'rakhiUtsav' },
];

const DEFAULT_PHOTOS: OfficialPhotoMap = {
  portraitHero: ASSETS.portraitHero,
  withSukantaMajumdar: ASSETS.summitPM,
  withSuvenduAdhikari: ASSETS.summitCM,
  withDilipGhosh: ASSETS.summitMinisters,
  spiritualMath: ASSETS.kamarpukurHeritage,
  tirangaRally: ASSETS.summitMinisters,
  rakhiUtsav: ASSETS.mohsinCampus,
};

const STORAGE_KEY = 'goghat_mla_prashanta_digar_photos_v2';

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select valid JPG, PNG, or WebP images.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Could not read image file.'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1080;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const scale = maxDim / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        } else {
          resolve(reader.result as string);
        }
      };
      img.onerror = () => reject(new Error(`Failed to decode ${file.name}.`));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

interface OfficialMediaContextValue {
  photos: OfficialPhotoMap;
  customCount: number;
  isCustomSlot: (slot: OfficialPhotoSlot) => boolean;
  updatePhotoFromFile: (slot: OfficialPhotoSlot, file: File) => Promise<void>;
  batchUploadPhotos: (files: FileList | File[]) => Promise<number>;
  resetSlot: (slot: OfficialPhotoSlot) => void;
  resetAll: () => void;
}

const OfficialMediaContext = createContext<OfficialMediaContextValue | null>(null);

export const OfficialMediaProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [customOverrides, setCustomOverrides] = useState<Partial<OfficialPhotoMap>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Partial<OfficialPhotoMap>;
    } catch {
      // ignore storage read errors
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customOverrides));
    } catch {
      // ignore storage quota errors
    }
  }, [customOverrides]);

  const photos: OfficialPhotoMap = {
    ...DEFAULT_PHOTOS,
    ...customOverrides,
  };

  const customCount = Object.keys(customOverrides).length;

  const isCustomSlot = useCallback(
    (slot: OfficialPhotoSlot) => Boolean(customOverrides[slot]),
    [customOverrides]
  );

  const updatePhotoFromFile = useCallback(
    async (slot: OfficialPhotoSlot, file: File): Promise<void> => {
      const dataUrl = await compressImageFile(file);
      setCustomOverrides((prev) => ({ ...prev, [slot]: dataUrl }));
    },
    []
  );

  const batchUploadPhotos = useCallback(
    async (fileInput: FileList | File[]): Promise<number> => {
      const fileArray = Array.from(fileInput).filter((f) => f.type.startsWith('image/'));
      if (fileArray.length === 0) {
        throw new Error('No image files were selected.');
      }

      const updates: Partial<OfficialPhotoMap> = {};
      const usedSlots = new Set<OfficialPhotoSlot>();
      const unmatchedFiles: File[] = [];

      // Pass 1: Auto-match exact user filenames to their exact Goghat Assembly scenes
      for (const file of fileArray) {
        const hint = FILENAME_HINTS.find((h) => h.pattern.test(file.name));
        if (hint && !usedSlots.has(hint.slot)) {
          updates[hint.slot] = await compressImageFile(file);
          usedSlots.add(hint.slot);
        } else {
          unmatchedFiles.push(file);
        }
      }

      // Pass 2: Assign remaining files sequentially to remaining open slots
      const remainingSlots = ALL_PHOTO_SLOTS.filter((s) => !usedSlots.has(s));
      for (let i = 0; i < Math.min(unmatchedFiles.length, remainingSlots.length); i++) {
        const slot = remainingSlots[i];
        updates[slot] = await compressImageFile(unmatchedFiles[i]);
        usedSlots.add(slot);
      }

      setCustomOverrides((prev) => ({ ...prev, ...updates }));
      return Object.keys(updates).length;
    },
    []
  );

  const resetSlot = useCallback((slot: OfficialPhotoSlot) => {
    setCustomOverrides((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    setCustomOverrides({});
  }, []);

  return (
    <OfficialMediaContext.Provider
      value={{
        photos,
        customCount,
        isCustomSlot,
        updatePhotoFromFile,
        batchUploadPhotos,
        resetSlot,
        resetAll,
      }}
    >
      {children}
    </OfficialMediaContext.Provider>
  );
};

export function useOfficialMedia(): OfficialMediaContextValue {
  const ctx = useContext(OfficialMediaContext);
  if (!ctx) {
    throw new Error('useOfficialMedia must be used within OfficialMediaProvider');
  }
  return ctx;
}
