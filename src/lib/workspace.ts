"use client";

import { useMemo } from "react";
import type { BrandId } from "@/types";
import { brandById, brandScope } from "@/data/brands";
import { createLocalStore } from "./local-store";

/** Global brand context. Persists across navigation and reloads (localStorage). */
const store = createLocalStore<BrandId>("social-studio:brand", "ama-enterprise");

export function useWorkspace() {
  const raw = store.useValue();
  const brandId: BrandId = brandById[raw] ? raw : "ama-enterprise";
  const scope = useMemo(() => brandScope(brandId), [brandId]);
  return { brandId, brand: brandById[brandId], scope, setBrandId: (id: BrandId) => store.set(id) };
}

/** Filter any list of records with a brandId down to the current brand context. */
export function useInScope<T extends { brandId: BrandId }>(items: T[]): T[] {
  const { scope } = useWorkspace();
  return useMemo(() => items.filter((i) => scope.includes(i.brandId)), [items, scope]);
}
