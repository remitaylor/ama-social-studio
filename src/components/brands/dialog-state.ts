"use client";

import { useSyncExternalStore } from "react";
import type { BrandId, SocialAccount } from "@/types";

/** Which Brands & Accounts dialog is open. Lets any card, menu or tab open the shared dialogs. */
export type BrandDialog =
  | { kind: "none" }
  | { kind: "add-brand"; parentId?: BrandId }
  | { kind: "account"; brandId?: BrandId; account?: SocialAccount }
  | { kind: "archive"; brandId: BrandId }
  | { kind: "reset" };

let state: BrandDialog = { kind: "none" };
const listeners = new Set<() => void>();

export function openDialog(next: BrandDialog) {
  state = next;
  listeners.forEach((l) => l());
}
export const closeDialog = () => openDialog({ kind: "none" });

export function useBrandDialog() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}
