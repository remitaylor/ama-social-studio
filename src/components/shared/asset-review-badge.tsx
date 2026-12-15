import type { AssetReview } from "@/types";
import { assetReviewMeta } from "@/lib/assets";
import { cn } from "@/lib/utils";

export function AssetReviewBadge({ review, short, className }: { review: AssetReview; short?: boolean; className?: string }) {
  const m = assetReviewMeta[review];
  return (
    <span title={m.description} className={cn("inline-flex h-5 items-center rounded-full px-1.5 text-[10px] font-semibold whitespace-nowrap", m.className, className)}>
      {short ? m.short : m.label}
    </span>
  );
}
