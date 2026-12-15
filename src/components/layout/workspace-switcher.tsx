"use client";

import { Building2, Check, ChevronsUpDown } from "lucide-react";
import { brands, childrenOf } from "@/data/brands";
import type { Brand } from "@/types";
import { useWorkspace } from "@/lib/workspace";
import { cn } from "@/lib/utils";
import { BrandAvatar } from "@/components/shared/brand-avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

const subtitle = (b: Brand) => {
  if (b.kind === "enterprise") return "All brands";
  const n = childrenOf(b.id).length;
  if (n) return `${n} practice networks`;
  return b.kind === "network" ? "AMA Practices network" : "Brand";
};

export function WorkspaceSwitcher() {
  const { brandId, brand, setBrandId } = useWorkspace();
  const enterprise = brands[0];
  const orgs = childrenOf("ama-enterprise");

  const Item = ({ b, depth = 0 }: { b: Brand; depth?: number }) => (
    <DropdownMenuItem onSelect={() => setBrandId(b.id)} className={cn("gap-2.5 py-1.5", depth && "pl-7")}>
      {depth ? <span className="size-2 shrink-0 rounded-full" style={{ background: b.color }} aria-hidden /> : <BrandAvatar brand={b} className="size-6 rounded-md text-[9px]" />}
      <span className="flex-1 truncate">{b.name}</span>
      {b.id === brandId && <Check className="size-4 text-violet-ink" aria-label="Selected" />}
    </DropdownMenuItem>
  );

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="h-auto rounded-lg border border-sidebar-border bg-card py-2 data-[state=open]:bg-sidebar-accent" tooltip={brand.name}>
              {brand.kind === "enterprise" ? (
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-ink"><Building2 className="size-4" aria-hidden /></span>
              ) : (
                <BrandAvatar brand={brand} />
              )}
              <span className="grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-semibold text-ink">{brand.name}</span>
                <span className="truncate text-xs text-muted-foreground">{subtitle(brand)}</span>
              </span>
              <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" aria-hidden />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" sideOffset={6} className="w-72">
            <DropdownMenuLabel className="text-xs text-muted-foreground">Brand context</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => setBrandId(enterprise.id)} className="gap-2.5 py-1.5">
              <span className="grid size-6 place-items-center rounded-md bg-secondary"><Building2 className="size-3.5" aria-hidden /></span>
              <span className="flex-1">All AMA brands</span>
              {brandId === enterprise.id && <Check className="size-4 text-violet-ink" aria-label="Selected" />}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {orgs.map((o) => (
                <div key={o.id}>
                  <Item b={o} />
                  {childrenOf(o.id).map((n) => (
                    <Item key={n.id} b={n} depth={1} />
                  ))}
                </div>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
