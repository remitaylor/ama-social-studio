"use client";

import { useMemo } from "react";
import type { BrandId } from "@/types";
import { ROOT_BRAND_ID } from "@/data/brands";
import { useBrandIndex, useBrands } from "./org/store";
import { scopeOf } from "./org/hierarchy";
import { createLocalStore } from "./local-store";

/** Global brand context. Persists across navigation and reloads (localStorage). */
const store = createLocalStore<BrandId>("social-studio:brand", ROOT_BRAND_ID);

export function useWorkspace() {
  const raw = store.useValue();
  const brands = useBrands();
  const index = useBrandIndex();
  // Fall back to the enterprise if the stored brand no longer exists (e.g. after a demo reset).
  const brandId: BrandId = index[raw] ? raw : ROOT_BRAND_ID;
  const scope = useMemo(() => scopeOf(brands, brandId), [brands, brandId]);
  return { brandId, brand: index[brandId], scope, setBrandId: (id: BrandId) => store.set(id) };
}

/** Filter any list of records with a brandId down to the current brand context (parent includes descendants). */
export function useInScope<T extends { brandId: BrandId }>(items: T[]): T[] {
  const { scope } = useWorkspace();
  return useMemo(() => {
    const set = new Set(scope);
    return items.filter((i) => set.has(i.brandId));
  }, [items, scope]);
}
