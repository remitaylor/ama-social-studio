"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, Copy, FileText, ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { Brand, BrandColor, BrandDocument, BrandKit, BrandLogo } from "@/types";
import { assets, assetById } from "@/data/assets";
import { kitFor, org, useOrg } from "@/lib/org";
import { isHex, readableOn } from "@/lib/color";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IllustrativeNote } from "./bits";
import { AssetReviewBadge } from "@/components/shared/asset-review-badge";
import { SaveBar, useDraft } from "./save-bar";

const FONTS = ["Plus Jakarta Sans", "Inter", "Source Sans 3", "Merriweather", "Lato", "Open Sans", "Georgia"];

export function BrandKitTab({ brand }: { brand: Brand }) {
  const state = useOrg();
  const saved = kitFor(state, brand);
  const { draft, set, dirty, reset } = useDraft<BrandKit>(saved);
  const [picker, setPicker] = useState(false);
  const readOnly = brand.status === "archived";

  const save = () => {
    const bad = draft.colors.find((c) => !isHex(c.hex));
    if (bad) return toast.error(`"${bad.name}" needs a valid HEX value, like #7864D8.`);
    if (!draft.colors.some((c) => c.role === "primary")) return toast.error("Keep at least one primary color.");
    org.setKit(draft);
    toast.success("Brand kit saved", { description: "Saved in this browser." });
  };

  const updateColor = (id: string, p: Partial<BrandColor>) => set({ colors: draft.colors.map((c) => (c.id === id ? { ...c, ...p } : c)) });

  return (
    <div className={cn("grid gap-5", readOnly && "pointer-events-none opacity-80")} aria-disabled={readOnly}>
      <IllustrativeNote>
        Illustrative brand kit. These are placeholder marks and suggested values, not official AMA logos or approved brand guidelines. Replace them with approved materials from marketing.
      </IllustrativeNote>

      <section className="surface p-5">
        <h2 className="font-semibold">Logos</h2>
        <p className="text-xs text-muted-foreground">Logo file uploads arrive with the Asset Library (Prompt 07). Initials-based placeholders are shown until then.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <LogoCard title="Primary logo" logo={draft.logos.primary} onChange={(l) => set({ logos: { ...draft.logos, primary: l } })}>
            <span className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-xl text-sm font-bold" style={{ background: brand.color, color: readableOn(brand.color) }}>{brand.initials}</span>
              <span className="text-base leading-tight font-bold" style={{ fontFamily: `"${draft.typography.heading}", var(--font-jakarta)` }}>{brand.name}</span>
            </span>
          </LogoCard>
          <LogoCard title="Secondary logo" logo={draft.logos.secondary} onChange={(l) => set({ logos: { ...draft.logos, secondary: l } })} dark>
            <span className="text-base font-bold text-white" style={{ fontFamily: `"${draft.typography.heading}", var(--font-jakarta)` }}>{brand.shortName}</span>
          </LogoCard>
          <LogoCard title="Icon / brand mark" logo={draft.logos.mark} onChange={(l) => set({ logos: { ...draft.logos, mark: l } })}>
            <span className="grid size-14 place-items-center rounded-2xl text-lg font-bold" style={{ background: brand.color, color: readableOn(brand.color) }}>{brand.initials}</span>
          </LogoCard>
        </div>
      </section>

      <section className="surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Color palette</h2>
            <p className="text-xs text-muted-foreground">Click a HEX code to copy it. The app-wide brand color (dots, charts, calendar) is set in Settings.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => set({ colors: [...draft.colors, { id: `c-${Date.now().toString(36)}`, name: "Accent", hex: "#83CBB6", role: "accent" }] })}><Plus /> Add color</Button>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {draft.colors.map((c) => (
            <ColorCard key={c.id} c={c} onChange={(p) => updateColor(c.id, p)} onRemove={() => set({ colors: draft.colors.filter((x) => x.id !== c.id) })} />
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="surface p-5">
          <h2 className="font-semibold">Typography</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {(["heading", "body"] as const).map((k) => (
              <div key={k} className="grid gap-1.5">
                <Label htmlFor={`font-${k}`}>{k === "heading" ? "Headings" : "Body text"}</Label>
                <Select value={draft.typography[k]} onValueChange={(v) => set({ typography: { ...draft.typography, [k]: v } })}>
                  <SelectTrigger id={`font-${k}`} className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent position="popper">{FONTS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            ))}
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="font-notes">Notes</Label>
              <Input id="font-notes" value={draft.typography.notes} onChange={(e) => set({ typography: { ...draft.typography, notes: e.target.value } })} />
            </div>
          </div>
          <div className="mt-4 rounded-xl border bg-secondary/40 p-4">
            <p className="text-xl font-bold" style={{ fontFamily: `"${draft.typography.heading}", var(--font-jakarta)` }}>Care close to home</p>
            <p className="mt-1 text-sm text-muted-foreground" style={{ fontFamily: `"${draft.typography.body}", var(--font-jakarta)` }}>Walk-in flu shots are available this week at every clinic. No appointment needed.</p>
            <p className="mt-2 text-[11px] text-muted-foreground">Preview uses the font if it&apos;s installed on this device.</p>
          </div>
        </section>

        <section className="surface p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Brand guideline documents</h2>
            <AddDocument onAdd={(d) => set({ documents: [...draft.documents, d] })} />
          </div>
          {draft.documents.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground">No documents listed yet. Add references to approved guideline files. Uploads arrive in Prompt 07.</p>
          ) : (
            <ul className="mt-4 divide-y rounded-lg border">
              {draft.documents.map((d) => (
                <li key={d.id} className="flex items-center gap-3 p-3">
                  <span className="grid size-9 place-items-center rounded-lg bg-sky-soft text-sky-ink"><FileText className="size-4" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{d.name}</span>
                    <span className="block text-xs text-muted-foreground capitalize">{d.kind} · added {formatDate(d.updatedAt)} · reference only</span>
                  </span>
                  <Button variant="ghost" size="icon-sm" aria-label={`Remove ${d.name}`} onClick={() => set({ documents: draft.documents.filter((x) => x.id !== d.id) })}><Trash2 /></Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Brand imagery</h2>
            <p className="text-xs text-muted-foreground">Photos from the Asset Library that represent this brand. Each shows its review status. Demo images are AI-generated placeholders, not approved marketing assets.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setPicker(true)}><ImagePlus /> Choose images</Button>
        </div>
        {draft.imageryAssetIds.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground">No imagery selected.</p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {draft.imageryAssetIds.map((id) => assetById[id]).filter(Boolean).map((a) => (
              <figure key={a.id} className="group relative overflow-hidden rounded-xl border">
                <div className="relative aspect-[4/3]"><Image src={a.src} alt={a.alt} fill sizes="200px" className="object-cover" /></div>
                <AssetReviewBadge review={a.review} short className="absolute top-1.5 left-1.5 shadow-sm" />
                <figcaption className="truncate p-2 text-xs font-medium">{a.name}</figcaption>
                <Button variant="secondary" size="icon-sm" className="absolute top-1.5 right-1.5 opacity-90" aria-label={`Remove ${a.name}`} onClick={() => set({ imageryAssetIds: draft.imageryAssetIds.filter((x) => x !== a.id) })}><X /></Button>
              </figure>
            ))}
          </div>
        )}
      </section>

      {picker && <ImagePicker selected={draft.imageryAssetIds} onDone={(ids) => { set({ imageryAssetIds: ids }); setPicker(false); }} onCancel={() => setPicker(false)} />}
      <SaveBar dirty={dirty} onSave={save} onDiscard={reset} />
    </div>
  );
}

function LogoCard({ title, logo, onChange, dark, children }: { title: string; logo?: BrandLogo; onChange: (l: BrandLogo | undefined) => void; dark?: boolean; children: React.ReactNode }) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(logo?.label ?? "");
  const [note, setNote] = useState(logo?.note ?? "");
  return (
    <div className="overflow-hidden rounded-xl border">
      <div className={cn("grid h-28 place-items-center px-4", dark ? "bg-ink" : "bg-[radial-gradient(circle,_#e6e8f0_1px,_transparent_1px)] [background-size:12px_12px]")}>{children}</div>
      <div className="border-t p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">{title}</p>
          {!editing && <Button variant="ghost" size="icon-sm" aria-label={`Edit ${title}`} onClick={() => { setLabel(logo?.label ?? ""); setNote(logo?.note ?? ""); setEditing(true); }}><Pencil /></Button>}
        </div>
        {editing ? (
          <div className="mt-2 grid gap-2">
            <Input aria-label={`${title} description`} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Full-color horizontal wordmark" />
            <Input aria-label={`${title} note`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Usage note (optional)" />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
              <Button size="sm" onClick={() => { onChange(label.trim() ? { label: label.trim(), note: note.trim() || undefined } : undefined); setEditing(false); }}><Check /> Done</Button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-0.5 text-xs text-ink/80">{logo?.label ?? "Not provided"}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{logo?.note ?? "Placeholder shown."}</p>
          </>
        )}
      </div>
    </div>
  );
}

function ColorCard({ c, onChange, onRemove }: { c: BrandColor; onChange: (p: Partial<BrandColor>) => void; onRemove: () => void }) {
  const valid = isHex(c.hex);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.hex.toUpperCase());
      toast.success(`Copied ${c.hex.toUpperCase()}`);
    } catch {
      toast.error("Couldn't copy. Select the HEX value and copy it manually.");
    }
  };
  return (
    <div className="overflow-hidden rounded-xl border">
      <div className="relative h-24" style={{ background: valid ? c.hex : "repeating-linear-gradient(45deg,#f1f2f6,#f1f2f6 6px,#fff 6px,#fff 12px)" }}>
        <button type="button" onClick={copy} disabled={!valid} className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/25 px-2 py-1 font-mono text-xs font-semibold backdrop-blur-sm outline-none focus-visible:ring-2 focus-visible:ring-white" style={{ color: valid ? readableOn(c.hex) === "#FFFFFF" ? "#fff" : "#202438" : "#202438", background: valid && readableOn(c.hex) !== "#FFFFFF" ? "rgba(255,255,255,.55)" : undefined }} aria-label={`Copy ${c.hex}`}>
          {c.hex.toUpperCase()} <Copy className="size-3" aria-hidden />
        </button>
        <label className="absolute top-2 right-2 grid size-7 cursor-pointer place-items-center rounded-md bg-white/80 text-ink">
          <Pencil className="size-3.5" aria-hidden /><span className="sr-only">Pick color for {c.name}</span>
          <input type="color" value={valid ? c.hex : "#ffffff"} onChange={(e) => onChange({ hex: e.target.value.toUpperCase() })} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
      </div>
      <div className="grid gap-2 p-3">
        <div className="flex gap-2">
          <Input aria-label="Color name" value={c.name} onChange={(e) => onChange({ name: e.target.value })} className="h-8" />
          <Button variant="ghost" size="icon-sm" aria-label={`Remove ${c.name}`} onClick={onRemove}><Trash2 /></Button>
        </div>
        <div className="flex gap-2">
          <Input aria-label="HEX value" value={c.hex} onChange={(e) => onChange({ hex: e.target.value })} className={cn("h-8 font-mono uppercase", !valid && "border-destructive")} maxLength={7} />
          <Select value={c.role} onValueChange={(v) => onChange({ role: v as BrandColor["role"] })}>
            <SelectTrigger className="h-8 w-32" aria-label="Color role" size="sm"><SelectValue /></SelectTrigger>
            <SelectContent position="popper"><SelectItem value="primary">Primary</SelectItem><SelectItem value="secondary">Secondary</SelectItem><SelectItem value="accent">Accent</SelectItem></SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

function AddDocument({ onAdd }: { onAdd: (d: BrandDocument) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<BrandDocument["kind"]>("guidelines");
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => { setName(""); setOpen(true); }}><Plus /> Add</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; onAdd({ id: `d-${Date.now().toString(36)}`, name: name.trim(), kind, updatedAt: new Date().toISOString() }); setOpen(false); }} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Add guideline document</DialogTitle>
              <DialogDescription>Records a reference to a document. File uploads arrive with the Asset Library.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-1.5"><Label htmlFor="doc-name">Document name</Label><Input id="doc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Brand standards 2027.pdf" required /></div>
            <div className="grid gap-1.5">
              <Label htmlFor="doc-kind">Type</Label>
              <Select value={kind} onValueChange={(v) => setKind(v as BrandDocument["kind"])}>
                <SelectTrigger id="doc-kind" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent position="popper"><SelectItem value="guidelines">Guidelines</SelectItem><SelectItem value="template">Template</SelectItem><SelectItem value="policy">Policy</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
              </Select>
            </div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Add document</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ImagePicker({ selected, onDone, onCancel }: { selected: string[]; onDone: (ids: string[]) => void; onCancel: () => void }) {
  const [ids, setIds] = useState(selected);
  return (
    <Dialog open onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Choose brand imagery</DialogTitle>
          <DialogDescription>{ids.length} selected from the Asset Library.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {assets.filter((a) => a.type === "image").map((a) => {
            const on = ids.includes(a.id);
            return (
              <button key={a.id} type="button" aria-pressed={on} onClick={() => setIds((x) => (on ? x.filter((i) => i !== a.id) : [...x, a.id]))} className={cn("relative aspect-square overflow-hidden rounded-lg border-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50", on ? "border-violet" : "border-transparent")} title={a.name}>
                <Image src={a.src} alt={a.name} fill sizes="140px" className="object-cover" />
                {on && <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-violet text-white"><Check className="size-3" aria-hidden /></span>}
              </button>
            );
          })}
        </div>
        <DialogFooter><Button variant="outline" onClick={onCancel}>Cancel</Button><Button onClick={() => onDone(ids)}>Use {ids.length} image{ids.length === 1 ? "" : "s"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
