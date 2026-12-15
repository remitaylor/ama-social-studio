"use client";

import { AlertTriangle, Building2, CheckCircle2, Link2, MoreHorizontal, Plus, RotateCcw } from "lucide-react";
import { accountHealth, useAccounts, useBrands } from "@/lib/org";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/shared/page-header";
import { DemoBadge } from "@/components/shared/demo-badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AccountsInventory } from "./accounts-inventory";
import { BrandDialogs } from "./brand-dialogs";
import { BrandDirectory } from "./brand-directory";
import { HierarchyTree } from "./hierarchy-tree";
import { openDialog } from "./dialog-state";
import { useQueryState } from "./bits";

export function BrandsView() {
  const brands = useBrands();
  const accounts = useAccounts();
  const [tab, setTab] = useQueryState("tab", "brands");
  const active = brands.filter((b) => b.status === "active" && b.kind !== "enterprise").length;
  const h = accountHealth(accounts);

  const metrics = [
    { label: "Active brands", value: active, sub: `${brands.filter((b) => b.status === "archived").length} archived`, icon: Building2, tone: "bg-lavender text-violet-ink", onClick: () => setTab("brands") },
    { label: "Social accounts", value: h.total, sub: `${new Set(accounts.map((a) => a.channel)).size} platforms`, icon: Link2, tone: "bg-sky-soft text-sky-ink", onClick: () => setTab("accounts") },
    { label: "Healthy connections", value: h.healthy, sub: "Connected (Demo)", icon: CheckCircle2, tone: "bg-mint-soft text-mint-ink", onClick: () => setTab("accounts") },
    { label: "Need attention", value: h.attention, sub: "Reconnect, error or disconnected", icon: AlertTriangle, tone: "bg-coral-soft text-coral-ink", onClick: () => setTab("accounts") },
  ];

  return (
    <>
      <PageHeader
        title="Brands & Accounts"
        description="Manage your brand portfolio and social presence."
        actions={
          <>
            <DemoBadge className="hidden md:inline-flex" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon-lg" aria-label="More options"><MoreHorizontal /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onSelect={() => openDialog({ kind: "account" })}><Link2 /> Add social account</DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onSelect={() => openDialog({ kind: "reset" })}><RotateCcw /> Reset brand demo data…</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button size="lg" onClick={() => openDialog({ kind: "add-brand" })}><Plus /> Add brand</Button>
          </>
        }
      />

      <section aria-label="Portfolio summary" className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {metrics.map((m) => (
          <button key={m.label} type="button" onClick={m.onClick} className="surface p-4 text-left transition hover:border-violet/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[13px] font-medium text-muted-foreground">{m.label}</p>
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", m.tone)}><m.icon className="size-4" aria-hidden /></span>
            </div>
            <p className="mt-1 text-2xl font-bold tabular-nums text-ink sm:text-[28px]">{m.value}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{m.sub}</p>
          </button>
        ))}
      </section>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="brands" className="px-3">All brands</TabsTrigger>
          <TabsTrigger value="accounts" className="px-3">Social accounts</TabsTrigger>
          <TabsTrigger value="hierarchy" className="px-3">Hierarchy</TabsTrigger>
        </TabsList>
        <TabsContent value="brands"><BrandDirectory /></TabsContent>
        <TabsContent value="accounts"><AccountsInventory /></TabsContent>
        <TabsContent value="hierarchy"><HierarchyTree /></TabsContent>
      </Tabs>

      <BrandDialogs />
    </>
  );
}
