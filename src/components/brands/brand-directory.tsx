"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List, Search, SearchX } from "lucide-react";
import type { BrandKind, Platform } from "@/types";
import { kindLabel, kindOrder, useBrands } from "@/lib/org";
import { platformMeta } from "@/lib/channels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { BrandCard, BrandListRow, useBrandSummaries } from "./brand-card";
import { EmptyState, FilterSelect, useQueryState } from "./bits";

type Sort = "hierarchy" | "name" | "accounts" | "attention";

export function BrandDirectory() {
  const summaries = useBrandSummaries();
  const brands = useBrands();
  const [view, setView] = useQueryState("view", "grid");
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"all" | BrandKind>("all");
  const [parent, setParent] = useState("all");
  const [platform, setPlatform] = useState<"all" | Platform>("all");
  const [health, setHealth] = useState<"all" | "healthy" | "partial" | "attention" | "none">("all");
  const [status, setStatus] = useState<"active" | "archived" | "all">("active");
  const [sort, setSort] = useState<Sort>("hierarchy");

  const parents = useMemo(() => brands.filter((b) => brands.some((c) => c.parentId === b.id)), [brands]);
  const kinds = useMemo(() => [...new Set(brands.map((b) => b.kind))].sort((a, b) => kindOrder[a] - kindOrder[b]), [brands]);
  const platformsInUse = useMemo(() => [...new Set(summaries.flatMap((s) => s.platforms))], [summaries]);

  // Hierarchy order = depth-first, so related brands sit together.
  const order = useMemo(() => {
    const out: string[] = [];
    const walk = (id: string) => {
      out.push(id);
      brands.filter((b) => b.parentId === id).sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind] || a.name.localeCompare(b.name)).forEach((c) => walk(c.id));
    };
    brands.filter((b) => !b.parentId).forEach((r) => walk(r.id));
    return out;
  }, [brands]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = summaries.filter((s) => {
      const b = s.brand;
      if (status !== "all" && b.status !== status) return false;
      if (kind !== "all" && b.kind !== kind) return false;
      if (parent !== "all" && b.parentId !== parent) return false;
      if (platform !== "all" && !s.platforms.includes(platform)) return false;
      if (health !== "all" && s.health !== health) return false;
      if (needle && ![b.name, b.shortName, b.legalEntity ?? "", b.description, s.parent?.name ?? ""].some((t) => t.toLowerCase().includes(needle))) return false;
      return true;
    });
    const by: Record<Sort, (a: (typeof list)[number], b: (typeof list)[number]) => number> = {
      hierarchy: (a, b) => order.indexOf(a.brand.id) - order.indexOf(b.brand.id),
      name: (a, b) => a.brand.name.localeCompare(b.brand.name),
      accounts: (a, b) => b.accounts.length - a.accounts.length || a.brand.name.localeCompare(b.brand.name),
      attention: (a, b) => b.attention - a.attention || a.brand.name.localeCompare(b.brand.name),
    };
    return [...list].sort(by[sort]);
  }, [summaries, q, kind, parent, platform, health, status, sort, order]);

  const filtered = q || kind !== "all" || parent !== "all" || platform !== "all" || health !== "all" || status !== "active";
  const clear = () => { setQ(""); setKind("all"); setParent("all"); setPlatform("all"); setHealth("all"); setStatus("active"); };

  return (
    <div>
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search brands, legal entities, descriptions…" className="h-9 bg-card pl-9" aria-label="Search brands" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <FilterSelect label="Brand type" value={kind} onChange={setKind} options={[{ value: "all", label: "All types" }, ...kinds.map((k) => ({ value: k, label: kindLabel[k] }))]} />
          <FilterSelect label="Parent organization" value={parent} onChange={setParent} options={[{ value: "all", label: "Any parent" }, ...parents.map((p) => ({ value: p.id, label: p.kind === "enterprise" ? "AMA Enterprise" : p.name }))]} className="sm:max-w-48" />
          <FilterSelect label="Social channel" value={platform} onChange={setPlatform} options={[{ value: "all", label: "Any channel" }, ...platformsInUse.map((p) => ({ value: p, label: platformMeta[p].label }))]} />
          <FilterSelect label="Connection health" value={health} onChange={setHealth} options={[{ value: "all", label: "Any health" }, { value: "healthy", label: "Healthy" }, { value: "partial", label: "Partially connected" }, { value: "attention", label: "Needs attention" }, { value: "none", label: "No accounts" }]} />
          <FilterSelect label="Brand status" value={status} onChange={setStatus} options={[{ value: "active", label: "Active" }, { value: "archived", label: "Archived" }, { value: "all", label: "Active & archived" }]} />
          <FilterSelect label="Sort by" value={sort} onChange={setSort} options={[{ value: "hierarchy", label: "Sort: Hierarchy" }, { value: "name", label: "Sort: Name" }, { value: "accounts", label: "Sort: Most accounts" }, { value: "attention", label: "Sort: Needs attention" }]} />
        </div>
        <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v)} variant="outline" size="sm" aria-label="Layout" className="hidden self-end sm:flex lg:self-auto">
          <ToggleGroupItem value="grid" aria-label="Grid view" className="data-[state=on]:bg-lavender data-[state=on]:text-violet-ink"><LayoutGrid /></ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List view" className="data-[state=on]:bg-lavender data-[state=on]:text-violet-ink"><List /></ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="mt-3 mb-3 flex items-center justify-between text-xs text-muted-foreground">
        <span aria-live="polite">{rows.length} brand{rows.length === 1 ? "" : "s"}{filtered ? (rows.length === 1 ? " matches your filters" : " match your filters") : ""}</span>
        {filtered && <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={clear}>Clear filters</Button>}
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={SearchX} title="No brands match" body="Try a different search or clear the filters." action={<Button variant="outline" onClick={clear}>Clear filters</Button>} />
      ) : view === "list" ? (
        <div className="surface overflow-hidden">
          <div className="hidden border-b bg-secondary/40 px-4 py-2 text-xs font-medium text-muted-foreground sm:flex sm:gap-4">
            <span className="flex-1">Brand</span><span className="w-40">Type</span><span className="w-36">Accounts</span><span className="w-44">Health</span><span className="w-20">Status</span><span className="w-7" />
          </div>
          <ul className="divide-y">{rows.map((s) => <BrandListRow key={s.brand.id} s={s} />)}</ul>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {rows.map((s) => <BrandCard key={s.brand.id} s={s} />)}
        </div>
      )}
    </div>
  );
}
