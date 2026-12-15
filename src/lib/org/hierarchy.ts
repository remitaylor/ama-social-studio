import type { Brand, BrandId, BrandKind } from "@/types";
import { ROOT_BRAND_ID } from "@/data/brands";

/** Pure helpers over a list of brands. No storage or React here, so a backend can reuse them. */

export type BrandIndex = Record<BrandId, Brand>;

export const indexBrands = (brands: Brand[]): BrandIndex => Object.fromEntries(brands.map((b) => [b.id, b]));

export function childrenOf(brands: Brand[], id: BrandId, opts: { includeArchived?: boolean } = {}): Brand[] {
  return brands
    .filter((b) => b.parentId === id && (opts.includeArchived || b.status === "active"))
    .sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind] || a.name.localeCompare(b.name));
}

/** The brand plus every brand beneath it (archived included, so historical records stay in scope). */
export function scopeOf(brands: Brand[], id: BrandId): BrandId[] {
  const out: BrandId[] = [];
  const seen = new Set<BrandId>();
  const walk = (bid: BrandId) => {
    if (seen.has(bid)) return; // defensive: never loop even if stored data were corrupt
    seen.add(bid);
    out.push(bid);
    brands.filter((b) => b.parentId === bid).forEach((c) => walk(c.id));
  };
  walk(id);
  return out;
}

export const descendantIds = (brands: Brand[], id: BrandId) => scopeOf(brands, id).slice(1);

export function ancestorsOf(index: BrandIndex, id: BrandId): Brand[] {
  const out: Brand[] = [];
  const seen = new Set<BrandId>();
  let cur = index[id]?.parentId;
  while (cur && index[cur] && !seen.has(cur)) {
    seen.add(cur);
    out.unshift(index[cur]);
    cur = index[cur].parentId;
  }
  return out;
}

export const depthOf = (index: BrandIndex, id: BrandId) => ancestorsOf(index, id).length;

/** A brand can't become a child of itself or of any of its descendants. */
export function wouldCreateCycle(brands: Brand[], id: BrandId, newParentId: BrandId) {
  return id === newParentId || descendantIds(brands, id).includes(newParentId);
}

/** Brands that may be chosen as the parent of `id` (or of a new brand when id is undefined). */
export function eligibleParents(brands: Brand[], id?: BrandId): Brand[] {
  return brands.filter((b) => b.status === "active" && b.kind !== "location" && (!id || !wouldCreateCycle(brands, id, b.id)));
}

/** Depth-first ordering for indented pickers. */
export function flattenTree(brands: Brand[], opts: { includeArchived?: boolean; rootId?: BrandId } = {}): { brand: Brand; depth: number }[] {
  const out: { brand: Brand; depth: number }[] = [];
  const rootId = opts.rootId ?? ROOT_BRAND_ID;
  const walk = (id: BrandId, depth: number) => {
    const b = brands.find((x) => x.id === id);
    if (!b || (b.status === "archived" && !opts.includeArchived && id !== rootId)) return;
    out.push({ brand: b, depth });
    childrenOf(brands, id, opts).forEach((c) => walk(c.id, depth + 1));
  };
  walk(rootId, 0);
  return out;
}

/** Brands that can own posts: active and not the enterprise umbrella. */
export const postableBrands = (brands: Brand[]) => flattenTree(brands).map((x) => x.brand).filter((b) => b.kind !== "enterprise");

export const kindOrder: Record<BrandKind, number> = { enterprise: 0, organization: 1, subsidiary: 2, brand: 3, network: 4, hospital: 5, practice: 6, location: 7 };

export const kindLabel: Record<BrandKind, string> = {
  enterprise: "Enterprise",
  organization: "Parent organization",
  subsidiary: "Subsidiary",
  brand: "Public-facing brand",
  network: "Practice network",
  hospital: "Hospital",
  practice: "Individual practice",
  location: "Location",
};

export const selectableKinds: BrandKind[] = ["organization", "subsidiary", "brand", "network", "hospital", "practice", "location"];

export function slugify(name: string) {
  return name.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 48) || "brand";
}

export function initialsFor(name: string) {
  const words = name.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "B") + (words[1]?.[0] ?? words[0]?.[1] ?? "")).toUpperCase();
}
