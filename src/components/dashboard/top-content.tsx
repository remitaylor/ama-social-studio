"use client";

import Image from "next/image";
import Link from "next/link";
import type { BrandId, DateRangeKey } from "@/types";
import { assetById } from "@/data/assets";
import { useBrandLookup } from "@/lib/org";
import { DEMO_TODAY } from "@/data/demo-clock";
import { posts } from "@/data/posts";
import { rangeDays } from "@/lib/analytics";
import { formatCompact, formatDate, formatPercent } from "@/lib/format";
import { BrandDot } from "@/components/shared/brand-avatar";
import { ChannelStack } from "@/components/shared/channel-icon";

export function TopContent({ scope, range }: { scope: BrandId[]; range: DateRangeKey }) {
  const brandOf = useBrandLookup();
  const since = DEMO_TODAY.getTime() - rangeDays[range] * 864e5;
  const top = posts
    .filter((p) => scope.includes(p.brandId) && p.status === "published" && p.publishedAt && +new Date(p.publishedAt) >= since)
    .map((p) => {
      const m = p.variants.reduce((a, v) => ({ reach: a.reach + (v.metrics?.reach ?? 0), engagements: a.engagements + (v.metrics?.engagements ?? 0) }), { reach: 0, engagements: 0 });
      return { post: p, ...m, rate: m.reach ? m.engagements / m.reach : 0 };
    })
    .sort((a, b) => b.engagements - a.engagements)
    .slice(0, 3);

  return (
    <section className="surface h-full p-5" aria-labelledby="top-title">
      <div className="flex items-center justify-between">
        <h2 id="top-title" className="font-semibold text-ink">Top-performing content</h2>
        <Link href="/analytics" className="text-sm font-medium text-violet-ink hover:underline">See analytics</Link>
      </div>
      {top.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No posts published in this period.</p>
      ) : (
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {top.map(({ post, reach, engagements, rate }) => {
            const asset = post.mediaIds[0] ? assetById[post.mediaIds[0]] : undefined;
            const brand = brandOf(post.brandId);
            return (
              <li key={post.id} className="overflow-hidden rounded-xl border border-border">
                <div className="relative aspect-[16/10] bg-secondary">
                  {asset && <Image src={asset.src} alt={asset.alt} fill sizes="(min-width: 1280px) 20vw, (min-width: 640px) 30vw, 90vw" className="object-cover" />}
                  <span className="absolute left-2 top-2 rounded-md bg-white/90 px-1.5 py-1"><ChannelStack channels={post.variants.map((v) => v.channel)} /></span>
                </div>
                <div className="p-3">
                  <p className="line-clamp-2 min-h-10 text-sm font-semibold leading-snug text-ink">{post.title}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><BrandDot color={brand.color} /><span className="truncate">{brand.shortName} · {formatDate(post.publishedAt!)}</span></p>
                  <dl className="mt-3 grid grid-cols-3 gap-1 border-t border-border pt-2.5 text-center">
                    <div><dt className="text-[11px] text-muted-foreground">Reach</dt><dd className="text-sm font-semibold tabular-nums text-ink">{formatCompact(reach)}</dd></div>
                    <div><dt className="text-[11px] text-muted-foreground">Engaged</dt><dd className="text-sm font-semibold tabular-nums text-ink">{formatCompact(engagements)}</dd></div>
                    <div><dt className="text-[11px] text-muted-foreground">Rate</dt><dd className="text-sm font-semibold tabular-nums text-mint-ink">{formatPercent(rate)}</dd></div>
                  </dl>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
