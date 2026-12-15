"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Building2, ChevronDown, ChevronsDownUp, ChevronsUpDown, GitBranchPlus, Search, SearchX } from "lucide-react";
import type { Brand, BrandId } from "@/types";
import { ROOT_BRAND_ID } from "@/data/brands";
import { childrenOf, useBrands } from "@/lib/org";
import { cn } from "@/lib/utils";
import { BrandAvatar } from "@/components/shared/brand-avatar";
import { ChannelStack } from "@/components/shared/channel-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { BrandStatusBadge, EmptyState, HealthIndicator, KindBadge } from "./bits";
import { BrandActionsMenu, healthDetail, useBrandSummaries, type BrandSummary } from "./brand-card";
import { openDialog } from "./dialog-state";

export function HierarchyTree() {
  const brands = useBrands();
  const summaries = useBrandSummaries();
  const byId = useMemo(() => Object.fromEntries(summaries.map((s) => [s.brand.id, s])) as Record<BrandId, BrandSummary>, [summaries]);
  const [q, setQ] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [collapsed, setCollapsed] = useState<Set<BrandId>>(new Set());

  const kids = (id: BrandId) => childrenOf(brands, id, { includeArchived: showArchived });

  // When searching, keep matching brands plus their ancestors, and force their branches open.
  const needle = q.trim().toLowerCase();
  const visible = useMemo(() => {
    if (!needle) return null;
    const keep = new Set<BrandId>();
    for (const b of brands) {
      if (b.status === "archived" && !showArchived) continue;
      if ([b.name, b.shortName, b.legalEntity ?? ""].some((t) => t.toLowerCase().includes(needle))) {
        let cur: Brand | undefined = b;
        while (cur) {
          keep.add(cur.id);
          cur = cur.parentId ? brands.find((x) => x.id === cur!.parentId) : undefined;
        }
      }
    }
    return keep;
  }, [brands, needle, showArchived]);

  const branchIds = brands.filter((b) => brands.some((c) => c.parentId === b.id)).map((b) => b.id);
  const toggle = (id: BrandId) => setCollapsed((c) => { const n = new Set(c); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const archivedCount = brands.filter((b) => b.status === "archived").length;

  const renderNode = (id: BrandId, depth: number): React.ReactNode => {
    const s = byId[id];
    if (!s || (visible && !visible.has(id))) return null;
    const children = kids(id).filter((c) => !visible || visible.has(c.id));
    const open = visible ? true : !collapsed.has(id);
    const match = needle && [s.brand.name, s.brand.shortName, s.brand.legalEntity ?? ""].some((t) => t.toLowerCase().includes(needle));
    return (
      <li key={id} role="treeitem" aria-expanded={children.length ? open : undefined} aria-selected={false} className={cn(depth > 0 && "relative before:absolute before:top-7 before:-left-4 before:h-px before:w-4 before:bg-border")}>
        <NodeCard s={s} hasChildren={children.length > 0} open={open} onToggle={() => toggle(id)} highlight={!!match} />
        {children.length > 0 && open && (
          <ul role="group" className="mt-2 ml-5 space-y-2 border-l pl-4 sm:ml-6 sm:pl-5">
            {children.map((c) => renderNode(c.id, depth + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a brand in the hierarchy…" className="h-9 bg-card pl-9" aria-label="Search hierarchy" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="h-9" onClick={() => setCollapsed(new Set())}><ChevronsUpDown /> Expand all</Button>
          <Button variant="outline" size="sm" className="h-9" onClick={() => setCollapsed(new Set(branchIds.filter((b) => b !== ROOT_BRAND_ID)))}><ChevronsDownUp /> Collapse all</Button>
          {archivedCount > 0 && (
            <span className="flex items-center gap-2 pl-1">
              <Switch id="tree-archived" checked={showArchived} onCheckedChange={setShowArchived} />
              <Label htmlFor="tree-archived" className="text-xs font-normal text-muted-foreground">Show archived</Label>
            </span>
          )}
        </div>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border bg-[radial-gradient(circle,_#e6e8f0_1px,_transparent_1px)] [background-size:16px_16px] p-3 sm:p-5">
        {visible && visible.size === 0 ? (
          <EmptyState icon={SearchX} title="No brands found" body="Try another name or legal entity." className="bg-card" />
        ) : (
          <ul role="tree" aria-label="AMA brand hierarchy" className="min-w-[300px] space-y-2">{renderNode(ROOT_BRAND_ID, 0)}</ul>
        )}
      </div>
    </div>
  );
}

function NodeCard({ s, hasChildren, open, onToggle, highlight }: { s: BrandSummary; hasChildren: boolean; open: boolean; onToggle: () => void; highlight: boolean }) {
  const b = s.brand;
  return (
    <div className={cn("flex items-center gap-2 rounded-xl border bg-card p-2.5 shadow-[var(--shadow-card)] sm:gap-3 sm:p-3", highlight && "border-violet ring-2 ring-violet/20", b.status === "archived" && "bg-secondary/60")}>
      {hasChildren ? (
        <Button variant="ghost" size="icon-sm" onClick={onToggle} aria-label={`${open ? "Collapse" : "Expand"} ${b.name}`} className="shrink-0">
          <ChevronDown className={cn("transition-transform", !open && "-rotate-90")} />
        </Button>
      ) : (
        <span className="w-7 shrink-0" aria-hidden />
      )}
      {b.kind === "enterprise" ? (
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-ink text-white"><Building2 className="size-4" aria-hidden /></span>
      ) : (
        <BrandAvatar brand={b} className="size-9" />
      )}
      <div className="min-w-0 flex-1">
        <Link href={`/brands/${b.id}`} className="block truncate text-sm font-semibold text-ink hover:underline" title={b.name}>{b.name}</Link>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <KindBadge kind={b.kind} />
          {b.status === "archived" && <BrandStatusBadge status="archived" />}
          {s.descendants > 0 && <span>{s.descendants} sub-brand{s.descendants === 1 ? "" : "s"}</span>}
          <span className="flex items-center gap-1">{s.platforms.length > 0 && <ChannelStack channels={s.platforms} />}{s.accounts.length} account{s.accounts.length === 1 ? "" : "s"}</span>
        </div>
      </div>
      <HealthIndicator health={s.health} detail={healthDetail(s)} className="hidden md:inline-flex" />
      <div className="flex shrink-0 items-center">
        {b.status === "active" && b.kind !== "location" && (
          <Button variant="ghost" size="sm" className="hidden text-xs text-violet-ink sm:inline-flex" onClick={() => openDialog({ kind: "add-brand", parentId: b.id })}>
            <GitBranchPlus /> Add child
          </Button>
        )}
        <Button asChild variant="ghost" size="sm" className="hidden text-xs lg:inline-flex"><Link href={`/brands/${b.id}`}>View</Link></Button>
        <BrandActionsMenu brand={b} />
      </div>
    </div>
  );
}
