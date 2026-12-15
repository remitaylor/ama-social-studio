"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, FileImage, Film, ImagePlus, Play, Search, Text, X } from "lucide-react";
import type { Asset, MediaRef } from "@/types";
import { assetById } from "@/data/assets";
import { assetSourceLabel, formatDuration, type AssetSource } from "@/lib/assets";
import { cn } from "@/lib/utils";
import { AssetReviewBadge } from "@/components/shared/asset-review-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useComposer } from "./composer-context";

export const MAX_MEDIA = 10;

/** Selected media with reorder, remove, alt text and preview. */
export function MediaStrip({ media, onChange, label, accent }: { media: MediaRef[]; onChange: (m: MediaRef[]) => void; label?: string; accent?: "custom" }) {
  const [picker, setPicker] = useState(false);
  const [preview, setPreview] = useState<MediaRef | null>(null);
  const [drag, setDrag] = useState<number | null>(null);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= media.length || from === to) return;
    const next = [...media];
    const [m] = next.splice(from, 1);
    next.splice(to, 0, m);
    onChange(next);
  };

  return (
    <div>
      {label && <p className="mb-2 text-xs text-muted-foreground">{label}</p>}
      <ul className="flex flex-wrap gap-2.5" aria-label="Selected media">
        {media.map((m, i) => {
          const a = assetById[m.assetId];
          return (
            <li
              key={m.assetId}
              draggable
              onDragStart={() => setDrag(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => { if (drag !== null) move(drag, i); setDrag(null); }}
              className={cn("group relative w-[124px] overflow-hidden rounded-xl border bg-card", accent === "custom" && "border-violet/40", drag === i && "opacity-50")}
            >
              <button type="button" onClick={() => setPreview(m)} className="relative block aspect-square w-full bg-secondary outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Preview ${a?.name ?? "missing media"}`}>
                {a ? <Image src={a.src} alt="" fill sizes="124px" className="object-cover" /> : <span className="grid h-full place-items-center text-[11px] text-muted-foreground">Unavailable</span>}
                {a?.type === "video" && <span className="absolute inset-0 grid place-items-center"><span className="grid size-8 place-items-center rounded-full bg-black/55 text-white"><Play className="size-4 fill-white" aria-hidden /></span></span>}
                <span className="absolute top-1.5 left-1.5 grid size-5 place-items-center rounded-full bg-ink/80 text-[10px] font-semibold text-white">{i + 1}</span>
              </button>
              <Button variant="secondary" size="icon-xs" className="absolute top-1.5 right-1.5 shadow-sm" aria-label={`Remove ${a?.name ?? "media"}`} onClick={() => onChange(media.filter((x) => x.assetId !== m.assetId))}><X /></Button>
              <div className="space-y-1 p-1.5">
                <p className="truncate text-[11px] font-medium" title={a?.name}>{a?.name ?? "Missing asset"}</p>
                <div className="flex items-center justify-between gap-1">
                  {a && <AssetReviewBadge review={a.review} short />}
                  <span className="flex">
                    <Button variant="ghost" size="icon-xs" aria-label={`Move ${a?.name} earlier`} disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowLeft /></Button>
                    <Button variant="ghost" size="icon-xs" aria-label={`Move ${a?.name} later`} disabled={i === media.length - 1} onClick={() => move(i, i + 1)}><ArrowRight /></Button>
                  </span>
                </div>
                {a?.type === "image" && <AltEditor media={m} asset={a} onChange={(alt) => onChange(media.map((x) => (x.assetId === m.assetId ? { ...x, alt } : x)))} />}
              </div>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={() => setPicker(true)} className="grid aspect-square w-[124px] place-items-center rounded-xl border border-dashed text-xs font-medium text-muted-foreground transition hover:border-violet/50 hover:bg-lavender/30 hover:text-violet-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <span className="grid justify-items-center gap-1.5"><ImagePlus className="size-5" aria-hidden />Add media</span>
          </button>
        </li>
      </ul>
      {picker && <AssetPicker selected={media} onCancel={() => setPicker(false)} onDone={(m) => { onChange(m); setPicker(false); }} />}
      <MediaPreview media={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

function AltEditor({ media, asset, onChange }: { media: MediaRef; asset: Asset; onChange: (alt: string | undefined) => void }) {
  const [draft, setDraft] = useState(media.alt ?? asset.alt);
  const custom = media.alt !== undefined;
  return (
    <Popover onOpenChange={(o) => o && setDraft(media.alt ?? asset.alt)}>
      <PopoverTrigger asChild>
        <button type="button" className={cn("flex w-full items-center gap-1 rounded-md px-1 py-0.5 text-left text-[10px] hover:bg-secondary", custom ? "text-violet-ink" : "text-muted-foreground")}>
          <Text className="size-3 shrink-0" aria-hidden /><span className="truncate">{custom ? "Alt text edited" : "Alt text"}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72" align="start">
        <Label htmlFor={`alt-${media.assetId}`} className="text-xs">Alt text for this post</Label>
        <Textarea id={`alt-${media.assetId}`} value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} className="mt-1.5 text-sm" maxLength={400} />
        <p className="mt-1 text-[11px] text-muted-foreground">Describe what matters in the image for people using screen readers. Library default: “{asset.alt}”</p>
        <div className="mt-2 flex justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={() => onChange(undefined)} disabled={!custom}>Use library text</Button>
          <Button size="sm" onClick={() => onChange(draft.trim() === asset.alt ? undefined : draft.trim())}>Save</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function MediaPreview({ media, onClose }: { media: MediaRef | null; onClose: () => void }) {
  const a = media ? assetById[media.assetId] : undefined;
  return (
    <Dialog open={!!media} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{a?.name ?? "Unavailable media"}</DialogTitle>
          <DialogDescription>{a ? `${a.type === "video" ? `Video placeholder · ${formatDuration(a.durationSec)}` : `Image · ${a.width}×${a.height}`}` : "This asset is no longer in the library."}</DialogDescription>
        </DialogHeader>
        {a && (
          <>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary">
              <Image src={a.src} alt={media?.alt ?? a.alt} fill sizes="640px" className="object-cover" />
              {a.type === "video" && <span className="absolute inset-0 grid place-items-center bg-black/20 text-sm font-semibold text-white"><span className="flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5"><Play className="size-4 fill-white" aria-hidden /> Placeholder video. No playback in the prototype</span></span>}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><AssetReviewBadge review={a.review} /> Alt text: “{media?.alt ?? a.alt}”</div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Pick media from the brand's available assets (own, parent organization, shared, brand kit). */
export function AssetPicker({ selected, onDone, onCancel }: { selected: MediaRef[]; onDone: (m: MediaRef[]) => void; onCancel: () => void }) {
  const { available, brand } = useComposer();
  const [ids, setIds] = useState(selected.map((m) => m.assetId));
  const [q, setQ] = useState("");
  const [source, setSource] = useState<"all" | AssetSource>("all");
  const [type, setType] = useState<"all" | "image" | "video">("all");

  const shown = useMemo(
    () =>
      available.filter(({ asset, source: s }) => {
        if (source !== "all" && s !== source) return false;
        if (type !== "all" && asset.type !== type) return false;
        if (q && !`${asset.name} ${asset.tags.join(" ")} ${asset.alt}`.toLowerCase().includes(q.toLowerCase())) return false;
        return true;
      }),
    [available, q, source, type],
  );

  const toggle = (id: string) => setIds((x) => (x.includes(id) ? x.filter((i) => i !== id) : x.length >= MAX_MEDIA ? x : [...x, id]));
  const sources = [...new Set(available.map((a) => a.source))];

  return (
    <Dialog open onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="flex max-h-[92vh] flex-col gap-3 sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Select media</DialogTitle>
          <DialogDescription>
            Media available to {brand.name}: its own assets, its parent organizations&apos; and assets shared across AMA. Other brands&apos; assets aren&apos;t shown. Uploads arrive with the Asset Library (Prompt 07).
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, tag or description" className="pl-9" aria-label="Search media" />
          </div>
          <Select value={source} onValueChange={(v) => setSource(v as typeof source)}>
            <SelectTrigger className="w-full sm:w-48" aria-label="Filter by brand"><SelectValue /></SelectTrigger>
            <SelectContent position="popper"><SelectItem value="all">All available</SelectItem>{sources.map((s) => <SelectItem key={s} value={s}>{assetSourceLabel[s]}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
            <SelectTrigger className="w-full sm:w-36" aria-label="Filter by media type"><SelectValue /></SelectTrigger>
            <SelectContent position="popper"><SelectItem value="all">All types</SelectItem><SelectItem value="image">Images</SelectItem><SelectItem value="video">Videos</SelectItem></SelectContent>
          </Select>
        </div>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 py-1">
          {shown.length === 0 ? (
            <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No media matches. Try a different filter.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {shown.map(({ asset: a, source: s }) => {
                const idx = ids.indexOf(a.id);
                const on = idx >= 0;
                return (
                  <button key={a.id} type="button" aria-pressed={on} onClick={() => toggle(a.id)} className={cn("overflow-hidden rounded-xl border-2 bg-card text-left outline-none transition focus-visible:ring-3 focus-visible:ring-ring/50", on ? "border-violet" : "border-transparent ring-1 ring-border hover:ring-violet/40")}>
                    <span className="relative block aspect-[4/3] bg-secondary">
                      <Image src={a.src} alt="" fill sizes="220px" className="object-cover" />
                      {a.type === "video" && <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-white"><Film className="size-3" aria-hidden />{formatDuration(a.durationSec)}</span>}
                      <span className={cn("absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full border-2 text-[11px] font-semibold", on ? "border-violet bg-violet text-white" : "border-white bg-black/20 text-transparent")}>{on ? idx + 1 : <Check className="size-3" />}</span>
                      <AssetReviewBadge review={a.review} short className="absolute top-1.5 left-1.5 shadow-sm" />
                    </span>
                    <span className="block p-2">
                      <span className="block truncate text-xs font-medium">{a.name}</span>
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">{a.type === "video" ? <Film className="size-3" aria-hidden /> : <FileImage className="size-3" aria-hidden />}{assetSourceLabel[s]}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <DialogFooter className="items-center gap-3 sm:justify-between">
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <Eye className="size-3.5 shrink-0" aria-hidden />{ids.length} selected{ids.length >= MAX_MEDIA && ` (max ${MAX_MEDIA})`}
            <span className="ml-1 hidden gap-1 sm:flex">{ids.slice(0, 8).map((id) => assetById[id] && <span key={id} className="relative size-7 overflow-hidden rounded-md"><Image src={assetById[id].src} alt="" fill sizes="28px" className="object-cover" /></span>)}</span>
          </span>
          <span className="flex gap-2">
            <Button variant="outline" onClick={onCancel}>Cancel</Button>
            <Button disabled={ids.length === 0 && selected.length === 0} onClick={() => onDone(ids.map((id) => selected.find((m) => m.assetId === id) ?? { assetId: id }))}>Use {ids.length} item{ids.length === 1 ? "" : "s"}</Button>
          </span>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
