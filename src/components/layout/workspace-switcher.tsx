"use client";

import Link from "next/link";
import { Building2, Check, ChevronsUpDown, Settings2 } from "lucide-react";
import type { Brand } from "@/types";
import { childrenOf, kindLabel, useBrands, useBrandTree } from "@/lib/org";
import { useWorkspace } from "@/lib/workspace";
import { BrandAvatar } from "@/components/shared/brand-avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

export function WorkspaceSwitcher() {
  const { brandId, brand, setBrandId } = useWorkspace();
  const brands = useBrands();
  const tree = useBrandTree();

  const subtitle = (b: Brand) => {
    if (b.kind === "enterprise") return "All brands";
    const n = childrenOf(brands, b.id).length;
    const base = b.status === "archived" ? "Archived" : kindLabel[b.kind];
    return n ? `${base} · ${n} sub-brand${n === 1 ? "" : "s"}` : base;
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="h-auto rounded-lg border border-sidebar-border bg-card py-2 data-[state=open]:bg-sidebar-accent" tooltip={brand.name} title={brand.name}>
              {brand.kind === "enterprise" ? (
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-ink"><Building2 className="size-4" aria-hidden /></span>
              ) : (
                <BrandAvatar brand={brand} />
              )}
              <span className="grid min-w-0 flex-1 text-left leading-tight">
                <span className="line-clamp-2 text-sm font-semibold break-words text-ink">{brand.name}</span>
                <span className="truncate text-xs text-muted-foreground">{subtitle(brand)}</span>
              </span>
              <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" sideOffset={6} className="max-h-[min(70vh,560px)] w-80 max-w-[calc(100vw-24px)]">
            <DropdownMenuLabel className="text-xs text-muted-foreground">Brand context</DropdownMenuLabel>
            {tree.map(({ brand: b, depth }) => (
              <DropdownMenuItem key={b.id} onSelect={() => setBrandId(b.id)} className="items-start gap-2.5 py-1.5" style={{ paddingLeft: 8 + Math.max(0, depth - 1) * 16 }} title={b.name}>
                {b.kind === "enterprise" ? (
                  <span className="grid size-6 shrink-0 place-items-center rounded-md bg-secondary"><Building2 className="size-3.5" aria-hidden /></span>
                ) : depth > 1 ? (
                  <span className="mt-1.5 ml-2 size-2 shrink-0 rounded-full" style={{ background: b.color }} aria-hidden />
                ) : (
                  <BrandAvatar brand={b} className="size-6 rounded-md text-[9px]" />
                )}
                <span className="min-w-0 flex-1 leading-snug break-words">{b.kind === "enterprise" ? "All AMA brands" : b.name}</span>
                {b.id === brandId && <Check className="mt-0.5 size-4 shrink-0 text-violet-ink" aria-label="Selected" />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/brands" className="gap-2.5"><Settings2 className="size-4" aria-hidden />Manage brands</Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
