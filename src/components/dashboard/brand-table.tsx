"use client";

import { useMemo } from "react";

import type { BrandId, DateRangeKey } from "@/types";
import { useBrandIndex, useBrands } from "@/lib/org";
import { getBrandRows } from "@/lib/analytics";
import { formatCompact, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BrandDot } from "@/components/shared/brand-avatar";
import { DemoBadge } from "@/components/shared/demo-badge";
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

function Growth({ value }: { value: number | null }) {
  if (value === null) return <span className="text-muted-foreground">—</span>;
  const pct = value * 100;
  const shown = pct.toFixed(1);
  const neutral = shown === "0.0" || shown === "-0.0";
  return (
    <span className={cn("font-semibold tabular-nums", neutral ? "text-muted-foreground" : pct > 0 ? "text-mint-ink" : "text-coral-ink")}>
      {neutral ? "0.0" : `${pct > 0 ? "+" : ""}${shown}`}%
    </span>
  );
}

export function BrandTable({ brandId, range }: { brandId: BrandId; range: DateRangeKey }) {
  const brands = useBrands();
  const index = useBrandIndex();
  const rows = useMemo(() => getBrandRows(brandId, range, brands), [brandId, range, brands]);
  const brand = index[brandId];
  const single = !rows.some((r) => r.brandId !== brandId) && brand?.kind !== "enterprise";

  return (
    <section className="surface min-w-0 p-5" aria-labelledby="brands-title">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="brands-title" className="font-semibold text-ink">{single ? "Channel performance" : "Brand performance"}</h2>
          <p className="text-xs text-muted-foreground">{single ? `${brand?.name} by channel` : "Compare audience, reach and engagement across brands"}</p>
        </div>
        <DemoBadge />
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">No analytics yet. Data appears once this brand has connected accounts with activity.</p>
      ) : (
        <>
          {/* Phones: one card per row */}
          <ul className="mt-4 space-y-2.5 md:hidden">
            {rows.map((r) => (
              <li key={r.id} className="rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  <BrandDot color={r.color} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink" title={r.label}>{r.label}</span>
                  <Sparkline values={r.trend} color={r.color} />
                </div>
                {r.empty ? (
                  <p className="mt-2 text-xs text-muted-foreground">No activity yet</p>
                ) : (
                  <dl className="mt-2.5 grid grid-cols-4 gap-2 text-xs">
                    <div><dt className="text-muted-foreground">Followers</dt><dd className="mt-0.5 font-semibold tabular-nums">{formatCompact(r.audience)}</dd></div>
                    <div><dt className="text-muted-foreground">Growth</dt><dd className="mt-0.5"><Growth value={r.audienceChange} /></dd></div>
                    <div><dt className="text-muted-foreground">Reach</dt><dd className="mt-0.5 font-semibold tabular-nums">{formatCompact(r.reach)}</dd></div>
                    <div><dt className="text-muted-foreground">Eng. rate</dt><dd className="mt-0.5 font-semibold tabular-nums">{formatPercent(r.engagementRate)}</dd></div>
                  </dl>
                )}
              </li>
            ))}
          </ul>
          {/* Tablet and up: table */}
          <div className="-mx-5 mt-3 hidden overflow-x-auto px-5 md:block">
            <Table className="min-w-[640px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>{single ? "Channel" : "Brand"}</TableHead>
                  <TableHead className="text-right">Followers</TableHead>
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
                    <TableCell className="max-w-[280px]">
                      <span className="flex items-center gap-2">
                        <BrandDot color={r.color} />
                        <span className="truncate font-medium text-ink" title={r.label}>{r.label}</span>
                      </span>
                    </TableCell>
                    {r.empty ? (
                      <TableCell colSpan={5} className="text-right text-xs text-muted-foreground">No activity yet</TableCell>
                    ) : (
                      <>
                        <TableCell className="text-right tabular-nums">{formatNumber(r.audience)}</TableCell>
                        <TableCell className="text-right"><Growth value={r.audienceChange} /></TableCell>
                        <TableCell className="text-right tabular-nums">{formatCompact(r.reach)}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatPercent(r.engagementRate)}</TableCell>
                        <TableCell className="text-right tabular-nums">{r.posts}</TableCell>
                      </>
                    )}
                    <TableCell className="hidden lg:table-cell"><span className="flex justify-end"><Sparkline values={r.trend} color={r.color} /></span></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">Followers are summed across accounts and may include the same person following more than one account.</p>
        </>
      )}
    </section>
  );
}
