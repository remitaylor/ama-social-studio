import type { AnalyticsMetric, BrandId, Channel, DailyStat, DateRangeKey } from "@/types";
import { dailyStats } from "@/data/analytics";
import { brandById, brandScope, childrenOf } from "@/data/brands";
import { dayKey } from "@/data/demo-clock";
import { channels } from "./channels";

/** DEMO DATA helpers. Every number on the dashboard comes from src/data/analytics.ts. */

export const rangeDays: Record<DateRangeKey, number> = { "7d": 7, "30d": 30, "90d": 90 };
export const rangeLabel: Record<DateRangeKey, string> = { "7d": "Last 7 days", "30d": "Last 30 days", "90d": "Last 90 days" };

const inWindow = (s: DailyStat, fromDaysAgo: number, toDaysAgo: number) => s.date > dayKey(-fromDaysAgo) && s.date <= dayKey(-toDaysAgo);

function totals(rows: DailyStat[], days: number, offset = 0) {
  const w = rows.filter((s) => inWindow(s, days + offset, offset));
  const endDay = dayKey(-offset);
  const audience = rows.filter((s) => s.date === endDay).reduce((a, s) => a + s.followers, 0);
  const reach = w.reduce((a, s) => a + s.reach, 0);
  const engagements = w.reduce((a, s) => a + s.engagements, 0);
  const impressions = w.reduce((a, s) => a + s.impressions, 0);
  const posts = w.reduce((a, s) => a + s.posts, 0);
  return { audience, reach, engagements, impressions, posts, engagementRate: reach ? engagements / reach : 0 };
}

export function getKpis(scope: BrandId[], range: DateRangeKey): AnalyticsMetric[] {
  const rows = dailyStats.filter((s) => scope.includes(s.brandId));
  const days = rangeDays[range];
  const now = totals(rows, days);
  const prev = totals(rows, days, days);
  return [
    { key: "audience", label: "Total audience", value: now.audience, previous: prev.audience, format: "number" },
    { key: "reach", label: "Total reach", value: now.reach, previous: prev.reach, format: "compact" },
    { key: "engagementRate", label: "Engagement rate", value: now.engagementRate, previous: prev.engagementRate, format: "percent" },
    { key: "publishedPosts", label: "Published posts", value: now.posts, previous: prev.posts, format: "number" },
  ];
}

export type SeriesMetric = "audience" | "reach" | "engagements";
export type SeriesPoint = { date: string } & Record<Channel, number>;

export function getSeries(scope: BrandId[], range: DateRangeKey, metric: SeriesMetric): SeriesPoint[] {
  const days = rangeDays[range];
  const rows = dailyStats.filter((s) => scope.includes(s.brandId) && inWindow(s, days, 0));
  const byDate = new Map<string, SeriesPoint>();
  for (const s of rows) {
    const p = byDate.get(s.date) ?? { date: s.date, facebook: 0, instagram: 0, linkedin: 0 };
    p[s.channel] += metric === "audience" ? s.followers : metric === "reach" ? s.reach : s.engagements;
    byDate.set(s.date, p);
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function getChannelBreakdown(scope: BrandId[]) {
  const today = dayKey(0);
  const rows = dailyStats.filter((s) => scope.includes(s.brandId) && s.date === today);
  return channels.map((channel) => ({ channel, audience: rows.filter((r) => r.channel === channel).reduce((a, r) => a + r.followers, 0) }));
}

export type BrandRow = {
  id: string;
  label: string;
  color: string;
  brandId: BrandId;
  audience: number;
  reach: number;
  engagementRate: number;
  posts: number;
  /** Change in audience vs the previous period, as a fraction. */
  audienceChange: number;
  /** Daily reach for a sparkline */
  trend: number[];
};

/**
 * Rows for the brand comparison table:
 * all brands → each organization; an organization with networks → its own pages + each network;
 * a single brand → one row per channel.
 */
export function getBrandRows(selected: BrandId, range: DateRangeKey): BrandRow[] {
  const days = rangeDays[range];
  const make = (id: string, label: string, color: string, brandId: BrandId, scope: BrandId[], channel?: Channel): BrandRow => {
    const rows = dailyStats.filter((s) => scope.includes(s.brandId) && (!channel || s.channel === channel));
    const now = totals(rows, days);
    const prev = totals(rows, days, days);
    const trendMap = new Map<string, number>();
    rows.filter((s) => inWindow(s, days, 0)).forEach((s) => trendMap.set(s.date, (trendMap.get(s.date) ?? 0) + s.reach));
    const trend = [...trendMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
    return { id, label, color, brandId, audience: now.audience, reach: now.reach, engagementRate: now.engagementRate, posts: now.posts, audienceChange: prev.audience ? now.audience / prev.audience - 1 : 0, trend };
  };

  const kids = childrenOf(selected);
  if (kids.length) {
    const own = dailyStats.some((s) => s.brandId === selected) && selected !== "ama-enterprise";
    const rows = kids.map((b) => make(b.id, b.name, b.color, b.id, brandScope(b.id)));
    if (own) rows.unshift(make(selected, `${brandById[selected].name} (main pages)`, brandById[selected].color, selected, [selected]));
    return rows.filter((r) => r.audience > 0).sort((a, b) => b.audience - a.audience);
  }
  const b = brandById[selected];
  return channels
    .map((c) => make(`${selected}-${c}`, `${b.shortName} · ${c === "linkedin" ? "LinkedIn" : c[0].toUpperCase() + c.slice(1)}`, b.color, selected, [selected], c))
    .filter((r) => r.audience > 0);
}
