"use client";

import { useState } from "react";
import { CalendarClock, Hash, ImagePlus, MessageCircle, Repeat2, Send, Smile, Sparkles, ThumbsUp, Upload } from "lucide-react";
import { accounts, platforms, workspaceById, type PlatformId } from "@/lib/mock";
import { cn } from "@/lib/format";
import { useInWorkspace } from "@/components/shell/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { SpecNotes } from "@/components/ui/SpecNotes";

const DEFAULT_CAPTION =
  "Walk-in flu shots are available at every AMA clinic this week. No appointment needed, and most insurance plans cover it at no cost. 💙\n\nFind your nearest clinic at the link in bio.";

export function ComposeView() {
  const accts = useInWorkspace(accounts).filter((a) => a.status !== "disconnected");
  const [selected, setSelected] = useState<string[]>(() => accts.slice(0, 3).map((a) => a.id));
  const [caption, setCaption] = useState(DEFAULT_CAPTION);
  const chosen = accts.filter((a) => selected.includes(a.id));
  const previewPlatforms = Array.from(new Set(chosen.map((a) => a.platform)));
  const [tab, setTab] = useState<PlatformId | null>(null);
  const active = tab && previewPlatforms.includes(tab) ? tab : previewPlatforms[0];
  const activeAccount = chosen.find((a) => a.platform === active);

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <>
      <PageHeader
        title="Compose"
        description="Write once, tailor per platform, and send it for approval."
        actions={
          <>
            <button type="button" className="btn-secondary">Save draft</button>
            <button type="button" className="btn-primary"><Send className="size-4" aria-hidden /> Send for approval</button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_420px] 3xl:grid-cols-[minmax(0,1fr)_480px]">
        <div className="flex flex-col gap-4 sm:gap-6">
          <section className="card p-5" aria-labelledby="post-to">
            <h2 id="post-to" className="text-sm font-semibold text-navy">Post to</h2>
            {accts.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">This brand has no connected accounts yet.</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {accts.map((a) => {
                  const on = selected.includes(a.id);
                  return (
                    <button key={a.id} type="button" onClick={() => toggle(a.id)} aria-pressed={on} className={cn("flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs font-medium transition", on ? "border-navy bg-ama-50 text-navy" : "border-line bg-white text-ink-muted opacity-70 hover:opacity-100")}>
                      <PlatformBadge id={a.platform} size="sm" />
                      <span className="max-w-[160px] truncate">{a.handle}</span>
                      <span className="hidden text-ink-faint sm:inline">· {workspaceById(a.workspace).short}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card p-5" aria-labelledby="caption-h">
            <div className="flex items-center justify-between">
              <h2 id="caption-h" className="text-sm font-semibold text-navy">Caption</h2>
              <button type="button" className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-ama-50 to-coral-50 px-3 py-1 text-xs font-semibold text-navy">
                <Sparkles className="size-3.5 text-coral" aria-hidden /> Suggest with AI
              </button>
            </div>
            <label className="sr-only" htmlFor="caption">Caption</label>
            <textarea id="caption" value={caption} onChange={(e) => setCaption(e.target.value)} rows={7} className="mt-3 w-full resize-y rounded-control border border-line bg-white p-3.5 text-sm leading-relaxed text-ink focus:border-ama focus:outline-none focus:ring-4 focus:ring-ama/15" />
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex gap-1 text-ink-muted">
                {[Smile, Hash, ImagePlus].map((I, i) => (
                  <button key={i} type="button" className="grid size-8 place-items-center rounded-lg hover:bg-canvas hover:text-ink" aria-label={["Emoji", "Hashtags", "Add media"][i]}><I className="size-4" aria-hidden /></button>
                ))}
              </div>
              <div className="ml-auto flex flex-wrap gap-x-3 gap-y-1 text-xs">
                {previewPlatforms.map((id) => {
                  const over = caption.length > platforms[id].captionLimit;
                  return (
                    <span key={id} className={cn("inline-flex items-center gap-1", over ? "font-semibold text-coral-ink" : "text-ink-faint")}>
                      <PlatformBadge id={id} size="sm" className="!size-4 !text-[7px] !rounded" />
                      {caption.length}/{platforms[id].captionLimit.toLocaleString()}
                    </span>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="card p-5" aria-labelledby="media-h">
            <h2 id="media-h" className="text-sm font-semibold text-navy">Media</h2>
            <div className="mt-3 grid place-items-center rounded-control border-2 border-dashed border-line-strong bg-canvas/60 px-4 py-8 text-center">
              <Upload className="size-6 text-ama-ink" aria-hidden />
              <p className="mt-2 text-sm font-medium text-ink">Drop files here or <span className="text-ama-ink underline">choose from the asset library</span></p>
              <p className="mt-1 text-xs text-ink-faint">JPG, PNG, MP4 · Up to 10 items for a carousel</p>
            </div>
          </section>

          <section className="card grid gap-4 p-5 sm:grid-cols-2" aria-labelledby="sched-h">
            <h2 id="sched-h" className="text-sm font-semibold text-navy sm:col-span-2">Schedule</h2>
            <label className="text-xs font-medium text-ink-muted">
              Date and time
              <span className="mt-1.5 flex h-10 items-center gap-2 rounded-control border border-line px-3 text-sm text-ink"><CalendarClock className="size-4 text-ink-faint" aria-hidden /> Thu, Dec 17 · 2:00 PM</span>
            </label>
            <label className="text-xs font-medium text-ink-muted">
              Approver
              <span className="mt-1.5 flex h-10 items-center gap-2 rounded-control border border-line px-3 text-sm text-ink"><span className="grid size-6 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">SP</span> Sam Patel</span>
            </label>
            <p className="flex items-center gap-1.5 text-xs text-ink-muted sm:col-span-2"><Sparkles className="size-3.5 text-coral" aria-hidden /> Best time for this audience: Thursday 2–4 PM (Phase 2 insight)</p>
          </section>
        </div>

        {/* Live preview */}
        <aside className="card h-fit p-5 xl:sticky xl:top-24" aria-labelledby="preview-h">
          <h2 id="preview-h" className="text-sm font-semibold text-navy">Preview</h2>
          {previewPlatforms.length === 0 ? (
            <p className="mt-6 pb-6 text-center text-sm text-ink-muted">Choose at least one account to see a preview.</p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Preview platform">
                {previewPlatforms.map((id) => (
                  <button key={id} type="button" role="tab" aria-selected={active === id} onClick={() => setTab(id)} className={cn("chip !pl-1", active === id && "chip-active")}>
                    <PlatformBadge id={id} size="sm" /> {platforms[id].name}
                  </button>
                ))}
              </div>
              {active && activeAccount && <PostPreview platform={active} handle={activeAccount.handle} caption={caption} />}
            </>
          )}
        </aside>
      </div>

      <SpecNotes
        items={[
          "One post, many accounts: pick accounts across brands and platforms.",
          "Per-platform tabs let the user override caption, media and first comment for one network.",
          "Character counters use each platform's limit; going over blocks sending.",
          "Media comes from upload or the asset library; check aspect ratio per platform.",
          "Previews mimic each network's feed card (not pixel-exact; no third-party logos).",
          "Send for approval moves the post to In review and notifies the approver.",
          "AI suggestions: rewrite, shorten, add hashtags, match AMA tone of voice.",
          "Autosave drafts; show who else is editing.",
        ]}
      />
    </>
  );
}

function PostPreview({ platform, handle, caption }: { platform: PlatformId; handle: string; caption: string }) {
  const p = platforms[platform];
  const limit = platform === "x" ? 280 : 220;
  const short = caption.length > limit ? `${caption.slice(0, limit).trimEnd()}…` : caption;
  const square = platform === "instagram" || platform === "tiktok";
  return (
    <div className="mt-4 overflow-hidden rounded-control border border-line bg-white">
      <div className="flex items-center gap-2.5 p-3">
        <span className="grid size-9 place-items-center rounded-full bg-navy text-[10px] font-bold text-ama">AMA</span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold text-ink">{handle}</p>
          <p className="text-xs text-ink-faint">{platform === "linkedin" ? "18,400 followers · " : ""}Just now</p>
        </div>
        <PlatformBadge id={platform} size="sm" />
      </div>
      {!square && <p className="whitespace-pre-line px-3 pb-3 text-sm leading-relaxed text-ink">{short}</p>}
      <div className={cn("relative grid place-items-center bg-gradient-to-br from-ama-100 via-ama-50 to-coral-50", square ? "aspect-square" : "aspect-[1.91/1]")}>
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ama-ink">Flu season</p>
          <p className="mt-1 text-xl font-bold text-navy">Walk-in flu shots</p>
          <p className="text-xs text-ink-muted">Media preview</p>
        </div>
      </div>
      {square && <p className="whitespace-pre-line px-3 pt-3 text-sm leading-relaxed text-ink"><span className="font-semibold">{handle} </span>{short}</p>}
      <div className="flex gap-5 px-3 py-3 text-xs text-ink-faint">
        <span className="inline-flex items-center gap-1"><ThumbsUp className="size-3.5" aria-hidden /> Like</span>
        <span className="inline-flex items-center gap-1"><MessageCircle className="size-3.5" aria-hidden /> Comment</span>
        <span className="inline-flex items-center gap-1"><Repeat2 className="size-3.5" aria-hidden /> {p.id === "x" ? "Repost" : "Share"}</span>
      </div>
    </div>
  );
}
