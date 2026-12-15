"use client";

import Image from "next/image";
import { useState } from "react";
import { Bookmark, ChevronLeft, ChevronRight, Globe2, Heart, MessageCircle, Monitor, MoreHorizontal, Play, Repeat2, Send, Share2, Smartphone, ThumbsUp } from "lucide-react";
import type { Brand, LinkInfo, MediaRef, SocialAccount } from "@/types";
import { assetById } from "@/data/assets";
import { effectiveFor, formatMeta, rulesFor } from "@/lib/content";
import { platformMeta } from "@/lib/channels";
import { readableOn } from "@/lib/color";
import { cn } from "@/lib/utils";
import { ChannelIcon } from "@/components/shared/channel-icon";
import { accountTabLabel, useComposer } from "./composer-context";

type Device = "desktop" | "mobile";

export function PreviewPanel() {
  const { item, accountById, previewAccountId, setPreviewAccountId, brand } = useComposer();
  const [device, setDevice] = useState<Device>("desktop");
  const selected = item.accountIds.map((id) => accountById.get(id)).filter((a): a is SocialAccount => !!a && !!rulesFor(a.channel));
  const active = selected.find((a) => a.id === previewAccountId) ?? selected[0];

  return (
    <section className="surface p-4 sm:p-5" aria-labelledby="preview-heading">
      <div className="flex items-center justify-between gap-2">
        <h2 id="preview-heading" className="text-sm font-semibold">Preview</h2>
        <div className="flex rounded-lg bg-secondary p-0.5" role="radiogroup" aria-label="Preview size">
          {(["desktop", "mobile"] as const).map((d) => (
            <button key={d} type="button" role="radio" aria-checked={device === d} onClick={() => setDevice(d)} className={cn("inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", device === d ? "bg-card text-ink shadow-sm" : "text-muted-foreground")}>
              {d === "desktop" ? <Monitor className="size-3.5" aria-hidden /> : <Smartphone className="size-3.5" aria-hidden />}
              <span className="capitalize">{d}</span>
            </button>
          ))}
        </div>
      </div>

      {selected.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed p-8 text-center">
          <p className="text-sm font-medium">Choose an account to preview</p>
          <p className="mt-1 text-xs text-muted-foreground">Facebook, Instagram and LinkedIn previews appear here and update as you type.</p>
        </div>
      ) : (
        <>
          <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Account to preview">
            {selected.map((a) => (
              <button
                key={a.id}
                type="button"
                role="tab"
                aria-selected={active?.id === a.id}
                onClick={() => setPreviewAccountId(a.id)}
                title={`${a.displayName} · ${a.handle}`}
                className={cn("flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", active?.id === a.id ? "border-violet/60 bg-lavender text-violet-ink" : "text-muted-foreground hover:bg-secondary")}
              >
                <ChannelIcon channel={a.channel} size="sm" />
                <span className="max-w-[160px] truncate">{accountTabLabel(a, selected, platformMeta[a.channel].label)}</span>
                {!effectiveFor(item, a.id).captionInherited && <span className="size-1.5 rounded-full bg-violet" aria-label="customized" />}
              </button>
            ))}
          </div>
          {active && (
            <div className={cn("mt-3 rounded-2xl bg-secondary/60 p-3", device === "mobile" && "py-5")}>
              <div className={cn("mx-auto", device === "mobile" ? "max-w-[340px] overflow-hidden rounded-[26px] border-[6px] border-ink/85 bg-white shadow-lg" : "max-w-[500px]")}>
                {device === "mobile" && <div className="flex h-5 items-center justify-center bg-white"><span className="h-1 w-14 rounded-full bg-ink/20" /></div>}
                <SocialPost account={active} brand={brand} device={device} key={`${active.id}-${device}`} />
              </div>
            </div>
          )}
          <p className="mt-2 text-[11px] text-muted-foreground">Preview only. An approximation of an organic post, not the platform&apos;s exact layout. Nothing has been published.</p>
        </>
      )}
    </section>
  );
}

function SocialPost({ account, brand, device }: { account: SocialAccount; brand: Brand; device: Device }) {
  const { item } = useComposer();
  const eff = effectiveFor(item, account.id);
  const props = { account, brand, caption: eff.caption, media: eff.media, link: eff.format === "link" ? eff.link : undefined, format: eff.format, device };
  if (account.channel === "instagram") return <InstagramPost {...props} />;
  if (account.channel === "linkedin") return <LinkedInPost {...props} />;
  return <FacebookPost {...props} />;
}

type PostProps = { account: SocialAccount; brand: Brand; caption: string; media: MediaRef[]; link?: LinkInfo; format: keyof typeof formatMeta; device: Device };

function Avatar({ brand, shape, ring }: { brand: Brand; shape: "circle" | "square"; ring?: boolean }) {
  const inner = (
    <span className={cn("grid size-9 shrink-0 place-items-center text-[11px] font-bold", shape === "circle" ? "rounded-full" : "rounded-md")} style={{ background: brand.color, color: readableOn(brand.color) }}>
      {brand.initials}
    </span>
  );
  return ring ? <span className="rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] p-[2px]"><span className="block rounded-full bg-white p-[2px]">{inner}</span></span> : inner;
}

/** Caption with hashtags/links styled and a "See more" fold at the platform's limit. */
function Caption({ text, foldAt, tone, lead, more = "See more" }: { text: string; foldAt: number; tone: string; lead?: React.ReactNode; more?: string }) {
  const [open, setOpen] = useState(false);
  const chars = [...text];
  const folded = !open && chars.length > foldAt;
  const shown = folded ? chars.slice(0, foldAt).join("").trimEnd() : text;
  if (!text.trim()) return <p className="px-3 text-[13px] text-muted-foreground italic">{lead}Your caption will appear here.</p>;
  return (
    <p className="px-3 text-[13px] leading-relaxed whitespace-pre-wrap break-words">
      {lead}
      {shown.split(/(#[\p{L}\p{N}_]+|https?:\/\/\S+)/u).map((part, i) => (/^(#|https?:)/.test(part) ? <span key={i} className={tone}>{part}</span> : part))}
      {folded && <>… <button type="button" className="font-medium text-muted-foreground hover:underline" onClick={() => setOpen(true)}>{more}</button></>}
    </p>
  );
}

function Media({ media, layout }: { media: MediaRef[]; layout: "grid" | "carousel" }) {
  const [idx, setIdx] = useState(0);
  const items = media.map((m) => ({ ref: m, asset: assetById[m.assetId] })).filter((x) => x.asset);
  if (!items.length) return null;
  const video = items.find((x) => x.asset.type === "video");
  if (video) {
    return (
      <div className="relative aspect-[4/5] max-h-[420px] w-full bg-black">
        <Image src={video.asset.src} alt={video.ref.alt ?? video.asset.alt} fill sizes="500px" className="object-cover opacity-90" />
        <span className="absolute inset-0 grid place-items-center"><span className="grid size-14 place-items-center rounded-full bg-black/55 text-white"><Play className="size-6 fill-white" aria-hidden /></span></span>
        <span className="absolute bottom-2 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">Video placeholder</span>
      </div>
    );
  }
  if (layout === "carousel") {
    const cur = items[Math.min(idx, items.length - 1)];
    return (
      <div className="relative aspect-square w-full bg-secondary">
        <Image src={cur.asset.src} alt={cur.ref.alt ?? cur.asset.alt} fill sizes="500px" className="object-cover" />
        {items.length > 1 && (
          <>
            <span className="absolute top-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white">{idx + 1}/{items.length}</span>
            {idx > 0 && <button type="button" aria-label="Previous image" onClick={() => setIdx(idx - 1)} className="absolute top-1/2 left-2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow"><ChevronLeft className="size-4" /></button>}
            {idx < items.length - 1 && <button type="button" aria-label="Next image" onClick={() => setIdx(idx + 1)} className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow"><ChevronRight className="size-4" /></button>}
          </>
        )}
      </div>
    );
  }
  const n = items.length;
  const shown = items.slice(0, 4);
  return (
    <div className={cn("grid gap-0.5 bg-white", n > 1 && "grid-cols-2")}>
      {shown.map((x, i) => (
        <div key={x.ref.assetId} className={cn("relative bg-secondary", n === 1 ? "aspect-[4/3]" : n === 3 && i === 0 ? "col-span-2 aspect-[2/1]" : "aspect-square")}>
          <Image src={x.asset.src} alt={x.ref.alt ?? x.asset.alt} fill sizes="300px" className="object-cover" />
          {i === 3 && n > 4 && <span className="absolute inset-0 grid place-items-center bg-black/45 text-2xl font-semibold text-white">+{n - 4}</span>}
        </div>
      ))}
    </div>
  );
}

function LinkCard({ link, media, tone }: { link: LinkInfo; media: MediaRef[]; tone: "fb" | "li" }) {
  let domain = "";
  try {
    domain = new URL(link.url).hostname.replace(/^www\./, "");
  } catch {
    domain = link.url || "add a link";
  }
  const img = media.map((m) => assetById[m.assetId]).find((a) => a?.type === "image");
  return (
    <div className={cn("border-y bg-secondary/40", tone === "li" && "mx-3 overflow-hidden rounded-lg border")}>
      {img && <div className="relative aspect-[1.91/1]"><Image src={img.src} alt="" fill sizes="500px" className="object-cover" /></div>}
      <div className="flex items-center justify-between gap-3 px-3 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-[11px] tracking-wide text-muted-foreground uppercase">{domain}</p>
          <p className="truncate text-[13px] font-semibold">Page title from {domain || "the link"}</p>
        </div>
        {link.cta && <span className="shrink-0 rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold">{link.cta}</span>}
      </div>
    </div>
  );
}

function FacebookPost({ account, brand, caption, media, link, format }: PostProps) {
  const rules = rulesFor("facebook")!;
  return (
    <article className="bg-white text-ink" aria-label={`Facebook preview for ${account.displayName}`}>
      <header className="flex items-center gap-2.5 px-3 py-2.5">
        <Avatar brand={brand} shape="circle" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13px] font-semibold">{account.displayName}</p>
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground">Preview · <Globe2 className="size-3" aria-hidden /></p>
        </div>
        <MoreHorizontal className="size-4 text-muted-foreground" aria-hidden />
      </header>
      <div className="pb-2.5"><Caption text={caption} foldAt={rules.foldAt} tone="text-[#1877F2]" /></div>
      {link ? <LinkCard link={link} media={media} tone="fb" /> : format !== "text" && <Media media={media} layout="grid" />}
      <footer className="mx-3 mt-1 flex justify-around border-t py-1.5 text-[12px] font-medium text-muted-foreground">
        <Act icon={ThumbsUp} label="Like" /><Act icon={MessageCircle} label="Comment" /><Act icon={Share2} label="Share" />
      </footer>
    </article>
  );
}

function InstagramPost({ account, brand, caption, media, format, device }: PostProps) {
  const rules = rulesFor("instagram")!;
  const handle = account.handle.replace(/^@/, "");
  const hasMedia = media.some((m) => assetById[m.assetId]);
  return (
    <article className="bg-white text-ink" aria-label={`Instagram preview for ${account.displayName}`}>
      <header className="flex items-center gap-2.5 px-3 py-2">
        <Avatar brand={brand} shape="circle" ring />
        <p className="min-w-0 flex-1 truncate text-[13px] font-semibold">{handle}</p>
        <MoreHorizontal className="size-4" aria-hidden />
      </header>
      {hasMedia && format !== "text" && format !== "link" ? (
        <Media media={media} layout="carousel" />
      ) : (
        <div className="grid aspect-square place-items-center bg-secondary px-6 text-center text-xs text-muted-foreground">
          Instagram posts need an image or video.{format === "text" || format === "link" ? ` ${formatMeta[format].label}s aren't supported here.` : ""}
        </div>
      )}
      <div className="flex items-center gap-3.5 px-3 py-2.5"><Heart className="size-5" aria-hidden /><MessageCircle className="size-5" aria-hidden /><Send className="size-5" aria-hidden /><Bookmark className="ml-auto size-5" aria-hidden /></div>
      <div className={cn("pb-3", device === "mobile" && "pb-4")}>
        <Caption text={caption} foldAt={rules.foldAt} tone="text-[#00376B]" more="more" lead={caption.trim() ? <span className="mr-1 font-semibold">{handle}</span> : undefined} />
      </div>
    </article>
  );
}

function LinkedInPost({ account, brand, caption, media, link, format }: PostProps) {
  const rules = rulesFor("linkedin")!;
  return (
    <article className="bg-white text-ink" aria-label={`LinkedIn preview for ${account.displayName}`}>
      <header className="flex items-start gap-2.5 px-3 py-2.5">
        <Avatar brand={brand} shape="square" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13px] font-semibold">{account.displayName}</p>
          {account.followers > 0 && <p className="text-[11px] text-muted-foreground">{account.followers.toLocaleString()} followers</p>}
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground">Preview · <Globe2 className="size-3" aria-hidden /></p>
        </div>
        <MoreHorizontal className="size-4 text-muted-foreground" aria-hidden />
      </header>
      <div className="pb-2.5"><Caption text={caption} foldAt={rules.foldAt} tone="font-semibold text-[#0A66C2]" more="see more" /></div>
      {link ? <div className="pb-2"><LinkCard link={link} media={media} tone="li" /></div> : format !== "text" && <Media media={media} layout="grid" />}
      <footer className="mx-3 mt-1 flex justify-around border-t py-1.5 text-[12px] font-medium text-muted-foreground">
        <Act icon={ThumbsUp} label="Like" /><Act icon={MessageCircle} label="Comment" /><Act icon={Repeat2} label="Repost" /><Act icon={Send} label="Send" />
      </footer>
    </article>
  );
}

function Act({ icon: Icon, label }: { icon: typeof Heart; label: string }) {
  return <span className="inline-flex items-center gap-1.5 px-2 py-1"><Icon className="size-4" aria-hidden />{label}</span>;
}
