"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArrowRight, Building2, Eye, GitBranchPlus, MoreHorizontal, Pencil, PlusCircle, RotateCcw, Target } from "lucide-react";
import { toast } from "sonner";
import type { Brand, Platform, SocialAccount } from "@/types";
import { accountHealth, descendantIds, org, useAccounts, useBrandIndex, useBrands, type Health } from "@/lib/org";
import { useWorkspace } from "@/lib/workspace";
import { cn } from "@/lib/utils";
import { BrandAvatar } from "@/components/shared/brand-avatar";
import { ChannelStack } from "@/components/shared/channel-icon";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { BrandStatusBadge, HealthIndicator, KindBadge } from "./bits";
import { openDialog } from "./dialog-state";

export interface BrandSummary {
  brand: Brand;
  parent?: Brand;
  accounts: SocialAccount[];
  platforms: Platform[];
  health: Health;
  attention: number;
  healthy: number;
  descendants: number;
  /** Accounts on this brand plus every active sub-brand. */
  scopeAccounts: number;
}

/** Per-brand rollups used by the directory, hierarchy and metrics. Accounts are counted on their own brand only. */
export function useBrandSummaries(): BrandSummary[] {
  const brands = useBrands();
  const index = useBrandIndex();
  const accounts = useAccounts();
  return useMemo(
    () =>
      brands.map((brand) => {
        const own = accounts.filter((a) => a.brandId === brand.id);
        const h = accountHealth(own);
        return {
          brand,
          parent: brand.parentId ? index[brand.parentId] : undefined,
          accounts: own,
          platforms: [...new Set(own.map((a) => a.channel))],
          health: h.health,
          attention: h.attention,
          healthy: h.healthy,
          descendants: descendantIds(brands, brand.id).filter((id) => index[id]?.status === "active").length,
          scopeAccounts: accounts.filter((a) => a.brandId === brand.id || (index[a.brandId]?.status === "active" && descendantIds(brands, brand.id).includes(a.brandId))).length,
        };
      }),
    [brands, index, accounts],
  );
}

export function healthDetail(s: BrandSummary) {
  if (s.health === "none") return undefined;
  if (s.attention) return `${s.attention} of ${s.accounts.length} need attention`;
  if (s.health === "partial") return `${s.healthy} of ${s.accounts.length} connected`;
  return `${s.healthy} connected`;
}

export function BrandActionsMenu({ brand, className }: { brand: Brand; className?: string }) {
  const router = useRouter();
  const { setBrandId } = useWorkspace();
  const archived = brand.status === "archived";
  const root = brand.kind === "enterprise";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className={cn("text-muted-foreground", className)} aria-label={`Actions for ${brand.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onSelect={() => router.push(`/brands/${brand.id}`)}><Eye /> View brand</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push(`/brands/${brand.id}?tab=settings`)}><Pencil /> Edit brand</DropdownMenuItem>
        {!archived && (
          <>
            <DropdownMenuItem onSelect={() => { setBrandId(brand.id); toast.success(`Working in ${root ? "all AMA brands" : brand.name}`); }}><Target /> Set as workspace</DropdownMenuItem>
            {brand.kind !== "location" && <DropdownMenuItem onSelect={() => openDialog({ kind: "add-brand", parentId: brand.id })}><GitBranchPlus /> Add child brand</DropdownMenuItem>}
            {!root && <DropdownMenuItem onSelect={() => openDialog({ kind: "account", brandId: brand.id })}><PlusCircle /> Add social account</DropdownMenuItem>}
          </>
        )}
        {!root && <DropdownMenuSeparator />}
        {!root && (archived ? (
          <DropdownMenuItem onSelect={() => { const r = org.restoreBrand(brand.id); if (r.ok) toast.success(`${brand.name} restored`); else toast.error("Can't restore yet", { description: r.error }); }}>
            <RotateCcw /> Restore brand
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem variant="destructive" onSelect={() => openDialog({ kind: "archive", brandId: brand.id })}><Archive /> Archive brand…</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function BrandCard({ s }: { s: BrandSummary }) {
  const { brand } = s;
  return (
    <article className={cn("surface group relative flex flex-col overflow-hidden transition hover:border-violet/40 hover:shadow-[var(--shadow-pop)]", brand.status === "archived" && "bg-secondary/40")}>
      <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${brand.color}, ${brand.secondaryColor ?? brand.color}66)` }} aria-hidden />
      <div className="flex items-start gap-3 p-4 pb-3">
        {brand.kind === "enterprise" ? (
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-white"><Building2 className="size-5" aria-hidden /></span>
        ) : (
          <BrandAvatar brand={brand} className="size-11 rounded-xl text-sm" />
        )}
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 leading-snug font-semibold text-ink" title={brand.name}>
            <Link href={`/brands/${brand.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">{brand.name}</Link>
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <KindBadge kind={brand.kind} />
            {brand.status === "archived" && <BrandStatusBadge status="archived" />}
          </div>
        </div>
        <BrandActionsMenu brand={brand} className="relative z-10 -mt-1 -mr-1" />
      </div>
      <div className="px-4 text-xs text-muted-foreground">
        <p className="truncate" title={s.parent?.name}>{s.parent ? <>Part of <span className="font-medium text-ink">{s.parent.name}</span></> : "Top of the AMA hierarchy"}</p>
        <p className="mt-2 flex items-center gap-2">
          {s.platforms.length ? <ChannelStack channels={s.platforms} /> : null}
          <span title="Accounts owned directly by this brand">{s.accounts.length ? `${s.accounts.length} direct account${s.accounts.length === 1 ? "" : "s"}` : "No direct accounts"}</span>
          {s.descendants > 0 && <span title="Accounts on this brand and all its active sub-brands">· {s.scopeAccounts} incl. {s.descendants} sub-brand{s.descendants === 1 ? "" : "s"}</span>}
        </p>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 border-t px-4 py-2.5 mt-3">
        <HealthIndicator health={s.health} detail={healthDetail(s)} />
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet-ink">View brand <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden /></span>
      </div>
    </article>
  );
}

export function BrandListRow({ s }: { s: BrandSummary }) {
  const { brand } = s;
  return (
    <li className={cn("group relative flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 hover:bg-secondary/50 sm:flex-nowrap", brand.status === "archived" && "opacity-75")}>
      <span className="flex min-w-0 flex-1 basis-full items-center gap-3 sm:basis-auto">
        {brand.kind === "enterprise" ? (
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-ink text-white"><Building2 className="size-4" aria-hidden /></span>
        ) : (
          <BrandAvatar brand={brand} className="size-9" />
        )}
        <span className="min-w-0">
          <Link href={`/brands/${brand.id}`} className="block truncate font-medium text-ink after:absolute after:inset-0 focus-visible:outline-none" title={brand.name}>{brand.name}</Link>
          <span className="block truncate text-xs text-muted-foreground">{s.parent?.name ?? "Top of the hierarchy"}</span>
        </span>
      </span>
      <span className="w-40 shrink-0"><KindBadge kind={brand.kind} /></span>
      <span className="flex w-36 shrink-0 items-center gap-2 text-xs text-muted-foreground">
        {s.platforms.length ? <ChannelStack channels={s.platforms} /> : null}
        {s.accounts.length}
      </span>
      <span className="w-44 shrink-0"><HealthIndicator health={s.health} detail={healthDetail(s)} /></span>
      <span className="w-20 shrink-0"><BrandStatusBadge status={brand.status} /></span>
      <BrandActionsMenu brand={brand} className="relative z-10 ml-auto" />
    </li>
  );
}
