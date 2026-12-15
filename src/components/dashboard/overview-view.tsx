"use client";

import { useMemo, useState } from "react";
import { CalendarRange } from "lucide-react";
import type { BrandId, DateRangeKey } from "@/types";
import { brands, childrenOf } from "@/data/brands";
import { getKpis, rangeLabel } from "@/lib/analytics";
import { useWorkspace } from "@/lib/workspace";
import { DemoBadge } from "@/components/shared/demo-badge";
import { PageHeader } from "@/components/shared/page-header";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActivityFeed } from "./activity-feed";
import { AttentionPanel } from "./attention-panel";
import { BrandTable } from "./brand-table";
import { ChannelDonut } from "./channel-donut";
import { KpiCards } from "./kpi-cards";
import { PerformanceChart } from "./performance-chart";
import { TopContent } from "./top-content";
import { UpcomingContent } from "./upcoming-content";

export function OverviewView() {
  const { brandId, brand, scope, setBrandId } = useWorkspace();
  const [range, setRange] = useState<DateRangeKey>("30d");
  const kpis = useMemo(() => getKpis(scope, range), [scope, range]);
  const orgs = childrenOf("ama-enterprise");

  return (
    <>
      <PageHeader
        title="Good morning, Remi!"
        description={brand.kind === "enterprise" ? "Here's what's happening across your brands today." : `Here's what's happening at ${brand.name} today.`}
        actions={
          <>
            <DemoBadge className="hidden md:inline-flex" />
            <Select value={brandId} onValueChange={(v) => setBrandId(v as BrandId)}>
              <SelectTrigger className="h-9 w-[min(240px,calc(50vw-28px))] bg-card" aria-label="Brand">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="end">
                <SelectItem value="ama-enterprise">All AMA brands</SelectItem>
                <SelectSeparator />
                {orgs.map((o) => [
                  <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>,
                  ...childrenOf(o.id).map((n) => (
                    <SelectItem key={n.id} value={n.id} className="pl-6 text-muted-foreground">{n.name}</SelectItem>
                  )),
                ])}
              </SelectContent>
            </Select>
            <Select value={range} onValueChange={(v) => setRange(v as DateRangeKey)}>
              <SelectTrigger className="h-9 w-[min(170px,calc(50vw-28px))] bg-card" aria-label="Date range">
                <CalendarRange className="size-4 text-muted-foreground" aria-hidden />
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="end">
                {(Object.keys(rangeLabel) as DateRangeKey[]).map((k) => (
                  <SelectItem key={k} value={k}>{rangeLabel[k]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
      />

      <div className="flex flex-col gap-4 sm:gap-5">
        <KpiCards metrics={kpis} comparisonLabel={`vs previous ${range === "7d" ? "7" : range === "30d" ? "30" : "90"} days`} />

        <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2"><PerformanceChart scope={scope} range={range} /></div>
          <AttentionPanel scope={scope} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2"><UpcomingContent scope={scope} /></div>
          <ChannelDonut scope={scope} />
        </div>

        <BrandTable brandId={brandId} range={range} />

        <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2"><TopContent scope={scope} range={range} /></div>
          <ActivityFeed scope={scope} />
        </div>

        <p className="text-center text-xs text-muted-foreground">
          All figures are demo data generated for the prototype ({brands.length - 1} illustrative brands, Facebook, Instagram and LinkedIn). No real accounts are connected.
        </p>
      </div>
    </>
  );
}
