"use client";

import { Cell, Label, Pie, PieChart } from "recharts";
import type { BrandId } from "@/types";
import { getChannelBreakdown } from "@/lib/analytics";
import { channelMeta } from "@/lib/channels";
import { formatCompact, formatNumber } from "@/lib/format";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export function ChannelDonut({ scope }: { scope: BrandId[] }) {
  const data = getChannelBreakdown(scope).filter((d) => d.audience > 0);
  const total = data.reduce((a, d) => a + d.audience, 0);
  // Largest-remainder rounding so the shares always add up to exactly 100%.
  const raw = data.map((d) => (total ? (d.audience / total) * 100 : 0));
  const pct = raw.map(Math.floor);
  raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]).slice(0, 100 - pct.reduce((a, b) => a + b, 0)).forEach(([, i]) => pct[i]++);
  const config = Object.fromEntries(data.map((d) => [d.channel, { label: channelMeta[d.channel].label, color: channelMeta[d.channel].chartColor }])) satisfies ChartConfig;

  return (
    <section className="surface flex flex-col p-5" aria-labelledby="channel-title">
      <h2 id="channel-title" className="font-semibold text-ink">Channel breakdown</h2>
      <p className="text-xs text-muted-foreground">Followers by channel today, summed across accounts</p>
      {total === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No connected channels for this brand.</p>
      ) : (
        <>
          <ChartContainer config={config} className="mx-auto mt-2 aspect-square h-[190px]">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="channel" hideLabel formatter={(v, n) => <span className="flex w-full justify-between gap-4"><span className="text-muted-foreground">{config[n as keyof typeof config]?.label}</span><span className="font-semibold tabular-nums">{formatNumber(Number(v))}</span></span>} />} />
              <Pie data={data} dataKey="audience" nameKey="channel" innerRadius={58} outerRadius={84} paddingAngle={3} cornerRadius={6} stroke="none">
                {data.map((d) => <Cell key={d.channel} fill={channelMeta[d.channel].chartColor} />)}
                <Label
                  content={({ viewBox }) =>
                    viewBox && "cx" in viewBox ? (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                        <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) - 6} className="fill-ink text-xl font-bold">{formatCompact(total)}</tspan>
                        <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 14} className="fill-muted-foreground text-xs">Followers</tspan>
                      </text>
                    ) : null
                  }
                />
              </Pie>
            </PieChart>
          </ChartContainer>
          <ul className="mt-3 grid gap-2">
            {data.map((d) => (
              <li key={d.channel} className="flex items-center gap-2 text-sm">
                <span className="size-2.5 rounded-full" style={{ background: channelMeta[d.channel].chartColor }} aria-hidden />
                <span className="flex-1 text-ink">{channelMeta[d.channel].label}</span>
                <span className="tabular-nums text-muted-foreground">{formatNumber(d.audience)}</span>
                <span className="w-12 text-right text-xs font-semibold tabular-nums text-ink">{pct[data.indexOf(d)]}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
