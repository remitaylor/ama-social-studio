"use client";

import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { AlertTriangle, ArrowUpRight, BookOpen, Copy, Plus } from "lucide-react";
import { assetById } from "@/data/assets";
import { cn } from "@/lib/utils";
import { AssetReviewBadge } from "@/components/shared/asset-review-badge";
import { BrandAvatar } from "@/components/shared/brand-avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useComposer } from "./composer-context";

/**
 * Brand guidance drawer. Reads the selected brand's Brand Kit and Content Guidelines directly
 * (nothing is copied into the post) and can insert snippets into the caption being edited.
 * Non-modal, so the editor stays usable while it's open.
 */
export function BrandGuide({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { brand, guidelines: g, kit, insertRef, tab, brandUnavailable, update, item } = useComposer();
  const insert = (text: string) => {
    if (!insertRef.current) return toast.info("Open a caption to insert into", { description: "Select the Master caption tab or a customized account." });
    insertRef.current(text);
    toast.success("Inserted", { description: tab === "master" ? "Added to the master caption." : "Added to this account's caption." });
  };
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied");
    } catch {
      toast.error("Couldn't copy.");
    }
  };
  const illustrative = g.approval === "illustrative";
  const empty = !g.voice && !g.audiences.length && !g.pillars.length && !g.ctas.length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange} modal={false}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md" onInteractOutside={(e) => e.preventDefault()} aria-describedby="guide-desc">
        <SheetHeader className="sticky top-0 z-10 border-b bg-popover p-4 pr-12">
          <SheetTitle className="flex items-center gap-2"><BookOpen className="size-4 text-violet" aria-hidden />Brand guide</SheetTitle>
          <SheetDescription id="guide-desc" className="flex items-center gap-2">
            <BrandAvatar brand={brand} className="size-5 rounded-md text-[8px]" />
            <span className="truncate">{brandUnavailable ? "Unavailable brand" : brand.name}</span>
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 p-4">
          {illustrative && (
            <p className="flex items-start gap-2 rounded-lg border border-dashed border-amber/60 bg-amber-soft/50 p-2.5 text-xs text-amber-ink">
              <AlertTriangle className="mt-px size-3.5 shrink-0" aria-hidden />
              Illustrative guidelines for the prototype, not approved marketing or compliance policy.
            </p>
          )}
          {empty ? (
            <div className="rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground">
              No guidelines are configured for this brand yet.
              {!brandUnavailable && <Link href={`/brands/${brand.id}?tab=guidelines`} className="mt-2 block font-semibold text-violet-ink hover:underline">Set up content guidelines</Link>}
            </div>
          ) : (
            <>
              {g.description && <Block title="About"><p className="text-sm">{g.description}</p></Block>}
              {g.audiences.length > 0 && <Block title="Target audiences"><Bullets items={g.audiences} /></Block>}
              {(g.voice || g.toneTraits.length > 0) && (
                <Block title="Voice and tone">
                  {g.voice && <p className="text-sm">{g.voice}</p>}
                  {g.toneTraits.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{g.toneTraits.map((t) => <span key={t} className="rounded-full bg-secondary px-2 py-0.5 text-xs">{t}</span>)}</div>}
                </Block>
              )}
              {g.pillars.length > 0 && (
                <Block title="Content pillars">
                  <div className="flex flex-wrap gap-1.5">
                    {g.pillars.map((p) => (
                      <button key={p} type="button" onClick={() => { update((i) => ({ ...i, pillar: p })); toast.success(`Pillar set to ${p}`); }} className={cn("rounded-full border px-2 py-0.5 text-xs hover:border-violet/50", item.pillar === p && "border-violet bg-lavender text-violet-ink")} title="Use as this post's pillar">
                        {p}
                      </button>
                    ))}
                  </div>
                </Block>
              )}
              <div className="grid grid-cols-2 gap-4">
                <Block title="Preferred terms"><Chips items={g.preferredTerms} tone="mint" /></Block>
                <Block title="Avoid"><Chips items={g.avoidTerms} tone="coral" /></Block>
              </div>
              <Block title="Approved messaging">
                {g.approvedMessages.length ? <Snippets items={g.approvedMessages} onInsert={insert} onCopy={copy} /> : <p className="text-xs text-muted-foreground">No approved messaging has been added for this brand. Marketing can add it under Content guidelines.</p>}
              </Block>
              <Block title="Calls to action">{g.ctas.length ? <Snippets items={g.ctas} onInsert={insert} onCopy={copy} /> : <None />}</Block>
              <Block title="Hashtags">
                {g.hashtags.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {g.hashtags.map((h) => <button key={h} type="button" onClick={() => insert(h)} className="inline-flex items-center gap-1 rounded-full bg-lavender px-2 py-0.5 text-xs font-medium text-violet-ink hover:bg-violet hover:text-white" title="Insert"><Plus className="size-3" aria-hidden />{h}</button>)}
                  </div>
                ) : <None />}
              </Block>
              <Block title="Disclaimers">{g.disclaimers.length ? <Snippets items={g.disclaimers} onInsert={(t) => insert(`\n\n${t}`)} onCopy={copy} /> : <p className="text-xs text-muted-foreground">No standard disclaimer for this brand.</p>}</Block>
              {g.sensitive.length > 0 && <Block title="Sensitive content"><Bullets items={g.sensitive} /></Block>}
            </>
          )}

          <Block title="Brand colors">
            <div className="flex flex-wrap gap-2">
              {kit.colors.map((c) => (
                <button key={c.id} type="button" onClick={() => copy(c.hex)} className="flex items-center gap-1.5 rounded-lg border p-1 pr-2 text-xs hover:border-violet/40" title={`Copy ${c.hex}`}>
                  <span className="size-6 rounded-md border" style={{ background: c.hex }} />
                  <span className="text-left leading-tight"><span className="block font-medium">{c.name}</span><span className="font-mono text-[10px] text-muted-foreground">{c.hex}</span></span>
                </button>
              ))}
            </div>
          </Block>
          {kit.imageryAssetIds.length > 0 && (
            <Block title="Brand imagery">
              <div className="grid grid-cols-3 gap-2">
                {kit.imageryAssetIds.map((id) => assetById[id]).filter(Boolean).map((a) => (
                  <figure key={a.id} className="relative overflow-hidden rounded-lg border" title={a.name}>
                    <div className="relative aspect-square"><Image src={a.src} alt={a.alt} fill sizes="120px" className="object-cover" /></div>
                    <AssetReviewBadge review={a.review} short className="absolute top-1 left-1" />
                  </figure>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">Add these from Media → Add media.</p>
            </Block>
          )}

          {!brandUnavailable && (
            <Button asChild variant="outline" className="w-full">
              <Link href={`/brands/${brand.id}?tab=guidelines`}>Open full brand profile <ArrowUpRight /></Link>
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{title}</h3>
      {children}
    </section>
  );
}

const None = () => <p className="text-xs text-muted-foreground">None configured.</p>;

function Bullets({ items }: { items: string[] }) {
  return <ul className="list-disc space-y-0.5 pl-4 text-sm marker:text-muted-foreground">{items.map((i) => <li key={i}>{i}</li>)}</ul>;
}

function Chips({ items, tone }: { items: string[]; tone: "mint" | "coral" }) {
  if (!items.length) return <None />;
  return <div className="flex flex-wrap gap-1">{items.map((i) => <span key={i} className={cn("rounded-md px-1.5 py-0.5 text-xs", tone === "mint" ? "bg-mint-soft text-mint-ink" : "bg-coral-soft text-coral-ink")}>{i}</span>)}</div>;
}

function Snippets({ items, onInsert, onCopy }: { items: string[]; onInsert: (t: string) => void; onCopy: (t: string) => void }) {
  return (
    <ul className="space-y-1.5">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-2 rounded-lg border p-2 text-sm">
          <span className="min-w-0 flex-1">{t}</span>
          <Button variant="ghost" size="icon-xs" aria-label={`Copy: ${t}`} onClick={() => onCopy(t)}><Copy /></Button>
          <Button variant="outline" size="xs" onClick={() => onInsert(t)}><Plus /> Insert</Button>
        </li>
      ))}
    </ul>
  );
}
