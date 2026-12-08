"use client";

import { useSyncExternalStore } from "react";
import {
  DESTINATIONS,
  GALLERY_ITEMS,
  type DestinationItem,
  type GalleryPhotoItem,
} from "@/components/Destinations/data";

export interface GalleryCmsState {
  destinations: DestinationItem[];
  photos: GalleryPhotoItem[];
}

const STORAGE_KEY = "yatrazenith:cms:v1";
const CMS_EVENT = "yatra-cms-updated";

const DEFAULT_STATE: GalleryCmsState = {
  destinations: DESTINATIONS,
  photos: GALLERY_ITEMS,
};

let cachedRaw: string | null = null;
let cachedSnapshot: GalleryCmsState = DEFAULT_STATE;

export function getServerCmsState(): GalleryCmsState {
  return DEFAULT_STATE;
}

export function readCmsState(): GalleryCmsState {
  if (typeof window === "undefined") {
    return DEFAULT_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedSnapshot = DEFAULT_STATE;
      return cachedSnapshot;
    }

    if (raw === cachedRaw) {
      return cachedSnapshot;
    }

    const parsed = JSON.parse(raw) as Partial<GalleryCmsState>;
    const next: GalleryCmsState = {
      destinations: Array.isArray(parsed.destinations)
        ? parsed.destinations
        : DESTINATIONS,
      photos: Array.isArray(parsed.photos) ? parsed.photos : GALLERY_ITEMS,
    };

    cachedRaw = raw;
    cachedSnapshot = next;
    return cachedSnapshot;
  } catch {
    return DEFAULT_STATE;
  }
}

export function writeCmsState(next: GalleryCmsState): void {
  if (typeof window === "undefined") return;

  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedSnapshot = next;
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new CustomEvent(CMS_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetCmsState(): void {
  if (typeof window === "undefined") return;

  try {
    cachedRaw = null;
    cachedSnapshot = DEFAULT_STATE;
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(CMS_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function subscribeCmsStore(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener(CMS_EVENT, onStoreChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CMS_EVENT, onStoreChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function useCmsStore(): GalleryCmsState {
  return useSyncExternalStore(
    subscribeCmsStore,
    readCmsState,
    getServerCmsState
  );
}
