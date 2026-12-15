"use client";

import type { BrandId, DateRangeKey } from "@/types";
import { brandById } from "@/data/brands";
import { getBrandRows } from "@/lib/analytics";
import { formatCompact, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BrandDot } from "@/components/shared/brand-avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

function Sparkline({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 80},${22 - ((v - min) / (max - min || 1)) * 20}`).join(" ");
  return (
    <svg viewBox="0 0 80 24" className="h-6 w-20" aria-hidden>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function BrandTable({ brandId, range }: { brandId: BrandId; range: DateRangeKey }) {
  const rows = getBrandRows(brandId, range);
  const single = !rows.some((r) => r.brandId !== brandId) && brandById[brandId].kind !== "enterprise";

  return (
    <section className="surface min-w-0 p-5" aria-labelledby="brands-title">
      <h2 id="brands-title" className="font-semibold text-ink">{single ? "Channel performance" : "Brand performance"}</h2>
      <p className="text-xs text-muted-foreground">{single ? `${brandById[brandId].name} by channel` : "Compare audience, reach and engagement across brands"}</p>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No connected accounts for this brand.</p>
      ) : (
        <div className="-mx-5 mt-3 overflow-x-auto px-5">
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{single ? "Channel" : "Brand"}</TableHead>
                <TableHead className="text-right">Audience</TableHead>
                <TableHead className="text-right">Growth</TableHead>
                <TableHead className="text-right">Reach</TableHead>
                <TableHead className="text-right">Eng. rate</TableHead>
                <TableHead className="text-right">Posts</TableHead>
                <TableHead className="hidden text-right lg:table-cell">Reach trend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="max-w-[260px]">
                    <span className="flex items-center gap-2">
                      <BrandDot color={r.color} />
                      <span className="truncate font-medium text-ink">{r.label}</span>
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(r.audience)}</TableCell>
                  <TableCell className={cn("text-right font-semibold tabular-nums", r.audienceChange >= 0 ? "text-mint-ink" : "text-coral-ink")}>
                    {r.audienceChange >= 0 ? "+" : ""}{(r.audienceChange * 100).toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatCompact(r.reach)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatPercent(r.engagementRate)}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.posts}</TableCell>
                  <TableCell className="hidden lg:table-cell"><span className="flex justify-end"><Sparkline values={r.trend} color={r.color} /></span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
