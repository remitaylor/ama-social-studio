"use client";

import { useMemo } from "react";
import type { BrandId, BrandKind } from "@/types";
import { users } from "@/data/users";
import { eligibleParents, flattenTree, kindLabel, selectableKinds, useBrands, type BrandInput } from "@/lib/org";
import { isHex, readableOn } from "@/lib/color";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export const TIME_ZONES = [
  { value: "America/New_York", label: "Eastern (New York)" },
  { value: "America/Chicago", label: "Central (Chicago)" },
  { value: "America/Denver", label: "Mountain (Denver)" },
  { value: "America/Phoenix", label: "Arizona (Phoenix)" },
  { value: "America/Los_Angeles", label: "Pacific (Los Angeles)" },
];

export const SWATCHES = ["#7864D8", "#4F9BD9", "#80B4E8", "#5DBFB8", "#83CBB6", "#E3B45C", "#F2A58D", "#E98A8A", "#A391EC", "#202438"];

export type BrandFormValue = Required<Pick<BrandInput, "name" | "kind" | "parentId" | "description" | "timeZone" | "color">> & {
  shortName: string;
  website: string;
  legalEntity: string;
  primaryContactId: string;
  secondaryColor: string;
  initials: string;
};

export const emptyBrandForm = (parentId: BrandId = "ama-enterprise"): BrandFormValue => ({
  name: "", shortName: "", kind: "practice", parentId, description: "", website: "", legalEntity: "", primaryContactId: "", timeZone: "America/Chicago", color: "#7864D8", secondaryColor: "", initials: "",
});

export const toInput = (v: BrandFormValue): BrandInput => ({ ...v, secondaryColor: v.secondaryColor || undefined });

type Errors = Partial<Record<keyof BrandFormValue, string>>;

export function validateInfo(v: BrandFormValue): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Brand name is required.";
  if (!v.parentId) e.parentId = "Choose a parent organization.";
  if (v.website && !/^https?:\/\/\S+\.\S+/.test(v.website.trim())) e.website = "Start with http:// or https://";
  return e;
}

export function validateIdentity(v: BrandFormValue): Errors {
  const e: Errors = {};
  if (!isHex(v.color)) e.color = "Use a 6-digit HEX value, like #7864D8.";
  if (v.secondaryColor && !isHex(v.secondaryColor)) e.secondaryColor = "Use a 6-digit HEX value.";
  return e;
}

function Field({ id, label, error, hint, children, className }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive" role="alert">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function ParentSelect({ value, onChange, brandId, id = "parent" }: { value: BrandId; onChange: (v: BrandId) => void; brandId?: BrandId; id?: string }) {
  const brands = useBrands();
  const options = useMemo(() => {
    const ok = new Set(eligibleParents(brands, brandId).map((b) => b.id));
    return flattenTree(brands).filter((t) => ok.has(t.brand.id));
  }, [brands, brandId]);
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full"><SelectValue placeholder="Choose a parent" /></SelectTrigger>
      <SelectContent position="popper" className="max-h-72">
        {options.map(({ brand, depth }) => (
          <SelectItem key={brand.id} value={brand.id} style={{ paddingLeft: 8 + depth * 14 }}>
            {brand.kind === "enterprise" ? "AMA Enterprise (top level)" : brand.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function KindSelect({ value, onChange, id = "kind" }: { value: BrandKind; onChange: (v: BrandKind) => void; id?: string }) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as BrandKind)}>
      <SelectTrigger id={id} className="w-full"><SelectValue /></SelectTrigger>
      <SelectContent position="popper">
        {selectableKinds.map((k) => <SelectItem key={k} value={k}>{kindLabel[k]}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export function BrandInfoFields({ v, set, errors, brandId, isRoot }: { v: BrandFormValue; set: (p: Partial<BrandFormValue>) => void; errors: Errors; brandId?: BrandId; isRoot?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id="b-name" label="Brand name" error={errors.name} className="sm:col-span-2">
        <Input id="b-name" value={v.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Southern Primary Care Warner Robins" maxLength={80} aria-invalid={!!errors.name} />
      </Field>
      {!isRoot && (
        <>
          <Field id="b-kind" label="Brand type"><KindSelect id="b-kind" value={v.kind} onChange={(kind) => set({ kind })} /></Field>
          <Field id="b-parent" label="Parent organization" error={errors.parentId} hint={brandId ? "Brands can't move under themselves or their own sub-brands." : undefined}>
            <ParentSelect id="b-parent" value={v.parentId} onChange={(parentId) => set({ parentId })} brandId={brandId} />
          </Field>
        </>
      )}
      <Field id="b-desc" label="Description" className="sm:col-span-2">
        <Textarea id="b-desc" value={v.description} onChange={(e) => set({ description: e.target.value })} rows={3} placeholder="What this brand is and who it serves." />
      </Field>
      <Field id="b-web" label="Website (optional)" error={errors.website}>
        <Input id="b-web" type="url" inputMode="url" value={v.website} onChange={(e) => set({ website: e.target.value })} placeholder="https://" aria-invalid={!!errors.website} />
      </Field>
      <Field id="b-tz" label="Default time zone">
        <Select value={v.timeZone} onValueChange={(timeZone) => set({ timeZone })}>
          <SelectTrigger id="b-tz" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent position="popper">{TIME_ZONES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
        </Select>
      </Field>
    </div>
  );
}

export function AdminFields({ v, set }: { v: BrandFormValue; set: (p: Partial<BrandFormValue>) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id="b-short" label="Short name" hint="Used where space is tight (charts, chips).">
        <Input id="b-short" value={v.shortName} onChange={(e) => set({ shortName: e.target.value })} maxLength={24} />
      </Field>
      <Field id="b-legal" label="Associated legal entity (optional)" hint="Informational only.">
        <Input id="b-legal" value={v.legalEntity} onChange={(e) => set({ legalEntity: e.target.value })} />
      </Field>
      <Field id="b-contact" label="Primary contact">
        <Select value={v.primaryContactId || "none"} onValueChange={(x) => set({ primaryContactId: x === "none" ? "" : x })}>
          <SelectTrigger id="b-contact" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="none">Not assigned</SelectItem>
            {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name} · {u.title}</SelectItem>)}
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}

export function ColorField({ id, label, value, onChange, error, optional }: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string; optional?: boolean }) {
  const valid = isHex(value);
  return (
    <Field id={id} label={label} error={error}>
      <div className="flex items-center gap-2">
        <label className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border" style={{ background: valid ? value : "transparent" }}>
          <span className="sr-only">Pick {label.toLowerCase()}</span>
          <input type="color" value={valid ? value : "#ffffff"} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
        <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={optional ? "Optional, e.g. #202438" : "#7864D8"} className="font-mono uppercase placeholder:font-sans placeholder:normal-case" maxLength={7} aria-invalid={!!error} />
      </div>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {SWATCHES.map((c) => (
          <button key={c} type="button" onClick={() => onChange(c)} className={cn("size-5 rounded-md border border-black/5 outline-none focus-visible:ring-2 focus-visible:ring-ring", value.toUpperCase() === c && "ring-2 ring-violet ring-offset-1")} style={{ background: c }} aria-label={`Use ${c}`} />
        ))}
      </div>
    </Field>
  );
}

export function BrandMarkPreview({ v }: { v: Pick<BrandFormValue, "name" | "initials" | "color" | "secondaryColor"> }) {
  const color = isHex(v.color) ? v.color : "#9AA0B4";
  const initials = (v.initials || v.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("") || "B").slice(0, 3).toUpperCase();
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-secondary/40 p-3">
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl text-lg font-bold" style={{ background: color, color: readableOn(color) }}>{initials}</span>
      <div className="min-w-0">
        <p className="truncate font-semibold">{v.name || "New brand"}</p>
        <p className="text-xs text-muted-foreground">Initials mark used until an approved logo is added.</p>
        <span className="mt-1.5 flex gap-1">
          <span className="h-2 w-8 rounded-full" style={{ background: color }} />
          {isHex(v.secondaryColor) && <span className="h-2 w-8 rounded-full" style={{ background: v.secondaryColor }} />}
        </span>
      </div>
    </div>
  );
}
