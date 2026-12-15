"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Ban, Check, Link2Off, X } from "lucide-react";
import type { BrandId, SocialAccount } from "@/types";
import { brandChangeImpact, changeBrand, formatMeta, impactIsEmpty, rulesFor, setAccounts, toggleAccount, type BrandChangeImpact } from "@/lib/content";
import { assetsForBrand } from "@/lib/assets";
import { assets as allAssets, assetById } from "@/data/assets";
import { campaigns as allCampaigns } from "@/data/campaigns";
import { accountStatusMeta, platformMeta } from "@/lib/channels";
import { guidelinesFor, kitFor, scopeOf, useBrands, useOrg, usePostableBrands } from "@/lib/org";
import { cn } from "@/lib/utils";
import { BrandAvatar } from "@/components/shared/brand-avatar";
import { ChannelIcon } from "@/components/shared/channel-icon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useComposer } from "./composer-context";

export function PublishTo() {
  const { item, update, brand, brandUnavailable, brandAccounts, accountById } = useComposer();
  const postable = usePostableBrands();
  const brands = useBrands();
  const state = useOrg();
  const [pending, setPending] = useState<{ brandId: BrandId; impact: BrandChangeImpact } | null>(null);

  function requestBrand(id: BrandId) {
    if (id === item.brandId) return;
    const next = brands.find((b) => b.id === id)!;
    const campaignIds = allCampaigns.filter((c) => c.brandIds.some((b) => scopeOf(brands, b).includes(id))).map((c) => c.id);
    const kit = kitFor(state, next);
    const impact = brandChangeImpact(item, {
      campaignIds,
      pillars: guidelinesFor(state, next).pillars,
      availableAssetIds: assetsForBrand(allAssets, brands, id, kit.imageryAssetIds).map((x) => x.asset.id),
    });
    if (impactIsEmpty(impact)) update((i) => changeBrand(i, id, impact));
    else setPending({ brandId: id, impact });
  }

  const publishable = brandAccounts.filter((a) => rulesFor(a.channel));
  const other = brandAccounts.filter((a) => !rulesFor(a.channel));
  const connected = publishable.filter((a) => a.status === "connected");
  const stale = item.accountIds.filter((id) => {
    const a = accountById.get(id);
    return !a || a.archived || a.brandId !== item.brandId;
  });

  return (
    <section className="surface p-4 sm:p-5" aria-labelledby="publish-to">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="publish-to" className="text-sm font-semibold">Publish to</h2>
        {publishable.length > 0 && (
          <span className="flex items-center gap-1 text-xs">
            <Button variant="ghost" size="xs" disabled={!connected.length} onClick={() => update((i) => setAccounts(i, [...new Set([...i.accountIds, ...connected.map((a) => a.id)])], brandAccounts))}>
              Select all connected
            </Button>
            <Button variant="ghost" size="xs" disabled={!item.accountIds.length} onClick={() => update((i) => setAccounts(i, [], brandAccounts))}>Clear</Button>
          </span>
        )}
      </div>

      <div className="mt-3 grid gap-1.5">
        <Label htmlFor="brand" className="text-xs text-muted-foreground">Brand</Label>
        <Select value={item.brandId} onValueChange={requestBrand}>
          <SelectTrigger id="brand" className="h-11 w-full">
            <span className="flex min-w-0 items-center gap-2.5">
              <BrandAvatar brand={brand} className="size-7 rounded-lg text-[10px]" />
              <span className="min-w-0 truncate text-left font-medium" title={brand.name}>{brandUnavailable ? "Unavailable brand" : brand.name}</span>
              {brand.status === "archived" && <span className="text-xs text-muted-foreground">(archived)</span>}
            </span>
          </SelectTrigger>
          <SelectContent position="popper" className="max-h-80">
            {postable.map((b) => (
              <SelectItem key={b.id} value={b.id} title={b.name}>
                <BrandAvatar brand={b} className="size-5 rounded-md text-[8px]" /> {b.name}
              </SelectItem>
            ))}
            {(brand.status === "archived" || brandUnavailable) && <SelectItem value={item.brandId} disabled>{brandUnavailable ? "Unavailable brand" : `${brand.name} (archived)`}</SelectItem>}
          </SelectContent>
        </Select>
        {(brand.status === "archived" || brandUnavailable) && (
          <p className="flex items-start gap-2 rounded-lg bg-amber-soft/70 p-2.5 text-xs text-amber-ink" role="alert">
            <AlertTriangle className="mt-px size-3.5 shrink-0" aria-hidden />
            {brandUnavailable
              ? "This draft's brand isn't available in this browser (it may have been removed by resetting demo data). Your content is kept. Choose a brand to continue."
              : `${brand.name} is archived, so it can't receive new posts. Your content is kept. Choose an active brand to continue.`}
          </p>
        )}
        <p className="text-[11px] text-muted-foreground">Posts publish from this brand&apos;s own accounts. Sub-brand accounts are never included automatically.</p>
      </div>

      <fieldset className="mt-4">
        <legend className="mb-2 text-xs text-muted-foreground">Social accounts</legend>
        {stale.length > 0 && (
          <ul className="mb-2 space-y-1.5">
            {stale.map((id) => {
              const a = accountById.get(id);
              return (
                <li key={id} className="flex items-center gap-2 rounded-lg border border-dashed border-coral/50 bg-coral-soft/40 p-2.5 text-xs text-coral-ink">
                  <Link2Off className="size-3.5 shrink-0" aria-hidden />
                  <span className="min-w-0 flex-1">{a ? `${a.displayName} (${a.archived ? "archived" : "another brand"})` : "An account that no longer exists"}. Its content is kept until you remove it.</span>
                  <Button variant="ghost" size="xs" onClick={() => update((i) => setAccounts(i, i.accountIds.filter((x) => x !== id), brandAccounts))}><X /> Remove</Button>
                </li>
              );
            })}
          </ul>
        )}
        {brandAccounts.length === 0 ? (
          <div className="rounded-lg border border-dashed p-3.5 text-sm text-muted-foreground">
            <p>{brandUnavailable ? "Choose an available brand to see its social accounts." : <>{brand.name} has no social accounts yet.</>} You can still write and save this draft, but it can&apos;t be scheduled or published until an account is added and connected.</p>
            {!brandUnavailable && <Link className="mt-1.5 inline-block text-xs font-semibold text-violet-ink hover:underline" href={`/brands/${item.brandId}?tab=accounts`}>Add an account in Brands &amp; Accounts</Link>}
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {publishable.map((a) => <AccountOption key={a.id} account={a} checked={item.accountIds.includes(a.id)} onChange={(on) => update((i) => toggleAccount(i, a, on, brandAccounts))} />)}
            {other.map((a) => <AccountOption key={a.id} account={a} checked={false} disabled onChange={() => {}} />)}
          </div>
        )}
      </fieldset>

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Switch to {pending && brands.find((b) => b.id === pending.brandId)?.name}?</AlertDialogTitle>
            <AlertDialogDescription>Accounts and brand-specific choices don&apos;t carry over between brands. Your master caption, title, notes and tags are kept.</AlertDialogDescription>
          </AlertDialogHeader>
          {pending && (
            <ul className="space-y-1.5 rounded-lg bg-secondary/60 p-3 text-sm">
              {pending.impact.accounts > 0 && <Impact>{pending.impact.accounts} selected account{pending.impact.accounts === 1 ? "" : "s"} will be cleared</Impact>}
              {pending.impact.customizedVariants > 0 && <Impact>{pending.impact.customizedVariants} account-specific version{pending.impact.customizedVariants === 1 ? "" : "s"} will be discarded</Impact>}
              {pending.impact.campaignCleared && <Impact>The campaign isn&apos;t associated with this brand and will be removed</Impact>}
              {pending.impact.pillarCleared && <Impact>The content pillar isn&apos;t one of this brand&apos;s pillars and will be cleared</Impact>}
              {pending.impact.mediaRemoved.length > 0 && <Impact>{pending.impact.mediaRemoved.length} image{pending.impact.mediaRemoved.length === 1 ? "" : "s"} not available to this brand will be removed ({pending.impact.mediaRemoved.map((m) => assetById[m.assetId]?.name ?? "unknown").join(", ")})</Impact>}
              {(item.planned || item.review) && <Impact>The planned time and review preparation will be cleared</Impact>}
            </ul>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Keep current brand</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (pending) update((i) => changeBrand(i, pending.brandId, pending.impact)); setPending(null); }}>Switch brand</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function Impact({ children }: { children: React.ReactNode }) {
  return <li className="flex items-start gap-2"><AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-ink" aria-hidden />{children}</li>;
}

function AccountOption({ account: a, checked, disabled, onChange }: { account: SocialAccount; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  const rules = rulesFor(a.channel);
  const ok = a.status === "connected";
  const status = accountStatusMeta[a.status];
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors",
        checked ? "border-violet/60 bg-lavender/40" : "hover:bg-secondary/60",
        disabled && "cursor-not-allowed opacity-60 hover:bg-transparent",
      )}
    >
      <Checkbox checked={checked} disabled={disabled} onCheckedChange={(v) => onChange(v === true)} className="mt-1" aria-label={`${a.displayName} on ${platformMeta[a.channel].label}`} />
      <ChannelIcon channel={a.channel} size="lg" />
      <span className="min-w-0 flex-1 text-sm leading-tight">
        <span className="block font-medium break-words text-ink">{a.displayName}</span>
        <span className="block text-xs break-all text-muted-foreground" title={a.handle}>{a.handle}</span>
        {disabled ? (
          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground"><Ban className="size-3" aria-hidden /> Publishing to {platformMeta[a.channel].label} isn&apos;t supported yet</span>
        ) : (
          <>
            <span className={cn("mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium", ok ? "text-mint-ink" : "text-coral-ink")}>
              {ok ? <Check className="size-3" aria-hidden /> : <AlertTriangle className="size-3" aria-hidden />}
              {status.label}
            </span>
            {!ok && <span className="block text-[11px] text-muted-foreground">Draft only until it&apos;s connected</span>}
            {rules && <span className="mt-1 block text-[11px] text-muted-foreground">{rules.formats.map((f) => formatMeta[f].short).join(" · ")}</span>}
          </>
        )}
      </span>
    </label>
  );
}
