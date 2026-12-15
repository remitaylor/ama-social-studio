"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Archive, ArrowLeft, ArrowRight, Check, Info, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import type { AccountStatus, AccountType, BrandColor, BrandId, Platform } from "@/types";
import { campaigns } from "@/data/campaigns";
import { posts } from "@/data/posts";
import { useLocalDrafts } from "@/lib/drafts";
import { displayTitle } from "@/lib/content";
import { archiveImpact, flattenTree, kindLabel, org, useBrandIndex, useBrands, type ArchiveImpact } from "@/lib/org";
import { accountStatusMeta, accountTypeLabel, platformMeta, platforms } from "@/lib/channels";
import { cn } from "@/lib/utils";
import { BrandAvatar } from "@/components/shared/brand-avatar";
import { ChannelIcon } from "@/components/shared/channel-icon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BrandInfoFields, BrandMarkPreview, ColorField, TIME_ZONES, emptyBrandForm, toInput, validateIdentity, validateInfo, type BrandFormValue } from "./brand-form";
import { IllustrativeNote } from "./bits";
import { closeDialog, useBrandDialog } from "./dialog-state";

/** Renders whichever Brands & Accounts dialog is open. Mount once per page. */
export function BrandDialogs() {
  const d = useBrandDialog();
  return (
    <>
      {d.kind === "add-brand" && <AddBrandWizard parentId={d.parentId} />}
      {d.kind === "account" && <AccountDialog brandId={d.brandId} accountId={d.account?.id} />}
      {d.kind === "archive" && <ArchiveDialog brandId={d.brandId} />}
      {d.kind === "reset" && <ResetDialog />}
    </>
  );
}

const onOpenChange = (o: boolean) => !o && closeDialog();

/* ---------------- Account dialog ---------------- */

const STATUS_CHOICES: AccountStatus[] = ["connected", "not_connected", "needs_reconnect", "disconnected", "error"];

function AccountDialog({ brandId, accountId }: { brandId?: BrandId; accountId?: string }) {
  const brands = useBrands();
  const existing = accountId ? org.read().accounts.find((a) => a.id === accountId) : undefined;
  const choices = useMemo(() => flattenTree(brands).filter((t) => t.brand.kind !== "enterprise"), [brands]);
  const [v, setV] = useState({
    brandId: existing?.brandId ?? brandId ?? choices[0]?.brand.id ?? "",
    channel: (existing?.channel ?? "facebook") as Platform,
    accountType: (existing?.accountType ?? "page") as AccountType,
    displayName: existing?.displayName ?? "",
    handle: existing?.handle ?? "",
    status: (existing?.status ?? "connected") as AccountStatus,
    followers: existing?.followers ? String(existing.followers) : "",
  });
  const [error, setError] = useState("");
  const set = (p: Partial<typeof v>) => { setV((x) => ({ ...x, ...p })); setError(""); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const input = { ...v, followers: v.followers ? Number(v.followers.replace(/[^\d]/g, "")) : 0 };
    const r = existing ? org.updateAccount(existing.id, input) : org.addAccount(input);
    if (!r.ok) return setError(r.error);
    toast.success(existing ? "Account updated" : "Account record added", { description: "Illustrative record only. No live connection was made." });
    closeDialog();
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{existing ? "Edit social account" : "Add social account"}</DialogTitle>
            <DialogDescription>Creates an illustrative account record. Social Studio doesn&apos;t connect to real accounts or collect credentials in this prototype.</DialogDescription>
          </DialogHeader>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Platform</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {platforms.map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => set({ channel: p, accountType: platformMeta[p].defaultType })}
                  aria-pressed={v.channel === p}
                  className={cn("flex flex-col items-center gap-1.5 rounded-lg border p-2.5 text-center text-[11px] leading-tight font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-ring", v.channel === p ? "border-violet bg-lavender/60 text-violet-ink" : "hover:bg-secondary/60")}
                >
                  <ChannelIcon channel={p} size="lg" />
                  {platformMeta[p].label}
                </button>
              ))}
            </div>
            {!platformMeta[v.channel].publishable && <p className="mt-2 text-xs text-muted-foreground">{platformMeta[v.channel].label} records are for inventory and future integrations. The composer publishes to Facebook, Instagram and LinkedIn only.</p>}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="acc-brand">Brand</Label>
              <Select value={v.brandId} onValueChange={(x) => set({ brandId: x })} disabled={!!existing}>
                <SelectTrigger id="acc-brand" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent position="popper" className="max-h-72">
                  {choices.map(({ brand, depth }) => <SelectItem key={brand.id} value={brand.id} style={{ paddingLeft: 8 + (depth - 1) * 14 }}>{brand.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="acc-name">Account name</Label>
              <Input id="acc-name" value={v.displayName} onChange={(e) => set({ displayName: e.target.value })} placeholder="e.g. Southern Primary Care" required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="acc-handle">Handle or page</Label>
              <Input id="acc-handle" value={v.handle} onChange={(e) => set({ handle: e.target.value })} placeholder={platformMeta[v.channel].handleHint} required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="acc-type">Account type</Label>
              <Select value={v.accountType} onValueChange={(x) => set({ accountType: x as AccountType })}>
                <SelectTrigger id="acc-type" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent position="popper">{Object.entries(accountTypeLabel).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="acc-status">Connection status</Label>
              <Select value={v.status} onValueChange={(x) => set({ status: x as AccountStatus })}>
                <SelectTrigger id="acc-status" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent position="popper">{STATUS_CHOICES.map((s) => <SelectItem key={s} value={s}>{accountStatusMeta[s].label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="acc-followers">Followers (optional, illustrative)</Label>
              <Input id="acc-followers" inputMode="numeric" value={v.followers} onChange={(e) => set({ followers: e.target.value.replace(/[^\d]/g, "") })} placeholder="0" />
              <p className="text-xs text-muted-foreground">New records have no analytics history. Dashboards show zero activity until real data exists.</p>
            </div>
          </div>

          <IllustrativeNote>&ldquo;Connected (Demo)&rdquo; only makes the record selectable in the composer. Nothing is authorized with {platformMeta[v.channel].label}, and nothing is ever published.</IllustrativeNote>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button type="submit">{existing ? "Save changes" : "Add account record"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Add brand wizard ---------------- */

const STEPS = ["Brand information", "Visual identity", "Social accounts", "Review & create"];
const FONTS = ["Plus Jakarta Sans", "Inter", "Source Sans 3", "Merriweather", "Lato", "Open Sans"];
const STARTER: Platform[] = ["facebook", "instagram", "linkedin"];
type Starter = { on: boolean; handle: string; connected: boolean };

function AddBrandWizard({ parentId }: { parentId?: BrandId }) {
  const router = useRouter();
  const index = useBrandIndex();
  const [step, setStep] = useState(0);
  const [v, setV] = useState<BrandFormValue>(() => emptyBrandForm(parentId ?? "ama-enterprise"));
  const [font, setFont] = useState("none");
  const [skipAccounts, setSkipAccounts] = useState(false);
  const [acc, setAcc] = useState<Record<Platform, Starter>>(() => Object.fromEntries(STARTER.map((p) => [p, { on: false, handle: "", connected: true }])) as Record<Platform, Starter>);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const set = (p: Partial<BrandFormValue>) => { setV((x) => ({ ...x, ...p })); setErrors({}); setSubmitError(""); };

  const chosen = skipAccounts ? [] : STARTER.filter((p) => acc[p].on);

  function check(s: number) {
    let e: Record<string, string> = {};
    if (s === 0) e = validateInfo(v) as Record<string, string>;
    if (s === 1) e = validateIdentity(v) as Record<string, string>;
    if (s === 2) for (const p of chosen) if (!acc[p].handle.trim()) e[`acc-${p}`] = `Add the ${platformMeta[p].label} handle or turn it off.`;
    setErrors(e);
    return Object.keys(e).length === 0;
  }
  const next = () => check(step) && setStep((x) => Math.min(3, x + 1));

  function create() {
    for (let s = 0; s < 3; s++) if (!check(s)) return setStep(s);
    const r = org.createBrand(toInput(v));
    if (!r.ok) { setSubmitError(r.error); setStep(0); return; }
    const brand = r.value;
    for (const p of chosen) {
      org.addAccount({ brandId: brand.id, channel: p, accountType: platformMeta[p].defaultType, displayName: brand.name, handle: acc[p].handle.trim(), status: acc[p].connected ? "connected" : "not_connected" });
    }
    if (font !== "none" || v.secondaryColor) {
      // Seed the brand kit with what was entered in the wizard.
      const colors: BrandColor[] = [{ id: "c-primary", name: "Primary", hex: brand.color, role: "primary" }];
      if (brand.secondaryColor) colors.push({ id: "c-secondary", name: "Secondary", hex: brand.secondaryColor, role: "secondary" });
      org.setKit({ brandId: brand.id, logos: { primary: { label: `${brand.name} wordmark`, note: "Awaiting approved file. Initials shown as a placeholder." } }, colors, typography: { heading: font === "none" ? "Plus Jakarta Sans" : font, body: font === "none" ? "Plus Jakarta Sans" : font, notes: "Set during onboarding." }, documents: [], imageryAssetIds: [], approval: "illustrative", updatedAt: brand.createdAt });
    }
    toast.success(`${brand.name} created`, { description: `Added under ${index[brand.parentId!]?.name ?? "AMA Enterprise"}${chosen.length ? ` with ${chosen.length} account record${chosen.length === 1 ? "" : "s"}` : ""}.` });
    closeDialog();
    router.push(`/brands/${brand.id}`);
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[94vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add brand</DialogTitle>
          <DialogDescription>Onboard a new organization, brand, practice or location into Social Studio.</DialogDescription>
        </DialogHeader>

        <ol className="grid grid-cols-4 gap-2" aria-label="Steps">
          {STEPS.map((label, i) => (
            <li key={label} className="min-w-0">
              <span className={cn("block h-1.5 rounded-full", i <= step ? "bg-violet" : "bg-secondary")} />
              <span className={cn("mt-1.5 hidden truncate text-[11px] font-medium sm:block", i === step ? "text-violet-ink" : "text-muted-foreground")} aria-current={i === step ? "step" : undefined}>
                {i + 1}. {label}
              </span>
            </li>
          ))}
        </ol>
        <p className="text-sm font-semibold sm:hidden">Step {step + 1} of 4 · {STEPS[step]}</p>

        <div className="min-h-[320px]">
          {step === 0 && <BrandInfoFields v={v} set={set} errors={errors} />}

          {step === 1 && (
            <div className="grid gap-5">
              <BrandMarkPreview v={v} />
              <div className="grid gap-4 sm:grid-cols-2">
                <ColorField id="w-color" label="Primary brand color" value={v.color} onChange={(color) => set({ color })} error={errors.color} />
                <ColorField id="w-color2" label="Secondary brand color" value={v.secondaryColor} onChange={(secondaryColor) => set({ secondaryColor })} error={errors.secondaryColor} optional />
                <div className="grid gap-1.5">
                  <Label htmlFor="w-initials">Initials for the placeholder mark</Label>
                  <Input id="w-initials" value={v.initials} onChange={(e) => set({ initials: e.target.value.toUpperCase().slice(0, 3) })} placeholder="Auto" maxLength={3} />
                  <p className="text-xs text-muted-foreground">Logo files can be added once the Asset Library supports uploads (Prompt 07).</p>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="w-font">Typography preference (optional)</Label>
                  <Select value={font} onValueChange={setFont}>
                    <SelectTrigger id="w-font" className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent position="popper">
                      <SelectItem value="none">Not specified</SelectItem>
                      {FONTS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-3">
              <IllustrativeNote>Live connections aren&apos;t available in this prototype. These create illustrative account records you can manage later. No logins or credentials are requested.</IllustrativeNote>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={skipAccounts} onCheckedChange={(c) => setSkipAccounts(c === true)} /> Skip for now. I&apos;ll add accounts later.
              </label>
              <div className={cn("grid gap-2", skipAccounts && "pointer-events-none opacity-50")} aria-disabled={skipAccounts}>
                {STARTER.map((p) => (
                  <div key={p} className={cn("rounded-lg border p-3", acc[p].on && "border-violet/50 bg-lavender/30")}>
                    <label className="flex items-center gap-3">
                      <Checkbox checked={acc[p].on} onCheckedChange={(c) => setAcc((a) => ({ ...a, [p]: { ...a[p], on: c === true } }))} disabled={skipAccounts} />
                      <ChannelIcon channel={p} size="lg" />
                      <span className="text-sm font-medium">{platformMeta[p].label}</span>
                    </label>
                    {acc[p].on && (
                      <div className="mt-3 grid gap-2 pl-7 sm:grid-cols-[1fr_auto] sm:items-center">
                        <div>
                          <Input aria-label={`${platformMeta[p].label} handle`} value={acc[p].handle} onChange={(e) => { setAcc((a) => ({ ...a, [p]: { ...a[p], handle: e.target.value } })); setErrors({}); }} placeholder={platformMeta[p].handleHint} aria-invalid={!!errors[`acc-${p}`]} />
                          {errors[`acc-${p}`] && <p className="mt-1 text-xs text-destructive" role="alert">{errors[`acc-${p}`]}</p>}
                        </div>
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Checkbox checked={acc[p].connected} onCheckedChange={(c) => setAcc((a) => ({ ...a, [p]: { ...a[p], connected: c === true } }))} /> Mark as Connected (Demo)
                        </label>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-4">
              <BrandMarkPreview v={v} />
              <dl className="grid gap-x-6 gap-y-3 rounded-xl border p-4 text-sm sm:grid-cols-2">
                <Review label="Name" value={v.name} onEdit={() => setStep(0)} />
                <Review label="Type" value={kindLabel[v.kind]} onEdit={() => setStep(0)} />
                <Review label="Parent organization" value={index[v.parentId]?.kind === "enterprise" ? "AMA Enterprise" : index[v.parentId]?.name} onEdit={() => setStep(0)} />
                <Review label="Time zone" value={TIME_ZONES.find((t) => t.value === v.timeZone)?.label} onEdit={() => setStep(0)} />
                <Review label="Website" value={v.website || "—"} onEdit={() => setStep(0)} />
                <Review label="Colors" value={[v.color, v.secondaryColor].filter(Boolean).join(" · ")} onEdit={() => setStep(1)} />
                <Review label="Description" value={v.description || "—"} onEdit={() => setStep(0)} wide />
                <Review label="Social accounts" value={chosen.length ? chosen.map((p) => `${platformMeta[p].label} ${acc[p].handle} (${acc[p].connected ? "Connected (Demo)" : "Not connected"})`).join(", ") : "None yet"} onEdit={() => setStep(2)} wide />
              </dl>
              {submitError && <p className="text-sm text-destructive" role="alert">{submitError}</p>}
            </div>
          )}
        </div>

        <DialogFooter className="flex-row justify-between gap-2 sm:justify-between">
          <Button variant="outline" onClick={() => (step === 0 ? closeDialog() : setStep(step - 1))}>{step === 0 ? "Cancel" : <><ArrowLeft /> Back</>}</Button>
          {step < 3 ? <Button onClick={next}>Continue <ArrowRight /></Button> : <Button onClick={create}><Check /> Create brand</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Review({ label, value, onEdit, wide }: { label: string; value?: string; onEdit: () => void; wide?: boolean }) {
  return (
    <div className={cn("min-w-0", wide && "sm:col-span-2")}>
      <dt className="flex items-center justify-between text-xs text-muted-foreground">{label}<button type="button" onClick={onEdit} className="font-medium text-violet-ink hover:underline">Edit</button></dt>
      <dd className="mt-0.5 break-words text-ink">{value}</dd>
    </div>
  );
}

/* ---------------- Archive ---------------- */

function ArchiveDialog({ brandId }: { brandId: BrandId }) {
  const index = useBrandIndex();
  const drafts = useLocalDrafts();
  const brand = index[brandId];
  const impact: ArchiveImpact = useMemo(() => archiveImpact(org.read(), brandId, posts, campaigns), [brandId]);
  const localDrafts = drafts.filter((d) => d.brandId === brandId);
  if (!brand) return null;
  const blocked = impact.blockers.length > 0;

  function confirm() {
    const r = org.archiveBrand(brandId, impact);
    if (!r.ok) return toast.error("Can't archive", { description: r.error });
    toast.success(`${brand.name} archived`, { description: "Its history is kept. Restore it any time from the brand's Settings." });
    closeDialog();
  }


  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5"><BrandAvatar brand={brand} className="size-7 text-[10px]" /> Archive {brand.name}?</DialogTitle>
          <DialogDescription>Archived brands disappear from the composer and brand pickers. Nothing is deleted: posts, campaigns, analytics and accounts keep their history.</DialogDescription>
        </DialogHeader>
        {blocked && (
          <div className="rounded-lg border border-coral/60 bg-coral-soft/50 p-3 text-sm text-coral-ink" role="alert">
            <p className="flex items-center gap-2 font-semibold"><AlertTriangle className="size-4" aria-hidden /> This brand can&apos;t be archived yet</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs">{impact.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
        )}
        <div className="grid gap-3 rounded-lg border p-3">
          <ImpactList title="Child brands" items={impact.childBrands.map((b) => b.name)} note="Move or archive these first." />
          <ImpactList title="In-progress posts" items={impact.inFlightPosts.map((p) => p.title)} note="In review, approved or scheduled." />
          <ImpactList title="Social accounts" items={impact.accounts.map((a) => `${platformMeta[a.channel].label}: ${a.handle}`)} note="Stay linked to the brand but can't be used for new posts." />
          <ImpactList title="Published and past posts" items={impact.historicalPosts.map((p) => p.title)} note="Kept for reporting." />
          <ImpactList title="Campaigns" items={impact.campaigns.map((c) => c.name)} note="Keep this brand in their history." />
          <ImpactList title="Local drafts" items={localDrafts.map((d) => displayTitle(d))} note="Kept. Move them to another brand to keep working." />
          {!impact.childBrands.length && !impact.inFlightPosts.length && !impact.accounts.length && !impact.historicalPosts.length && !impact.campaigns.length && !localDrafts.length && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><Info className="size-4" aria-hidden /> Nothing else depends on this brand.</p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={closeDialog}>Cancel</Button>
          <Button variant="destructive" onClick={confirm} disabled={blocked}><Archive /> Archive brand</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ImpactList({ title, items, note }: { title: string; items: string[]; note: string }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="text-sm font-medium">{title} <span className="text-muted-foreground">({items.length})</span></p>
      <p className="text-xs text-muted-foreground">{note}</p>
      <ul className="mt-1.5 max-h-28 space-y-0.5 overflow-y-auto text-xs text-ink">
        {items.slice(0, 8).map((i, n) => <li key={`${n}-${i}`} className="truncate">· {i}</li>)}
        {items.length > 8 && <li className="text-muted-foreground">+ {items.length - 8} more</li>}
      </ul>
    </div>
  );
}

/* ---------------- Reset ---------------- */

function ResetDialog() {
  const drafts = useLocalDrafts();
  const seed = useMemo(() => org.seedIds(), []);
  const affected = drafts.filter((d) => !seed.brands.has(d.brandId) || d.accountIds.some((id) => !seed.accounts.has(id)));
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset brand demo data?</DialogTitle>
          <DialogDescription>
            This restores the original demo brands, social accounts, brand kits, guidelines, teams and approval settings in this browser.
            Brands and accounts you created will be removed. Your saved post drafts are never deleted.
          </DialogDescription>
        </DialogHeader>
        {affected.length > 0 && (
          <div className="flex gap-2 rounded-lg bg-amber-soft p-3 text-xs text-amber-ink">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <p>
              {affected.length} draft{affected.length === 1 ? " uses" : "s use"} a brand or account you created. {affected.length === 1 ? "It is" : "They are"} kept and
              flagged in Content so you can pick a new brand or remove the missing accounts.
            </p>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={closeDialog}>Cancel</Button>
          <Button variant="destructive" onClick={() => { org.reset(); closeDialog(); toast.success("Brand demo data reset"); }}><RotateCcw /> Reset brand data</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
