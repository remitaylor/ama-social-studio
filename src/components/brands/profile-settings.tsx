"use client";

import { useState } from "react";
import { Archive, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import type { Brand } from "@/types";
import { org } from "@/lib/org";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { AdminFields, BrandInfoFields, ColorField, toInput, validateIdentity, validateInfo, type BrandFormValue } from "./brand-form";
import { openDialog } from "./dialog-state";
import { SaveBar, useDraft } from "./save-bar";

const fromBrand = (b: Brand): BrandFormValue => ({
  name: b.name,
  shortName: b.shortName,
  kind: b.kind === "enterprise" ? "organization" : b.kind,
  parentId: b.parentId ?? "",
  description: b.description,
  website: b.website ?? "",
  legalEntity: b.legalEntity ?? "",
  primaryContactId: b.primaryContactId ?? "",
  timeZone: b.timeZone,
  color: b.color,
  secondaryColor: b.secondaryColor ?? "",
  initials: b.initials,
});

export function SettingsTab({ brand }: { brand: Brand }) {
  const { draft, set, dirty, reset } = useDraft<BrandFormValue>(fromBrand(brand));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const root = brand.kind === "enterprise";
  const archived = brand.status === "archived";

  const update = (p: Partial<BrandFormValue>) => { set(p); setErrors({}); };

  function save() {
    const e = { ...(root ? {} : validateInfo(draft)), ...validateIdentity(draft) } as Record<string, string>;
    if (root && !draft.name.trim()) e.name = "Brand name is required.";
    setErrors(e);
    if (Object.keys(e).length) return toast.error("Check the highlighted fields.");
    const r = org.updateBrand(brand.id, toInput(draft));
    if (!r.ok) return toast.error("Couldn't save", { description: r.error });
    toast.success("Brand settings saved", { description: "Changes appear across Social Studio." });
  }

  return (
    <div className="grid gap-5">
      <section className="surface p-5">
        <h2 className="font-semibold">Brand details</h2>
        <p className="mb-4 text-xs text-muted-foreground">ID <code className="rounded bg-secondary px-1">{brand.id}</code> · created {formatDate(brand.createdAt, { month: "short", day: "numeric", year: "numeric" })}{brand.isLocal ? " in this browser" : " (demo seed)"}</p>
        <BrandInfoFields v={draft} set={update} errors={errors} brandId={brand.id} isRoot={root} />
      </section>

      <section className="surface p-5">
        <h2 className="mb-4 font-semibold">Administration</h2>
        <AdminFields v={draft} set={update} />
      </section>

      <section className="surface p-5">
        <h2 className="font-semibold">Default brand color</h2>
        <p className="mb-4 text-xs text-muted-foreground">Used for brand dots, charts, cards and calendar color-coding across Social Studio.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorField id="s-color" label="Brand color" value={draft.color} onChange={(color) => update({ color })} error={errors.color} />
          {!root && <ColorField id="s-color2" label="Secondary color" value={draft.secondaryColor} onChange={(secondaryColor) => update({ secondaryColor })} error={errors.secondaryColor} optional />}
        </div>
      </section>

      {!root && (
        <section className="surface border-coral/40 p-5">
          <h2 className="font-semibold">Brand status</h2>
          {archived ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Archived{brand.archivedAt ? ` on ${formatDate(brand.archivedAt, { month: "short", day: "numeric", year: "numeric" })}` : ""}. Restoring makes it available for new posts again.</p>
              <Button variant="outline" onClick={() => { const r = org.restoreBrand(brand.id); if (r.ok) toast.success(`${brand.name} restored`); else toast.error("Can't restore yet", { description: r.error }); }}><RotateCcw /> Restore brand</Button>
            </div>
          ) : (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-xl text-sm text-muted-foreground">Archiving hides the brand from the composer and pickers while keeping its posts, campaigns, accounts and analytics. You&apos;ll see everything that depends on it first.</p>
              <Button variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/5" onClick={() => openDialog({ kind: "archive", brandId: brand.id })}><Archive /> Archive brand…</Button>
            </div>
          )}
        </section>
      )}

      <SaveBar dirty={dirty} onSave={save} onDiscard={() => { reset(); setErrors({}); }} />
    </div>
  );
}
