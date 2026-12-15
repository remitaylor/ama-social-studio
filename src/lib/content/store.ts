"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { ContentItem, ID } from "@/types";
import { currentUser } from "@/data/users";
import { duplicateContent, migrateContentStore, removeContent, upsertContent, type ContentStoreState } from "./model";

/**
 * Browser-local content store. The only module that touches storage for content; swap it for
 * API calls later without changing components. Uses the same key as the Prompt 01/02 drafts,
 * migrating them in place (a copy of the original value is kept under a backup key).
 */
export const CONTENT_STORAGE_KEY = "social-studio:drafts";
const BACKUP_KEY = "social-studio:drafts:v1-backup";

const EMPTY: ContentStoreState = { version: 2, items: [] };
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: ContentStoreState = EMPTY;

function read(): ContentStoreState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CONTENT_STORAGE_KEY);
  } catch {
    return cached;
  }
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  if (raw === null) return (cached = EMPTY);
  try {
    const parsed = JSON.parse(raw) as unknown;
    cached = migrateContentStore(parsed);
    // First read of a v1 store: keep a backup, then persist the migrated shape.
    if (Array.isArray(parsed)) {
      try {
        if (!window.localStorage.getItem(BACKUP_KEY)) window.localStorage.setItem(BACKUP_KEY, raw);
        const next = JSON.stringify(cached);
        window.localStorage.setItem(CONTENT_STORAGE_KEY, next);
        cachedRaw = next;
      } catch {
        /* storage full or blocked: keep working in memory */
      }
    }
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(next: ContentStoreState) {
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(CONTENT_STORAGE_KEY, raw);
    cachedRaw = raw;
  } catch {
    cachedRaw = undefined;
  }
  cached = next;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === CONTENT_STORAGE_KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useContentItems(): ContentItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY).items;
}

export function useContentItem(id: ID | null | undefined): ContentItem | undefined {
  const items = useContentItems();
  return useMemo(() => (id ? items.find((i) => i.id === id) : undefined), [items, id]);
}

export const contentStore = {
  read: () => read().items,
  get: (id: ID) => read().items.find((i) => i.id === id),
  /** Insert or replace by ID (autosave never creates duplicates). */
  save: (item: ContentItem) => write(upsertContent(read(), item)),
  remove: (id: ID) => write(removeContent(read(), id)),
  duplicate: (id: ID) => {
    const src = read().items.find((i) => i.id === id);
    if (!src) return undefined;
    const copy = duplicateContent(src, { userId: currentUser.id, now: new Date().toISOString() });
    write(upsertContent(read(), copy));
    return copy;
  },
};
