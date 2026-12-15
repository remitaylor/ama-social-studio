"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import type { BrandId, DateRangeKey } from "@/types";
import { getSeries, type SeriesMetric } from "@/lib/analytics";
import { channelMeta, channels } from "@/lib/channels";
import { formatCompact, formatNumber } from "@/lib/format";
import { DemoBadge } from "@/components/shared/demo-badge";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const config = Object.fromEntries(channels.map((c) => [c, { label: channelMeta[c].label, color: channelMeta[c].chartColor }])) satisfies ChartConfig;

const metricLabel: Record<SeriesMetric, { title: string; sub: string }> = {
  audience: { title: "Audience", sub: "Followers across connected channels" },
  reach: { title: "Reach", sub: "People reached per day" },
  engagements: { title: "Engagements", sub: "Reactions, comments, shares and clicks per day" },
};

const tick = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export function PerformanceChart({ scope, range }: { scope: BrandId[]; range: DateRangeKey }) {
  const [metric, setMetric] = useState<SeriesMetric>("audience");
  const data = useMemo(() => getSeries(scope, range, metric), [scope, range, metric]);
  const visible = channels.filter((c) => data.some((d) => d[c] > 0));
  const stacked = metric !== "audience";

  return (
    <section className="surface flex h-full flex-col p-5" aria-labelledby="perf-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="perf-title" className="font-semibold text-ink">Performance overview</h2>
          <p className="text-xs text-muted-foreground">{metricLabel[metric].sub}</p>
        </div>
        <div className="flex items-center gap-2">
          <DemoBadge className="hidden sm:inline-flex" />
          <ToggleGroup type="single" value={metric} onValueChange={(v) => v && setMetric(v as SeriesMetric)} variant="outline" size="sm" aria-label="Metric">
            {(Object.keys(metricLabel) as SeriesMetric[]).map((m) => (
              <ToggleGroupItem key={m} value={m} className="px-3 text-xs data-[state=on]:bg-lavender data-[state=on]:text-violet-ink">
                {metricLabel[m].title}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
      <div className="relative mt-4 min-h-[260px] w-full flex-1">
      <ChartContainer config={config} className="absolute inset-0 aspect-auto h-full w-full">
        <AreaChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
          <defs>
            {visible.map((c) => (
              <linearGradient key={c} id={`fill-${c}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={`var(--color-${c})`} stopOpacity={0.28} />
                <stop offset="95%" stopColor={`var(--color-${c})`} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} tickFormatter={tick} />
          <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={(v: number) => formatCompact(v)} />
          <ChartTooltip
            cursor={{ stroke: "#7864D8", strokeOpacity: 0.25 }}
            content={<ChartTooltipContent labelFormatter={(l) => tick(String(l))} formatter={(value, name) => (
              <span className="flex w-full items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-muted-foreground"><span className="size-2 rounded-full" style={{ background: `var(--color-${name})` }} />{config[name as keyof typeof config]?.label}</span>
                <span className="font-semibold tabular-nums text-ink">{formatNumber(Number(value))}</span>
              </span>
            )} />}
          />
          {visible.map((c) => (
            <Area key={c} dataKey={c} type="monotone" stroke={`var(--color-${c})`} strokeWidth={2} fill={`url(#fill-${c})`} stackId={stacked ? "a" : undefined} dot={false} activeDot={{ r: 4 }} />
          ))}
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
      </div>
    </section>
  );
}
