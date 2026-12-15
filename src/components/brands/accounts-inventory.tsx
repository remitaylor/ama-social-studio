"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Archive, Copy, Link2Off, MoreHorizontal, Pencil, PlusCircle, RefreshCw, RotateCcw, Search, SearchX } from "lucide-react";
import { toast } from "sonner";
import type { AccountStatus, BrandId, Platform, SocialAccount } from "@/types";
import { org, scopeOf, useAccounts, useBrandLookup, useBrands, useBrandTree } from "@/lib/org";
import { accountStatusMeta, accountTypeLabel, capabilityLabel, platformMeta } from "@/lib/channels";
import { formatAgo, formatCompact } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BrandDot } from "@/components/shared/brand-avatar";
import { ChannelIcon } from "@/components/shared/channel-icon";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AccountStatusBadge, EmptyState, FilterSelect, useQueryState } from "./bits";
import { openDialog } from "./dialog-state";

type StatusFilter = "all" | "attention" | AccountStatus;

export function AccountActions({ account }: { account: SocialAccount }) {
  const label = `${platformMeta[account.channel].label} account ${account.handle}`;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={`Actions for ${label}`}><MoreHorizontal /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onSelect={() => openDialog({ kind: "account", account })}><Pencil /> Edit details</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => copyHandle(account.handle)}><Copy /> Copy handle</DropdownMenuItem>
        {!account.archived && account.status !== "connected" && (
          <DropdownMenuItem onSelect={() => toast.info("Live connections aren't available yet", { description: "Connecting to Meta or LinkedIn needs the platform integrations planned for production. You can mark the record as Connected (Demo) under Edit details." })}>
            <RefreshCw /> Reconnect
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        {account.archived ? (
          <DropdownMenuItem onSelect={() => { const r = org.setAccountArchived(account.id, false); if (r.ok) toast.success("Account restored"); else toast.error("Can't restore", { description: r.error }); }}><RotateCcw /> Restore account</DropdownMenuItem>
        ) : (
          <DropdownMenuItem variant="destructive" onSelect={() => { org.setAccountArchived(account.id, true); toast("Account archived", { description: "It's hidden from the composer. Past posts keep their history.", action: { label: "Undo", onClick: () => org.setAccountArchived(account.id, false) } }); }}><Archive /> Archive account</DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

async function copyHandle(handle: string) {
  try {
    await navigator.clipboard.writeText(handle);
    toast.success("Handle copied", { description: handle });
  } catch {
    toast.error("Couldn't copy. Select the handle and copy it manually.");
  }
}

function LastSync({ a }: { a: SocialAccount }) {
  if (a.status === "not_connected") return <span className="text-muted-foreground">Never</span>;
  if (!a.lastSyncAt) return <span className="text-muted-foreground">—</span>;
  const paused = a.status !== "connected";
  return (
    <span title={`${paused ? "Last successful sync" : "Last sync"}: ${new Date(a.lastSyncAt).toLocaleString("en-US")}`}>
      {formatAgo(a.lastSyncAt)}
      {paused && <span className="block text-[10px] font-medium text-coral-ink">Sync paused</span>}
    </span>
  );
}

/** Platform capabilities. They're only *available* while the account is connected. */
function Capabilities({ a }: { a: SocialAccount }) {
  const live = a.status === "connected" && !a.archived;
  return (
    <span className="block">
      <span className="flex flex-wrap gap-1">
        {platformMeta[a.channel].capabilities.map((c) => (
          <span
            key={c}
            title={live ? `${capabilityLabel[c]}: available (demo)` : `${capabilityLabel[c]}: supported by the platform, unavailable until the account is connected`}
            className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", live ? "bg-mint-soft/70 text-mint-ink" : "border border-dashed text-muted-foreground/80")}
          >
            {capabilityLabel[c]}
          </span>
        ))}
        {!platformMeta[a.channel].publishable && <span className="rounded border border-dashed px-1.5 py-0.5 text-[10px] text-muted-foreground">Publishing later</span>}
      </span>
      {!live && <span className="mt-1 block text-[10px] text-muted-foreground">Unavailable until connected</span>}
    </span>
  );
}

/** Account inventory. Pass brandScope to limit it to one brand (used on brand profiles). */
export function AccountsInventory({ brandId, compact = false }: { brandId?: BrandId; compact?: boolean }) {
  const all = useAccounts({ includeArchived: true });
  const brands = useBrands();
  const tree = useBrandTree(true);
  const brandOf = useBrandLookup();
  const [healthParam] = useQueryState("health", "");
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState<"all" | Platform>("all");
  const [brand, setBrand] = useState<string>("all");
  const [status, setStatus] = useState<StatusFilter>(healthParam === "attention" ? "attention" : "all");
  const [showArchived, setShowArchived] = useState(false);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const scope = brand === "all" ? null : new Set(scopeOf(brands, brand));
    return all
      .filter((a) => (brandId ? a.brandId === brandId : true))
      .filter((a) => showArchived || !a.archived)
      .filter((a) => platform === "all" || a.channel === platform)
      .filter((a) => !scope || scope.has(a.brandId))
      .filter((a) => status === "all" || (status === "attention" ? accountStatusMeta[a.status].attention : a.status === status))
      .filter((a) => !needle || [a.displayName, a.handle, brandOf(a.brandId).name, platformMeta[a.channel].label].some((t) => t.toLowerCase().includes(needle)))
      .sort((a, b) => Number(a.archived ?? false) - Number(b.archived ?? false) || Number(accountStatusMeta[b.status].attention) - Number(accountStatusMeta[a.status].attention) || brandOf(a.brandId).name.localeCompare(brandOf(b.brandId).name));
  }, [all, brands, brandId, showArchived, platform, brand, status, q, brandOf]);

  const archivedCount = all.filter((a) => a.archived && (!brandId || a.brandId === brandId)).length;
  const scopedTotal = all.filter((a) => (!brandId || a.brandId === brandId) && !a.archived).length;
  const brandArchived = brandId ? brandOf(brandId).status === "archived" : false;
  const clear = () => { setQ(""); setPlatform("all"); setBrand("all"); setStatus("all"); };

  if (brandId && scopedTotal === 0 && archivedCount === 0) {
    return (
      <EmptyState
        icon={Link2Off}
        title="No social accounts yet"
        body={brandArchived ? "This brand is archived, so new accounts can't be added." : `Add illustrative account records for ${brandOf(brandId).name}. Live connections arrive with the production integrations.`}
        action={!brandArchived && <Button onClick={() => openDialog({ kind: "account", brandId })}><PlusCircle /> Add social account</Button>}
      />
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search accounts, handles or brands…" className="h-9 bg-card pl-9" aria-label="Search social accounts" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <FilterSelect label="Platform" value={platform} onChange={setPlatform} options={[{ value: "all", label: "All platforms" }, ...Object.entries(platformMeta).map(([k, m]) => ({ value: k as Platform, label: m.label }))]} />
          {!brandId && <FilterSelect label="Brand" value={brand} onChange={setBrand} className="sm:max-w-56" options={[{ value: "all", label: "All brands" }, ...tree.filter((t) => t.brand.kind !== "enterprise").map((t) => ({ value: t.brand.id, label: `${" ".repeat(Math.max(0, t.depth - 1))}${t.brand.name}` }))]} />}
          <FilterSelect label="Connection status" value={status} onChange={setStatus} options={[{ value: "all", label: "Any status" }, { value: "attention", label: "Needs attention" }, ...(Object.keys(accountStatusMeta) as AccountStatus[]).map((s) => ({ value: s, label: accountStatusMeta[s].label }))]} />
        </div>
        {!compact && !brandArchived && (
          <Button onClick={() => openDialog({ kind: "account", brandId })} className="h-9"><PlusCircle /> Add social account</Button>
        )}
      </div>

      <div className="mt-3 mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span aria-live="polite">{rows.length} account{rows.length === 1 ? "" : "s"}</span>
        <span className="flex items-center gap-3">
          {(q || platform !== "all" || brand !== "all" || status !== "all") && <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={clear}>Clear filters</Button>}
          {archivedCount > 0 && (
            <span className="flex items-center gap-2">
              <Switch id={`arch-${brandId ?? "all"}`} checked={showArchived} onCheckedChange={setShowArchived} />
              <Label htmlFor={`arch-${brandId ?? "all"}`} className="text-xs font-normal text-muted-foreground">Show archived ({archivedCount})</Label>
            </span>
          )}
        </span>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={SearchX} title="No accounts match" body="Try a different search or clear the filters." action={<Button variant="outline" onClick={clear}>Clear filters</Button>} />
      ) : (
        <>
          {/* Cards below lg */}
          <ul className="space-y-2.5 lg:hidden">
            {rows.map((a) => (
              <li key={a.id} className={cn("surface p-3.5", a.archived && "opacity-70")}>
                <div className="flex items-start gap-3">
                  <ChannelIcon channel={a.channel} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium break-words text-ink">{a.displayName}</p>
                    <p className="text-xs break-all text-muted-foreground">{a.handle} · {accountTypeLabel[a.accountType]}</p>
                  </div>
                  <AccountActions account={a} />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <AccountStatusBadge status={a.status} />
                  {a.archived && <span className="text-[11px] font-medium text-muted-foreground">Archived</span>}
                  {!brandId && <Link href={`/brands/${a.brandId}`} className="flex min-w-0 items-center gap-1.5 text-xs text-ink hover:underline"><BrandDot color={brandOf(a.brandId).color} /><span className="truncate">{brandOf(a.brandId).name}</span></Link>}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Last sync: <LastSync a={a} /> · {a.followers ? `${formatCompact(a.followers)} followers` : "No follower data"}</p>
                {a.statusNote && <p className="mt-1.5 text-xs text-coral-ink">{a.statusNote}</p>}
              </li>
            ))}
          </ul>
          {/* Table on large screens */}
          <div className="surface hidden overflow-x-auto lg:block">
            <table className="w-full text-sm">
              <thead className="border-b bg-secondary/40 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Account</th>
                  {!brandId && <th className="px-3 py-2.5 font-medium">Brand</th>}
                  <th className="hidden px-3 py-2.5 font-medium 2xl:table-cell">Type</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium whitespace-nowrap">Last sync</th>
                  <th className="px-3 py-2.5 font-medium">Capabilities</th>
                  <th className="w-12 px-3 py-2.5"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((a) => (
                  <tr key={a.id} className={cn("align-middle hover:bg-secondary/40", a.archived && "opacity-60")}>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-3">
                        <ChannelIcon channel={a.channel} size="lg" />
                        <span className="min-w-0">
                          <span className="block max-w-56 truncate font-medium text-ink" title={a.displayName}>{a.displayName}</span>
                          <span className="block max-w-56 truncate text-xs text-muted-foreground" title={a.handle}>{a.handle}{a.followers ? ` · ${formatCompact(a.followers)} followers` : ""}<span className="2xl:hidden"> · {accountTypeLabel[a.accountType]}</span></span>
                        </span>
                      </span>
                    </td>
                    {!brandId && (
                      <td className="px-3 py-3">
                        <Link href={`/brands/${a.brandId}`} className="flex max-w-44 items-center gap-1.5 hover:underline" title={brandOf(a.brandId).name}>
                          <BrandDot color={brandOf(a.brandId).color} /><span className="truncate">{brandOf(a.brandId).name}</span>
                        </Link>
                      </td>
                    )}
                    <td className="hidden px-3 py-3 whitespace-nowrap text-muted-foreground 2xl:table-cell">{accountTypeLabel[a.accountType]}</td>
                    <td className="px-3 py-3">
                      <AccountStatusBadge status={a.status} />
                      {a.archived && <span className="ml-1.5 text-[11px] font-medium text-muted-foreground">Archived</span>}
                      {a.statusNote && <span className="mt-1 block max-w-56 text-[11px] leading-snug text-muted-foreground">{a.statusNote}</span>}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-xs"><LastSync a={a} /></td>
                    <td className="min-w-[180px] px-3 py-3"><Capabilities a={a} /></td>
                    <td className="px-3 py-3 text-right"><AccountActions account={a} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
