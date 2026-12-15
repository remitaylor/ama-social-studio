"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Eye, Minus, Heart, Send, Users } from "lucide-react";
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

type Trend = "up" | "down" | "flat";

function change(m: AnalyticsMetric): { trend: Trend; text: string } {
  const sign = (d: number, shown: string) => (Number(shown) === 0 ? "flat" : d > 0 ? "up" : "down") as Trend;
  if (m.key === "publishedPosts") {
    const d = m.value - m.previous;
    const t: Trend = d === 0 ? "flat" : d > 0 ? "up" : "down";
    return { trend: t, text: `${d > 0 ? "+" : ""}${d} ${Math.abs(d) === 1 ? "post" : "posts"}` };
  }
  if (m.format === "percent") {
    const d = (m.value - m.previous) * 100;
    const shown = Math.abs(d).toFixed(1);
    const t = sign(d, shown);
    return { trend: t, text: t === "flat" ? "0.0 pts" : `${d > 0 ? "+" : "−"}${shown} pts` };
  }
  if (!m.previous) return { trend: "flat", text: "No prior data" };
  const pct = (m.value / m.previous - 1) * 100;
  const shown = Math.abs(pct).toFixed(1);
  const t = sign(pct, shown);
  return { trend: t, text: t === "flat" ? "0.0%" : `${pct > 0 ? "+" : "−"}${shown}%` };
}

const hints: Partial<Record<AnalyticsMetric["key"], string>> = {
  audience: "Followers summed across accounts. Someone who follows two accounts counts twice.",
};

export function KpiCards({ metrics, comparisonLabel }: { metrics: AnalyticsMetric[]; comparisonLabel: string }) {
  return (
    <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {metrics.map((m) => {
        const { icon: Icon, tone, href } = meta[m.key];
        const c = change(m);
        return (
          <Link key={m.key} href={href} title={hints[m.key]} className="surface group p-4 transition hover:border-violet/40 hover:shadow-[var(--shadow-pop)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[13px] font-medium text-muted-foreground">
                {m.label}
                {hints[m.key] && <span className="mt-0.5 block text-[11px] font-normal text-muted-foreground/90">{m.key === "audience" ? "Followers across all accounts" : null}</span>}
              </p>
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone)}><Icon className="size-4" aria-hidden /></span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-ink tabular-nums sm:text-[28px]">{display(m)}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs">
              <span className={cn("inline-flex items-center gap-0.5 font-semibold", c.trend === "up" ? "text-mint-ink" : c.trend === "down" ? "text-coral-ink" : "text-muted-foreground")}>
                {c.trend === "up" ? <ArrowUpRight className="size-3.5" aria-hidden /> : c.trend === "down" ? <ArrowDownRight className="size-3.5" aria-hidden /> : <Minus className="size-3.5" aria-hidden />}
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
