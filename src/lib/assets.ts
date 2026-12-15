import type { Asset, AssetReview, Brand, BrandId } from "@/types";
import { ancestorsOf, indexBrands } from "@/lib/org/hierarchy";

export const assetReviewMeta: Record<AssetReview, { label: string; short: string; className: string; description: string }> = {
  illustrative: { label: "Illustrative (Demo)", short: "Demo", className: "bg-slate-100 text-slate-600", description: "AI-generated placeholder. Not approved marketing material." },
  needs_review: { label: "Needs review", short: "Review", className: "bg-amber-soft text-amber-ink", description: "Shows people or care settings. Needs consent and marketing review before use." },
  approved: { label: "Approved (Demo)", short: "Approved", className: "bg-mint-soft text-mint-ink", description: "Has a demo approval record from marketing." },
};

export type AssetSource = "brand" | "parent" | "shared" | "kit";

/**
 * Assets a brand may use without anyone sharing them explicitly:
 * its own, those of its parent organizations (they flow down), enterprise-shared assets,
 * and anything marketing placed in its brand kit. Other brands' assets are never included.
 */
export function assetsForBrand(all: Asset[], brands: Brand[], brandId: BrandId, kitAssetIds: string[] = []): { asset: Asset; source: AssetSource }[] {
  const ancestors = new Set(ancestorsOf(indexBrands(brands), brandId).map((b) => b.id));
  const out: { asset: Asset; source: AssetSource }[] = [];
  for (const a of all) {
    if (a.brandId === brandId) out.push({ asset: a, source: "brand" });
    else if (kitAssetIds.includes(a.id)) out.push({ asset: a, source: "kit" });
    else if (ancestors.has(a.brandId)) out.push({ asset: a, source: "parent" });
    else if (a.visibility === "shared") out.push({ asset: a, source: "shared" });
  }
  return out;
}

export const assetSourceLabel: Record<AssetSource, string> = { brand: "This brand", kit: "Brand kit", parent: "Parent organization", shared: "Shared across AMA" };

export function formatDuration(sec?: number) {
  if (!sec) return "";
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}
