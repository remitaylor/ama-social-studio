"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Copy, Eye, Hash, Link2, Lock, PenLine, RotateCcw, Smile, Sparkles, Undo2 } from "lucide-react";
import type { ContentFormat, ID, LinkInfo, SocialAccount } from "@/types";
import { assetById } from "@/data/assets";
import {
  CTA_OPTIONS, FORMATS, captionResetLosesEdits, charCount, countHashtags, customizeCaption, customizeMedia, effectiveFor, formatMeta, inferFormat, resetCaption, resetMedia,
  rulesFor, setMasterCaption, setVariantCaption, setVariantFormat, setVariantLink, setVariantMedia, supportsFormat, variantFor,
} from "@/lib/content";
import { platformMeta } from "@/lib/channels";
import { cn } from "@/lib/utils";
import { ChannelIcon } from "@/components/shared/channel-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { accountTabLabel, useComposer } from "./composer-context";
import { MediaStrip } from "./media";

const isVideo = (id: string) => assetById[id]?.type === "video";

export function CaptionEditor() {
  const { item, update, tab, setTab, accountById, setPreviewAccountId } = useComposer();
  const selected = item.accountIds.map((id) => accountById.get(id));
  const activeTab = tab === "master" || item.accountIds.includes(tab) ? tab : "master";

  return (
    <section className="surface overflow-hidden" aria-labelledby="compose-heading">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 pt-4 pb-3 sm:px-5">
        <h2 id="compose-heading" className="text-sm font-semibold">Compose</h2>
        <FormatPicker value={item.format} onChange={(format) => update((i) => ({ ...i, format }))} accounts={selected.filter(Boolean) as SocialAccount[]} />
      </div>

      <div role="tablist" aria-label="Caption versions" className="flex gap-1 overflow-x-auto border-b bg-secondary/30 px-3 pt-2 sm:px-4">
        <TabButton active={activeTab === "master"} onClick={() => setTab("master")} label="Master caption" badge={item.accountIds.length ? `${item.variants.filter((v) => v.captionMode === "inherit").length}/${item.accountIds.length} inherit` : undefined} />
        {item.accountIds.map((id) => {
          const a = accountById.get(id);
          const v = variantFor(item, id);
          const custom = v && (v.captionMode === "custom" || v.mediaMode === "custom" || v.format || v.link);
          return (
            <TabButton
              key={id}
              active={activeTab === id}
              onClick={() => { setTab(id); setPreviewAccountId(id); }}
              icon={a ? <ChannelIcon channel={a.channel} size="sm" /> : <AlertTriangle className="size-3.5 text-coral-ink" aria-hidden />}
              label={accountTabLabel(a, selected, a ? platformMeta[a.channel].label : "")}
              title={a ? `${a.displayName} · ${a.handle}` : "Unavailable account"}
              dot={custom ? "custom" : "inherit"}
            />
          );
        })}
      </div>

      <div className="p-4 sm:p-5">
        {activeTab === "master" ? <MasterPanel /> : <AccountPanel accountId={activeTab} key={activeTab} />}
      </div>
    </section>
  );
}

function TabButton({ active, onClick, label, icon, badge, dot, title }: { active: boolean; onClick: () => void; label: string; icon?: React.ReactNode; badge?: string; dot?: "custom" | "inherit"; title?: string }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      title={title}
      onClick={onClick}
      className={cn(
        "relative -mb-px flex shrink-0 items-center gap-1.5 rounded-t-lg border border-b-0 px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "border-border bg-card text-ink" : "border-transparent text-muted-foreground hover:text-ink",
      )}
    >
      {icon}
      <span className="max-w-[180px] truncate">{label}</span>
      {badge && <span className="rounded-full bg-lavender px-1.5 text-[10px] font-semibold text-violet-ink">{badge}</span>}
      {dot && (
        <span className={cn("size-2 rounded-full", dot === "custom" ? "bg-violet" : "border border-muted-foreground/50")} aria-label={dot === "custom" ? "Customized" : "Inherits master"} />
      )}
    </button>
  );
}

/* ---------------- Master ---------------- */

function MasterPanel() {
  const { item, update, accountById } = useComposer();
  const platforms = [...new Set(item.accountIds.map((id) => accountById.get(id)?.channel).filter((c): c is SocialAccount["channel"] => !!c && !!rulesFor(c)))];
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-lg bg-lavender/50 px-3 py-2 text-xs text-violet-ink">
        <PenLine className="mt-px size-3.5 shrink-0" aria-hidden />
        <span>The master caption is the default for every selected account. Accounts you customize keep their own text when this changes.</span>
      </div>
      <CaptionField
        id="caption-master"
        value={item.caption}
        onChange={(caption) => update((i) => setMasterCaption(i, caption))}
        placeholder="Write the core message once. Adapt it per account in the tabs above."
        counts={platforms.map((p) => ({ key: p, icon: <ChannelIcon channel={p} size="sm" />, limit: rulesFor(p)!.captionLimit, maxTags: rulesFor(p)!.maxHashtags }))}
      />
      {item.format === "link" && <LinkFields link={item.link} onChange={(link) => update((i) => ({ ...i, link }))} />}
      <div>
        <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Media</h3>
        <MediaStrip media={item.media} onChange={(media) => update((i) => ({ ...i, media, format: inferFormat(media, isVideo, i.format) }))} />
      </div>
    </div>
  );
}

/* ---------------- Account variant ---------------- */

function AccountPanel({ accountId }: { accountId: ID }) {
  const { item, update, accountById } = useComposer();
  const [confirmReset, setConfirmReset] = useState(false);
  const a = accountById.get(accountId);
  const v = variantFor(item, accountId);
  if (!a || !v) {
    return <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">This account is no longer available. Its content is kept in the draft. Remove it under Publish to.</p>;
  }
  const rules = rulesFor(a.channel);
  const eff = effectiveFor(item, accountId);
  const customCaption = v.captionMode === "custom";

  const doReset = () => update((i) => resetCaption(i, accountId));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2.5">
        <ChannelIcon channel={a.channel} size="lg" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="font-medium break-words">{a.displayName}</p>
          <p className="text-xs break-all text-muted-foreground">{a.handle}</p>
        </div>
        <InheritBadge custom={customCaption} />
      </div>

      {customCaption ? (
        <div className="space-y-2 rounded-xl border-2 border-violet/30 bg-lavender/15 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-violet-ink">Custom caption for this account</p>
            <Button variant="ghost" size="xs" onClick={() => (captionResetLosesEdits(item, accountId) ? setConfirmReset(true) : doReset())}><RotateCcw /> Reset to master</Button>
          </div>
          <CaptionField
            id={`caption-${accountId}`}
            value={v.caption}
            onChange={(c) => update((i) => setVariantCaption(i, accountId, c))}
            counts={rules ? [{ key: a.channel, icon: <ChannelIcon channel={a.channel} size="sm" />, limit: rules.captionLimit, maxTags: rules.maxHashtags }] : []}
          />
        </div>
      ) : (
        <div className="rounded-xl border border-dashed bg-secondary/30 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Lock className="size-3" aria-hidden />Using the master caption</p>
            <Button size="xs" onClick={() => update((i) => customizeCaption(i, accountId))}><PenLine /> Customize for this account</Button>
          </div>
          <p className={cn("mt-2 text-sm whitespace-pre-wrap break-words", !item.caption && "text-muted-foreground italic")}>{item.caption || "The master caption is empty."}</p>
          {rules && <p className={cn("mt-2 text-[11px] tabular-nums", charCount(item.caption) > rules.captionLimit ? "font-medium text-destructive" : "text-muted-foreground")}>{charCount(item.caption).toLocaleString()} / {rules.captionLimit.toLocaleString()} characters</p>}
          <MasterInsertTarget />
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor={`fmt-${accountId}`} className="text-xs text-muted-foreground">Format for this account</Label>
          <Select value={v.format ?? "inherit"} onValueChange={(f) => update((i) => setVariantFormat(i, accountId, f === "inherit" ? undefined : (f as ContentFormat)))}>
            <SelectTrigger id={`fmt-${accountId}`} className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="inherit">Same as master ({formatMeta[item.format].short}){!supportsFormat(a.channel, item.format) ? " · not supported" : ""}</SelectItem>
              {(rules?.formats ?? []).map((f) => <SelectItem key={f} value={f}>{formatMeta[f].label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        {eff.format === "link" && (
          <div className="sm:col-span-2">
            <LinkFields link={v.link ?? item.link} onChange={(link) => update((i) => setVariantLink(i, accountId, link))} note={v.link ? "Custom link for this account." : "Inherits the master link. Editing creates a custom link."} />
            {v.link && <Button variant="ghost" size="xs" className="mt-1" onClick={() => update((i) => setVariantLink(i, accountId, undefined))}><Undo2 /> Use master link</Button>}
          </div>
        )}
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Media</h3>
          {v.mediaMode === "custom" ? (
            <span className="flex items-center gap-2"><InheritBadge custom small /><Button variant="ghost" size="xs" onClick={() => update((i) => resetMedia(i, accountId))}><RotateCcw /> Use master media</Button></span>
          ) : (
            <span className="flex items-center gap-2"><InheritBadge custom={false} small /><Button variant="outline" size="xs" onClick={() => update((i) => customizeMedia(i, accountId))}>Customize media</Button></span>
          )}
        </div>
        {v.mediaMode === "custom" ? (
          <MediaStrip media={v.media} accent="custom" onChange={(m) => update((i) => setVariantMedia(i, accountId, m))} label="Only this account uses these. The master selection is unchanged." />
        ) : (
          <InheritedMedia />
        )}
      </div>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Eye className="size-3.5" aria-hidden />The preview shows this account.</p>

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard the custom caption?</AlertDialogTitle>
            <AlertDialogDescription>{a.displayName} will use the master caption again. Your edits for this account will be lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep custom caption</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={doReset}>Reset to master</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** When an account inherits, toolbar inserts (e.g. from the Brand Guide) go into the master caption. */
function MasterInsertTarget() {
  const { insertRef, update } = useComposer();
  useEffect(() => {
    insertRef.current = (text) => {
      update((i) => setMasterCaption(i, i.caption ? `${i.caption}${i.caption.endsWith("\n") || text.startsWith("\n") ? "" : " "}${text}` : text));
      toast.info("Added to the master caption", { description: "This account inherits the master caption." });
    };
    return () => { insertRef.current = null; };
  }, [insertRef, update]);
  return null;
}

function InheritedMedia() {
  const { item } = useComposer();
  if (!item.media.length) return <p className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">No master media selected.</p>;
  return (
    <div className="flex flex-wrap gap-2 opacity-90">
      {item.media.map((m) => {
        const a = assetById[m.assetId];
        return a ? <span key={m.assetId} className="relative size-16 overflow-hidden rounded-lg border border-dashed" title={a.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a.src} alt={m.alt ?? a.alt} className="size-full object-cover" /></span> : null;
      })}
    </div>
  );
}

function InheritBadge({ custom, small }: { custom: boolean; small?: boolean }) {
  return custom ? (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-violet px-2 font-semibold text-white", small ? "h-5 text-[10px]" : "h-6 text-[11px]")}><PenLine className="size-3" aria-hidden />Customized</span>
  ) : (
    <span className={cn("inline-flex items-center gap-1 rounded-full border border-dashed border-muted-foreground/40 px-2 font-semibold text-muted-foreground", small ? "h-5 text-[10px]" : "h-6 text-[11px]")}><Lock className="size-3" aria-hidden />Inherited</span>
  );
}

/* ---------------- Caption field + toolbar ---------------- */

type Count = { key: string; icon: React.ReactNode; limit: number; maxTags: number };

function CaptionField({ id, value, onChange, placeholder, counts }: { id: string; value: string; onChange: (v: string) => void; placeholder?: string; counts: Count[] }) {
  const { insertRef } = useComposer();
  const ref = useRef<HTMLTextAreaElement>(null);
  const valueRef = useRef(value);
  /** Caret position the person last placed; null means "append at the end". */
  const caretRef = useRef<[number, number] | null>(null);
  useEffect(() => { valueRef.current = value; }, [value]);

  useEffect(() => {
    insertRef.current = (text: string) => {
      const el = ref.current;
      const cur = valueRef.current;
      const [start, end] = caretRef.current ? [Math.min(caretRef.current[0], cur.length), Math.min(caretRef.current[1], cur.length)] : [cur.length, cur.length];
      const before = cur.slice(0, start);
      const after = cur.slice(end);
      const pad = before && !/\s$/.test(before) && !/^\s/.test(text) ? " " : "";
      const padAfter = after && !/^\s/.test(after) && !/\s$/.test(text) ? " " : "";
      const next = `${before}${pad}${text}${padAfter}${after}`;
      caretRef.current = [start + pad.length + text.length, start + pad.length + text.length];
      onChange(next);
      requestAnimationFrame(() => {
        if (!el) return;
        el.focus();
        const pos = start + pad.length + text.length;
        el.setSelectionRange(pos, pos);
      });
    };
    return () => { insertRef.current = null; };
  }, [insertRef, onChange]);

  const len = charCount(value);
  const tags = countHashtags(value);
  return (
    <div className="overflow-hidden rounded-xl border bg-card focus-within:border-violet/60 focus-within:ring-3 focus-within:ring-ring/20">
      <Textarea
        id={id}
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onSelect={(e) => { caretRef.current = [e.currentTarget.selectionStart, e.currentTarget.selectionEnd]; }}
        placeholder={placeholder}
        rows={6}
        aria-label="Caption"
        className="min-h-36 resize-y rounded-none border-0 shadow-none focus-visible:ring-0"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-secondary/30 px-2 py-1.5">
        <Toolbar value={value} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[11px] text-muted-foreground tabular-nums">
          {counts.length === 0 && <span>{len.toLocaleString()} characters</span>}
          {counts.map((c) => (
            <span key={c.key} className={cn("inline-flex items-center gap-1", len > c.limit && "font-semibold text-destructive")} title={`${len} of ${c.limit} characters`}>
              {c.icon}{len.toLocaleString()} / {c.limit.toLocaleString()}
              {c.maxTags > 0 && <span className={cn("ml-1", tags > c.maxTags && "font-semibold text-destructive")}>· {tags}/{c.maxTags} #</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const EMOJI = ["💙", "💜", "❤️", "🙌", "👏", "🎉", "✨", "🌟", "👋", "😊", "🙏", "💪", "🩺", "🏥", "🧑‍⚕️", "👩‍⚕️", "💉", "🍎", "🌿", "☀️", "📅", "📍", "📞", "👉"];

function Toolbar({ value }: { value: string }) {
  const { insertRef, guidelines } = useComposer();
  const insert = (t: string) => insertRef.current?.(t);
  const [tag, setTag] = useState("");
  const [url, setUrl] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Caption copied");
    } catch {
      toast.error("Couldn't copy. Select the text and copy it manually.");
    }
  };

  return (
    <div className="flex items-center gap-0.5">
      <Popover>
        <Tip label="Insert emoji"><PopoverTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="Insert emoji"><Smile /></Button></PopoverTrigger></Tip>
        <PopoverContent className="w-64 p-2" align="start">
          <div className="grid grid-cols-8 gap-0.5">{EMOJI.map((e) => <button key={e} type="button" className="grid size-7 place-items-center rounded-md text-lg hover:bg-secondary" onClick={() => insert(e)} aria-label={`Insert ${e}`}>{e}</button>)}</div>
        </PopoverContent>
      </Popover>
      <Popover>
        <Tip label="Insert hashtag"><PopoverTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="Insert hashtag"><Hash /></Button></PopoverTrigger></Tip>
        <PopoverContent className="w-72" align="start">
          <p className="text-xs font-medium">Brand hashtags</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {guidelines.hashtags.length ? guidelines.hashtags.map((h) => <button key={h} type="button" onClick={() => insert(h)} className="rounded-full bg-lavender px-2 py-0.5 text-xs font-medium text-violet-ink hover:bg-violet hover:text-white">{h}</button>) : <span className="text-xs text-muted-foreground">None configured for this brand.</span>}
          </div>
          <form className="mt-3 flex gap-1.5" onSubmit={(e) => { e.preventDefault(); const t = tag.trim().replace(/^#*/, "").replace(/\s+/g, ""); if (t) { insert(`#${t}`); setTag(""); } }}>
            <Input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="#YourHashtag" className="h-8" aria-label="Custom hashtag" />
            <Button size="sm" type="submit">Add</Button>
          </form>
        </PopoverContent>
      </Popover>
      <Popover>
        <Tip label="Insert link"><PopoverTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="Insert link"><Link2 /></Button></PopoverTrigger></Tip>
        <PopoverContent className="w-80" align="start">
          <form onSubmit={(e) => { e.preventDefault(); if (url.trim()) { insert(url.trim()); setUrl(""); } }}>
            <Label htmlFor="ins-url" className="text-xs">Link</Label>
            <div className="mt-1.5 flex gap-1.5"><Input id="ins-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" className="h-8" /><Button size="sm" type="submit">Insert</Button></div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">Inserted as plain text. Instagram captions don&apos;t make links clickable. For a preview card, use the Link post format.</p>
          </form>
        </PopoverContent>
      </Popover>
      <Tip label="Copy caption"><Button variant="ghost" size="icon-sm" aria-label="Copy caption" onClick={copy} disabled={!value}><Copy /></Button></Tip>
      <span className="mx-1 h-4 w-px bg-border" aria-hidden />
      <AiAssist />
    </div>
  );
}

function Tip({ label, children }: { label: string; children: React.ReactNode }) {
  return <Tooltip><TooltipTrigger asChild>{children}</TooltipTrigger><TooltipContent>{label}</TooltipContent></Tooltip>;
}

const AI_ACTIONS = ["Generate a caption", "Rewrite caption", "Adapt for this channel", "Suggest hashtags", "Adjust tone", "Shorten or expand", "Generate content ideas"];

function AiAssist() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="text-violet-ink"><Sparkles /> AI assist</Button>
      </PopoverTrigger>
      <PopoverContent className="w-72" align="start">
        <p className="flex items-center gap-1.5 text-sm font-semibold"><Sparkles className="size-4 text-violet" aria-hidden />AI writing assistance</p>
        <p className="mt-1 text-xs text-muted-foreground">Coming with AI Studio (Prompt 11). It will use this brand&apos;s guidelines. Nothing is connected or generated yet.</p>
        <ul className="mt-3 space-y-1">
          {AI_ACTIONS.map((a) => (
            <li key={a} className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-muted-foreground">
              {a}<span className="rounded-full bg-secondary px-1.5 text-[10px] font-medium">Later</span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/* ---------------- Format + link ---------------- */

function FormatPicker({ value, onChange, accounts }: { value: ContentFormat; onChange: (f: ContentFormat) => void; accounts: SocialAccount[] }) {
  return (
    <div role="radiogroup" aria-label="Content format" className="flex flex-wrap gap-1 rounded-lg bg-secondary p-1">
      {FORMATS.map((f) => {
        const unsupported = accounts.filter((a) => rulesFor(a.channel) && !supportsFormat(a.channel, f));
        return (
          <Tooltip key={f}>
            <TooltipTrigger asChild>
              <button
                type="button"
                role="radio"
                aria-checked={value === f}
                onClick={() => onChange(f)}
                className={cn("inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition outline-none focus-visible:ring-2 focus-visible:ring-ring", value === f ? "bg-card text-ink shadow-sm" : "text-muted-foreground hover:text-ink")}
              >
                {formatMeta[f].short}
                {unsupported.length > 0 && <AlertTriangle className="size-3 text-amber-ink" aria-label="Not supported by every selected account" />}
              </button>
            </TooltipTrigger>
            <TooltipContent>{formatMeta[f].description}{unsupported.length ? ` Not supported on ${[...new Set(unsupported.map((a) => platformMeta[a.channel].label))].join(", ")}.` : ""}</TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}

function LinkFields({ link, onChange, note }: { link?: LinkInfo; onChange: (l: LinkInfo | undefined) => void; note?: string }) {
  return (
    <div className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_180px]">
      <div className="grid gap-1.5">
        <Label htmlFor="link-url" className="text-xs text-muted-foreground">Link URL</Label>
        <Input id="link-url" value={link?.url ?? ""} onChange={(e) => onChange({ url: e.target.value, cta: link?.cta })} placeholder="https://" inputMode="url" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="link-cta" className="text-xs text-muted-foreground">Call to action</Label>
        <Select value={link?.cta ?? "none"} onValueChange={(cta) => onChange({ url: link?.url ?? "", cta: cta === "none" ? undefined : cta })}>
          <SelectTrigger id="link-cta" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent position="popper"><SelectItem value="none">No button</SelectItem>{CTA_OPTIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      {note && <p className="text-[11px] text-muted-foreground sm:col-span-2">{note}</p>}
    </div>
  );
}

