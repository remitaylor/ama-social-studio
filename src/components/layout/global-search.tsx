"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Contact, FileText, ImageIcon, Megaphone, Search } from "lucide-react";
import { assets } from "@/data/assets";
import { campaigns } from "@/data/campaigns";
import { posts } from "@/data/posts";
import { useBrandLookup, useBrands } from "@/lib/org";
import { useWorkspace } from "@/lib/workspace";
import { statusMeta } from "@/lib/status";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from "@/components/ui/command";
import { navItems } from "./nav-config";

/** ⌘K / Ctrl+K search over pages, brands, posts, campaigns and assets (mock records). */
export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { setBrandId } = useWorkspace();
  const brands = useBrands().filter((b) => b.status === "active");
  const brandOf = useBrandLookup();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-border bg-secondary/70 px-3 text-sm text-muted-foreground transition hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 truncate text-left">Search anything…</span>
        <kbd className="hidden rounded border border-border bg-card px-1.5 text-[11px] font-medium sm:inline">⌘K</kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search Social Studio" description="Search pages, brands, posts, campaigns and assets">
        <Command>
        <CommandInput placeholder="Search posts, campaigns, assets, brands…" />
        <CommandList>
          <CommandEmpty>No matches in the demo data.</CommandEmpty>
          <CommandGroup heading="Posts">
            {posts.map((p) => (
              <CommandItem key={p.id} value={`post ${p.title} ${brandOf(p.brandId).name}`} onSelect={() => go(p.status === "in_review" || p.status === "changes_requested" ? "/approvals" : "/content")}>
                <FileText aria-hidden />
                <span className="truncate">{p.title}</span>
                <CommandShortcut className="tracking-normal">{statusMeta[p.status].label}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Campaigns">
            {campaigns.map((c) => (
              <CommandItem key={c.id} value={`campaign ${c.name}`} onSelect={() => go("/campaigns")}>
                <Megaphone aria-hidden /> {c.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Assets">
            {assets.map((a) => (
              <CommandItem key={a.id} value={`asset ${a.name} ${a.tags.join(" ")}`} onSelect={() => go("/assets")}>
                <ImageIcon aria-hidden /> {a.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Switch brand">
            {brands.map((b) => (
              <CommandItem key={b.id} value={`brand ${b.name} ${b.shortName}`} onSelect={() => { setBrandId(b.id); setOpen(false); }}>
                <Building2 aria-hidden /> {b.kind === "enterprise" ? "All AMA brands" : b.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Brand profiles">
            {brands.map((b) => (
              <CommandItem key={b.id} value={`profile ${b.name} ${b.shortName} ${b.legalEntity ?? ""}`} onSelect={() => go(`/brands/${b.id}`)}>
                <Contact aria-hidden /> {b.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Pages">
            {navItems.map((n) => (
              <CommandItem key={n.href} value={`page ${n.label}`} onSelect={() => go(n.href)}>
                <n.icon aria-hidden /> {n.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
