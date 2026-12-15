"use client";

import { useState } from "react";
import { ChevronDown, EyeOff, X } from "lucide-react";
import type { ContentObjective } from "@/types";
import { users } from "@/data/users";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useComposer } from "./composer-context";

export const OBJECTIVES: { value: ContentObjective; label: string }[] = [
  { value: "awareness", label: "Brand awareness" },
  { value: "engagement", label: "Community engagement" },
  { value: "recruitment", label: "Recruitment" },
  { value: "provider_spotlight", label: "Provider spotlight" },
  { value: "patient_education", label: "Patient education" },
  { value: "service_promotion", label: "Service promotion" },
  { value: "event_promotion", label: "Event promotion" },
  { value: "corporate_announcement", label: "Corporate announcement" },
  { value: "other", label: "Other" },
];

/** Internal metadata. Never rendered in social previews or sent to a platform. */
export function OrganizePanel() {
  const { item, update, campaigns, guidelines } = useComposer();
  const [open, setOpen] = useState(true);
  const [tag, setTag] = useState("");
  const pillars = guidelines.pillars;
  const addTag = () => {
    const t = tag.trim().replace(/,+$/, "");
    if (t && !item.tags.includes(t)) update((i) => ({ ...i, tags: [...i.tags, t] }));
    setTag("");
  };

  return (
    <section className="surface" aria-labelledby="organize-heading">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-2 rounded-t-xl px-4 py-3.5 text-left sm:px-5">
        <span>
          <span id="organize-heading" className="block text-sm font-semibold">Internal organization</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground"><EyeOff className="size-3" aria-hidden />Internal only. Never shown in previews or published.</span>
        </span>
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div className="grid gap-3 border-t px-4 pt-3 pb-4 sm:grid-cols-2 sm:px-5">
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="title" className="text-xs text-muted-foreground">Internal title</Label>
            <Input id="title" value={item.title} onChange={(e) => update((i) => ({ ...i, title: e.target.value }))} placeholder="e.g. Careers: nurse practitioner openings, week 2" maxLength={100} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="campaign" className="text-xs text-muted-foreground">Campaign</Label>
            <Select value={item.campaignId ?? "none"} onValueChange={(v) => update((i) => ({ ...i, campaignId: v === "none" ? undefined : v }))}>
              <SelectTrigger id="campaign" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="none">No campaign</SelectItem>
                {campaigns.map((c) => <SelectItem key={c.id} value={c.id}><span className="size-2 rounded-full" style={{ background: c.color }} />{c.name}</SelectItem>)}
                {item.campaignId && !campaigns.some((c) => c.id === item.campaignId) && <SelectItem value={item.campaignId} disabled>Unavailable campaign</SelectItem>}
              </SelectContent>
            </Select>
            {campaigns.length === 0 && <p className="text-[11px] text-muted-foreground">No campaigns include this brand yet.</p>}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pillar" className="text-xs text-muted-foreground">Content pillar</Label>
            <Select value={item.pillar ?? "none"} onValueChange={(v) => update((i) => ({ ...i, pillar: v === "none" ? undefined : v }))}>
              <SelectTrigger id="pillar" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="none">Not set</SelectItem>
                {pillars.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                {item.pillar && !pillars.includes(item.pillar) && <SelectItem value={item.pillar}>{item.pillar} (not in brand pillars)</SelectItem>}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="objective" className="text-xs text-muted-foreground">Objective</Label>
            <Select value={item.objective ?? "none"} onValueChange={(v) => update((i) => ({ ...i, objective: v === "none" ? undefined : (v as ContentObjective) }))}>
              <SelectTrigger id="objective" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent position="popper"><SelectItem value="none">Not set</SelectItem>{OBJECTIVES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="owner" className="text-xs text-muted-foreground">Owner</Label>
            <Select value={item.ownerId} onValueChange={(v) => update((i) => ({ ...i, ownerId: v }))}>
              <SelectTrigger id="owner" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent position="popper">{users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name} · {u.title}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="tags" className="text-xs text-muted-foreground">Internal tags</Label>
            <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border bg-card px-2 py-1.5 focus-within:ring-3 focus-within:ring-ring/30">
              {item.tags.map((t) => (
                <span key={t} className="inline-flex items-center gap-1 rounded-md bg-secondary px-1.5 py-0.5 text-xs">
                  {t}
                  <button type="button" aria-label={`Remove tag ${t}`} onClick={() => update((i) => ({ ...i, tags: i.tags.filter((x) => x !== t) }))} className="rounded hover:bg-border"><X className="size-3" /></button>
                </span>
              ))}
              <input
                id="tags"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } else if (e.key === "Backspace" && !tag && item.tags.length) update((i) => ({ ...i, tags: i.tags.slice(0, -1) })); }}
                onBlur={addTag}
                placeholder={item.tags.length ? "" : "Type a tag and press Enter"}
                className="min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="notes" className="text-xs text-muted-foreground">Internal notes</Label>
            <Textarea id="notes" value={item.notes} onChange={(e) => update((i) => ({ ...i, notes: e.target.value }))} rows={2} placeholder="Context for your team. Not published." maxLength={2000} />
          </div>
        </div>
      )}
    </section>
  );
}
