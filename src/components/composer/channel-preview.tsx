import Image from "next/image";
import { Globe2, Heart, MessageCircle, MoreHorizontal, Repeat2, Send, Share2, ThumbsUp, Bookmark } from "lucide-react";
import type { Channel, SocialAccount } from "@/types";
import { assetById } from "@/data/assets";
import { cn } from "@/lib/utils";

/** Approximate, unbranded mock-ups of how a post reads on each network. */
export function ChannelPreview({ channel, account, caption, mediaIds }: { channel: Channel; account?: SocialAccount; caption: string; mediaIds: string[] }) {
  const name = account?.displayName ?? "Brand account";
  const media = mediaIds.map((id) => assetById[id]).filter(Boolean);
  const text = caption.trim() || "Your caption will appear here.";
  const truncated = channel === "instagram" ? text : text.length > 280 ? `${text.slice(0, 280)}… see more` : text;

  const header = (
    <div className="flex items-center gap-2.5 px-3 py-2.5">
      <span className={cn("grid size-9 place-items-center bg-ink text-[11px] font-bold text-white", channel === "linkedin" ? "rounded-md" : "rounded-full")}>
        {name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("")}
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-[13px] font-semibold">{channel === "instagram" ? account?.handle.replace(/^@/, "") ?? name : name}</p>
        <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
          {channel === "linkedin" ? `${(account?.followers ?? 0).toLocaleString()} followers · ` : null}
          {channel === "instagram" ? "Sponsored preview" : <>Just now · <Globe2 className="size-3" aria-hidden /></>}
        </p>
      </div>
      <MoreHorizontal className="size-4 text-muted-foreground" aria-hidden />
    </div>
  );

  const mediaBlock = media.length > 0 && (
    <div className={cn("grid gap-0.5 bg-secondary", media.length > 1 && channel !== "instagram" && "grid-cols-2")}>
      {(channel === "instagram" ? media.slice(0, 1) : media).map((a, i) => (
        <div key={a.id} className={cn("relative", channel === "instagram" ? "aspect-square" : media.length === 1 ? "aspect-[4/3]" : media.length === 3 && i === 0 ? "col-span-2 aspect-[2/1]" : "aspect-square")}>
          <Image src={a.src} alt={a.alt} fill sizes="400px" className="object-cover" />
        </div>
      ))}
    </div>
  );

  const body = <p className={cn("px-3 text-[13px] leading-relaxed whitespace-pre-wrap break-words", !caption.trim() && "text-muted-foreground italic")}>{truncated}</p>;

  return (
    <div className="overflow-hidden rounded-xl border bg-white text-ink" aria-label={`Preview on ${channel}`}>
      {header}
      {channel === "instagram" ? (
        <>
          {mediaBlock || <div className="grid aspect-square place-items-center bg-secondary text-xs text-muted-foreground">Instagram needs an image</div>}
          {media.length > 1 && <p className="pt-2 text-center text-[11px] text-muted-foreground">1 of {media.length} · carousel</p>}
          <div className="flex items-center gap-3 px-3 py-2.5 text-ink"><Heart className="size-5" /><MessageCircle className="size-5" /><Send className="size-5" /><Bookmark className="ml-auto size-5" /></div>
          <div className="pb-3">{body}</div>
        </>
      ) : (
        <>
          <div className="pb-2.5">{body}</div>
          {mediaBlock}
          <div className="mx-3 mt-1 flex justify-around border-t py-1.5 text-[12px] font-medium text-muted-foreground">
            {channel === "facebook" ? (
              <><Act icon={ThumbsUp} label="Like" /><Act icon={MessageCircle} label="Comment" /><Act icon={Share2} label="Share" /></>
            ) : (
              <><Act icon={ThumbsUp} label="Like" /><Act icon={MessageCircle} label="Comment" /><Act icon={Repeat2} label="Repost" /><Act icon={Send} label="Send" /></>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Act({ icon: Icon, label }: { icon: typeof Heart; label: string }) {
  return <span className="inline-flex items-center gap-1.5 px-2 py-1"><Icon className="size-4" aria-hidden />{label}</span>;
}
