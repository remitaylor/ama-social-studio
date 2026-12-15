"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Eye, Heart, Send, Users } from "lucide-react";
import type { AnalyticsMetric } from "@/types";
import { formatCompact, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

const meta: Record<AnalyticsMetric["key"], { icon: typeof Users; tone: string; href: string }> = {
  audience: { icon: Users, tone: "bg-lavender text-violet-ink", href: "/analytics" },
  reach: { icon: Eye, tone: "bg-mint-soft text-mint-ink", href: "/analytics" },
  engagementRate: { icon: Heart, tone: "bg-coral-soft text-coral-ink", href: "/analytics" },
  publishedPosts: { icon: Send, tone: "bg-sky-soft text-sky-ink", href: "/content" },
  impressions: { icon: Eye, tone: "bg-amber-soft text-amber-ink", href: "/analytics" },
  engagements: { icon: Heart, tone: "bg-coral-soft text-coral-ink", href: "/analytics" },
};

function display(m: AnalyticsMetric) {
  return m.format === "percent" ? formatPercent(m.value) : m.format === "compact" ? formatCompact(m.value) : formatNumber(m.value);
}

function change(m: AnalyticsMetric) {
  if (m.key === "publishedPosts") {
    const d = m.value - m.previous;
    return { up: d >= 0, text: `${d >= 0 ? "+" : ""}${d} posts` };
  }
  if (m.format === "percent") {
    const d = (m.value - m.previous) * 100;
    return { up: d >= 0, text: `${d >= 0 ? "+" : ""}${d.toFixed(1)} pts` };
  }
  const pct = m.previous ? (m.value / m.previous - 1) * 100 : 0;
  return { up: pct >= 0, text: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%` };
}

export function KpiCards({ metrics, comparisonLabel }: { metrics: AnalyticsMetric[]; comparisonLabel: string }) {
  return (
    <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {metrics.map((m) => {
        const { icon: Icon, tone, href } = meta[m.key];
        const c = change(m);
        return (
          <Link key={m.key} href={href} className="surface group p-4 transition hover:border-violet/40 hover:shadow-[var(--shadow-pop)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[13px] font-medium text-muted-foreground">{m.label}</p>
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone)}><Icon className="size-4" aria-hidden /></span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-ink tabular-nums sm:text-[28px]">{display(m)}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs">
              <span className={cn("inline-flex items-center gap-0.5 font-semibold", c.up ? "text-mint-ink" : "text-coral-ink")}>
                {c.up ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowDownRight className="size-3.5" aria-hidden />}
                {c.text}
              </span>
              <span className="text-muted-foreground">{comparisonLabel}</span>
            </p>
          </Link>
        );
      })}
    </section>
  );
}
