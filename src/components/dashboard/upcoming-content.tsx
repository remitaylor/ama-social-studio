"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BrandId } from "@/types";
import { useBrandLookup } from "@/lib/org";
import { DEMO_TODAY } from "@/data/demo-clock";
import { posts } from "@/data/posts";
import { formatWhen } from "@/lib/format";
import { BrandDot } from "@/components/shared/brand-avatar";
import { ChannelStack } from "@/components/shared/channel-icon";
import { PostThumb } from "@/components/shared/post-thumb";
import { StatusBadge } from "@/components/shared/status-badge";

export function UpcomingContent({ scope }: { scope: BrandId[] }) {
  const brandOf = useBrandLookup();
  const now = DEMO_TODAY.getTime();
  const upcoming = posts
    .filter((p) => scope.includes(p.brandId) && p.scheduledAt && +new Date(p.scheduledAt) >= now && ["scheduled", "approved", "publishing"].includes(p.status))
    .sort((a, b) => a.scheduledAt!.localeCompare(b.scheduledAt!))
    .slice(0, 5);

  return (
    <section className="surface h-full p-5" aria-labelledby="upcoming-title">
      <div className="flex items-center justify-between">
        <h2 id="upcoming-title" className="font-semibold text-ink">Upcoming content</h2>
        <Link href="/calendar" className="inline-flex items-center gap-1 text-sm font-medium text-violet-ink hover:underline">View calendar <ArrowRight className="size-3.5" aria-hidden /></Link>
      </div>
      {upcoming.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm text-muted-foreground">Nothing scheduled for this brand yet.</p>
          <Link href="/create" className="mt-2 inline-block text-sm font-semibold text-violet-ink hover:underline">Create a post</Link>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {upcoming.map((p) => {
            const brand = brandOf(p.brandId);
            return (
              <li key={p.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-0">
                <PostThumb mediaIds={p.mediaIds} className="size-12 sm:size-14" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{p.title}</p>
                  <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                    <BrandDot color={brand.color} />
                    <span className="truncate">{brand.name}</span>
                  </p>
                  <p className="mt-1 text-xs font-medium text-ink/80 sm:hidden">{formatWhen(p.scheduledAt!)}</p>
                </div>
                <ChannelStack channels={p.variants.map((v) => v.channel)} />
                <StatusBadge status={p.status} className="hidden md:inline-flex" />
                <p className="hidden w-32 shrink-0 text-right text-xs font-medium text-ink/80 sm:block">{formatWhen(p.scheduledAt!)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
