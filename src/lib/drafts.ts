"use client";

/** Back-compat re-exports: local drafts are now Content Studio records (src/lib/content). */
export { useContentItems as useLocalDrafts, contentStore } from "./content/store";
