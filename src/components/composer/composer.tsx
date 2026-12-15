"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { AlertTriangle, Check, Clock, ImagePlus, Save, Send, X } from "lucide-react";
import { toast } from "sonner";
import type { Brand, BrandId, Channel, Post, SocialAccount } from "@/types";
import { assets } from "@/data/assets";
import { scopeOf, useAccounts, useBrandLookup, useBrands, usePostableBrands } from "@/lib/org";
import { isChannel } from "@/lib/channels";
import { campaigns } from "@/data/campaigns";
import { currentUser } from "@/data/users";
import { channelMeta, channels as allChannels } from "@/lib/channels";
import { saveLocalDraft, useLocalDrafts } from "@/lib/drafts";
import { useWorkspace } from "@/lib/workspace";
import { cn } from "@/lib/utils";
import { BrandAvatar } from "@/components/shared/brand-avatar";
import { ChannelIcon } from "@/components/shared/channel-icon";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChannelPreview } from "./channel-preview";

const MAX_MEDIA = 4;

type Form = { brandId: BrandId; channels: Channel[]; title: string; caption: string; mediaIds: string[]; campaignId: string };

type ChannelAccount = SocialAccount & { channel: Channel };
const publishable = (accounts: SocialAccount[]) => accounts.filter((a): a is ChannelAccount => isChannel(a.channel));
const connectedChannels = (accounts: SocialAccount[], brandId: BrandId) =>
  publishable(accounts).filter((a) => a.brandId === brandId && a.status === "connected").map((a) => a.channel);

function initialForm(draft: Post | undefined, workspaceBrand: BrandId, postable: Brand[], accounts: SocialAccount[]): Form {
  if (draft) {
    return {
      brandId: draft.brandId,
      channels: draft.variants.map((v) => v.channel),
      title: draft.title,
      caption: draft.variants[0]?.caption ?? "",
      mediaIds: draft.mediaIds,
      campaignId: draft.campaignId ?? "none",
    };
  }
  // Start in the brand the user is working in, if posts can be made there.
  const start = postable.find((b) => b.id === workspaceBrand)?.id ?? postable[0]?.id ?? "ama-corporate";
  return { brandId: start, channels: connectedChannels(accounts, start), title: "", caption: "", mediaIds: [], campaignId: "none" };
}

export function Composer() {
  const params = useSearchParams();
  const draftId = params.get("draft");
  const drafts = useLocalDrafts();
  const draft = draftId ? drafts.find((d) => d.id === draftId) : undefined;
  // Wait until browser state (workspace brand, local drafts) is readable so the form starts in the right brand.
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-xl bg-secondary/60" aria-busy="true" aria-label="Loading composer" />;
  // Remount the form once a requested draft is available from local storage.
  return <ComposerForm key={draft?.id ?? "new"} draft={draft} />;
}

function ComposerForm({ draft }: { draft?: Post }) {
  const router = useRouter();
  const { brandId: workspaceBrand } = useWorkspace();
  const postable = usePostableBrands();
  const allBrands = useBrands();
  const accounts = useAccounts();
  const brandOf = useBrandLookup();
  const [form, setForm] = useState<Form>(() => initialForm(draft, workspaceBrand, postable, accounts));
  const [previewChannel, setPreviewChannel] = useState<Channel | null>(null);
  const [blocked, setBlocked] = useState<null | "schedule" | "review">(null);

  const brandAccounts = useMemo(() => publishable(accounts).filter((a) => a.brandId === form.brandId), [accounts, form.brandId]);
  const brandCampaigns = campaigns.filter((c) => c.brandIds.some((b) => scopeOf(allBrands, b).includes(form.brandId)));
  // A draft can belong to a brand that was archived since; keep it visible but flag it.
  const brandArchived = brandOf(form.brandId).status === "archived";
  const activePreview = previewChannel && form.channels.includes(previewChannel) ? previewChannel : form.channels[0];
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  function changeBrand(id: BrandId) {
    setForm((f) => ({ ...f, brandId: id, channels: connectedChannels(accounts, id), campaignId: "none" }));
  }

  function toggleChannel(c: Channel, on: boolean) {
    set("channels", on ? allChannels.filter((x) => x === c || form.channels.includes(x)) : form.channels.filter((x) => x !== c));
  }

  function toggleMedia(id: string) {
    if (form.mediaIds.includes(id)) return set("mediaIds", form.mediaIds.filter((m) => m !== id));
    if (form.mediaIds.length >= MAX_MEDIA) return toast.info(`Up to ${MAX_MEDIA} images per post in this prototype.`);
    set("mediaIds", [...form.mediaIds, id]);
  }

  const overLimit = form.channels.filter((c) => form.caption.length > channelMeta[c].captionLimit);
  const igNeedsMedia = form.channels.includes("instagram") && form.mediaIds.length === 0;
  const canSave = form.caption.trim().length > 0 || form.title.trim().length > 0 || form.mediaIds.length > 0;

  function save() {
    if (!canSave) return toast.error("Add a title, caption or image before saving.");
    if (brandArchived) return toast.error("This brand is archived", { description: "Choose an active brand before saving the draft." });
    const now = new Date().toISOString();
    const id = draft?.id ?? `local-${Date.now().toString(36)}`;
    const post: Post = {
      id,
      brandId: form.brandId,
      title: form.title.trim() || form.caption.trim().slice(0, 60) || "Untitled draft",
      status: "draft",
      campaignId: form.campaignId === "none" ? undefined : form.campaignId,
      authorId: currentUser.id,
      createdAt: draft?.createdAt ?? now,
      updatedAt: now,
      mediaIds: form.mediaIds,
      variants: form.channels.map((channel) => ({
        channel,
        accountId: brandAccounts.find((a) => a.channel === channel)?.id ?? "",
        caption: form.caption,
        mediaIds: form.mediaIds,
      })),
      tags: [],
      isLocal: true,
    };
    saveLocalDraft(post);
    toast.success(draft ? "Draft updated" : "Draft saved", {
      description: "Saved in this browser only. Find it under Content.",
      action: { label: "View", onClick: () => router.push("/content") },
    });
    if (!draft) router.replace(`/create?draft=${id}`, { scroll: false });
  }

  return (
    <>
      <PageHeader
        title={draft ? "Edit draft" : "Create post"}
        description="Write once, preview on each channel, and save a draft. Publishing is not connected in this prototype."
        actions={
          <>
            <Button variant="outline" size="lg" onClick={() => setBlocked("review")}>
              <Send /> Submit for review
            </Button>
            <Button variant="outline" size="lg" onClick={() => setBlocked("schedule")}>
              <Clock /> Schedule
            </Button>
            <Button size="lg" onClick={save}>
              <Save /> Save draft
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)] xl:gap-6">
        <div className="flex min-w-0 flex-col gap-5">
          <section className="surface p-5">
            <h2 className="mb-4 text-sm font-semibold">Where it goes</h2>
            {brandArchived && (
              <p className="mb-4 flex items-start gap-2 rounded-lg bg-amber-soft/70 p-3 text-xs text-amber-ink">
                <AlertTriangle className="mt-px size-3.5 shrink-0" aria-hidden />
                {brandOf(form.brandId).name} has been archived. Choose an active brand to keep working on this draft.
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="brand">Brand</Label>
                <Select value={form.brandId} onValueChange={(v) => changeBrand(v as BrandId)}>
                  <SelectTrigger id="brand" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {postable.map((b) => (
                      <SelectItem key={b.id} value={b.id} title={b.name}>
                        {b.name}
                      </SelectItem>
                    ))}
                    {brandArchived && <SelectItem value={form.brandId} disabled>{brandOf(form.brandId).name} (archived)</SelectItem>}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="campaign">Campaign (optional)</Label>
                <Select value={form.campaignId} onValueChange={(v) => set("campaignId", v)}>
                  <SelectTrigger id="campaign" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value="none">No campaign</SelectItem>
                    {brandCampaigns.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-medium">Channels</legend>
              {brandAccounts.length === 0 ? (
                <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
                  {brandOf(form.brandId).name} has no Facebook, Instagram or LinkedIn accounts yet. <Link className="font-medium text-violet-ink underline-offset-2 hover:underline" href={`/brands/${form.brandId}?tab=accounts`}>Add an account in Brands &amp; Accounts</Link>.
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-3">
                  {brandAccounts.map((a) => {
                    const ok = a.status === "connected";
                    const checked = form.channels.includes(a.channel);
                    return (
                      <label
                        key={a.id}
                        className={cn(
                          "flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors",
                          checked ? "border-violet/60 bg-lavender/50" : "hover:bg-secondary/60",
                          !ok && "cursor-not-allowed opacity-70",
                        )}
                      >
                        <Checkbox checked={checked} disabled={!ok} onCheckedChange={(v) => toggleChannel(a.channel, v === true)} className="mt-0.5" />
                        <ChannelIcon channel={a.channel} />
                        <span className="min-w-0 text-sm">
                          <span className="block font-medium">{channelMeta[a.channel].label}</span>
                          <span className="block truncate text-xs text-muted-foreground">{a.handle}</span>
                          {!ok && (
                            <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-coral-ink">
                              <AlertTriangle className="size-3" aria-hidden />
                              {a.status === "needs_reconnect" ? "Needs reconnect" : "Not connected"}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>
          </section>

          <section className="surface p-5">
            <h2 className="mb-4 text-sm font-semibold">Content</h2>
            <div className="grid gap-1.5">
              <Label htmlFor="title">Internal title</Label>
              <Input id="title" placeholder="e.g. Flu clinic reminder – week 2" value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={90} />
            </div>
            <div className="mt-4 grid gap-1.5">
              <Label htmlFor="caption">Caption</Label>
              <Textarea
                id="caption"
                rows={7}
                placeholder="Write your post. One caption goes to every selected channel for now; per-channel captions arrive with the full Content Studio."
                value={form.caption}
                onChange={(e) => set("caption", e.target.value)}
                className="min-h-40 resize-y"
              />
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {form.channels.length === 0 && <span>Select a channel to see character limits.</span>}
                {form.channels.map((c) => {
                  const limit = channelMeta[c].captionLimit;
                  const over = form.caption.length > limit;
                  return (
                    <span key={c} className={cn("inline-flex items-center gap-1.5 tabular-nums", over && "font-medium text-destructive")}>
                      <ChannelIcon channel={c} size="sm" />
                      {form.caption.length.toLocaleString()} / {limit.toLocaleString()}
                    </span>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="surface p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Media</h2>
              <span className="text-xs text-muted-foreground">
                {form.mediaIds.length} of {MAX_MEDIA} selected · from the approved Asset Library
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-6">
              {assets.map((a) => {
                const idx = form.mediaIds.indexOf(a.id);
                const on = idx >= 0;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleMedia(a.id)}
                    aria-pressed={on}
                    aria-label={`${on ? "Remove" : "Add"} ${a.name}`}
                    title={a.name}
                    className={cn("group relative aspect-square overflow-hidden rounded-lg border-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50", on ? "border-violet" : "border-transparent")}
                  >
                    <Image src={a.src} alt="" fill sizes="(min-width: 1280px) 120px, 25vw" className="object-cover transition-transform group-hover:scale-105" />
                    {on && <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-violet text-[11px] font-semibold text-white">{idx + 1}</span>}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <ImagePlus className="size-3.5" aria-hidden /> Uploading new files arrives with the Asset Library (Prompt 07).
            </p>
          </section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <section className="surface p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Preview</h2>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <BrandAvatar brand={brandOf(form.brandId)} className="size-5 rounded-md text-[8px]" /> {brandOf(form.brandId).name}
              </span>
            </div>
            {form.channels.length === 0 ? (
              <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Select at least one channel to preview the post.</p>
            ) : (
              <>
                <Tabs value={activePreview} onValueChange={(v) => setPreviewChannel(v as Channel)} className="mb-4">
                  <TabsList className="w-full">
                    {form.channels.map((c) => (
                      <TabsTrigger key={c} value={c} className="gap-1.5">
                        <ChannelIcon channel={c} size="sm" /> {channelMeta[c].label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
                <ChannelPreview
                  channel={activePreview}
                  account={brandAccounts.find((a) => a.channel === activePreview)}
                  caption={form.caption}
                  mediaIds={form.mediaIds}
                />
              </>
            )}

            <ul className="mt-4 space-y-1.5 text-xs">
              <Check_ ok={form.channels.length > 0} text="At least one channel selected" />
              <Check_ ok={form.caption.trim().length > 0} text="Caption written" />
              <Check_ ok={overLimit.length === 0} text={overLimit.length ? `Caption too long for ${overLimit.map((c) => channelMeta[c].label).join(", ")}` : "Within every channel's character limit"} />
              <Check_ ok={!igNeedsMedia} text={igNeedsMedia ? "Instagram posts need at least one image" : "Media requirements met"} />
            </ul>
          </section>
        </aside>
      </div>

      <Dialog open={blocked !== null} onOpenChange={(o) => !o && setBlocked(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{blocked === "schedule" ? "Scheduling isn't connected yet" : "Approvals aren't connected yet"}</DialogTitle>
            <DialogDescription>
              {blocked === "schedule"
                ? "This prototype has no live connection to Facebook, Instagram or LinkedIn, so nothing can be scheduled or published. Scheduling arrives with the Content Calendar (Prompt 04); live publishing needs platform integrations later."
                : "Review queues, comments and sign-off arrive with Approvals & Collaboration (Prompt 06). For now you can save this as a draft."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBlocked(null)}>Close</Button>
            <Button onClick={() => { setBlocked(null); save(); }}>
              <Save /> Save as draft instead
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Check_({ ok, text }: { ok: boolean; text: string }) {
  return (
    <li className={cn("flex items-center gap-2", ok ? "text-mint-ink" : "text-muted-foreground")}>
      {ok ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}
      {text}
    </li>
  );
}
