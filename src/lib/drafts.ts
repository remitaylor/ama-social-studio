"use client";

import type { Post } from "@/types";
import { createLocalStore } from "./local-store";

/** Drafts created with the composer, saved in this browser only (no backend yet). */
const store = createLocalStore<Post[]>("social-studio:drafts", []);

export const useLocalDrafts = store.useValue;

export function saveLocalDraft(post: Post) {
  store.set((prev) => [post, ...prev.filter((p) => p.id !== post.id)]);
}

export function deleteLocalDraft(id: string) {
  store.set((prev) => prev.filter((p) => p.id !== id));
}
