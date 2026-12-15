import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { assetById } from "@/data/assets";
import { cn } from "@/lib/utils";

/** Square thumbnail for a post's first media item, with a neutral fallback. */
export function PostThumb({ mediaIds, className, sizes = "56px" }: { mediaIds: string[]; className?: string; sizes?: string }) {
  const asset = mediaIds[0] ? assetById[mediaIds[0]] : undefined;
  return (
    <span className={cn("relative block size-14 shrink-0 overflow-hidden rounded-lg bg-secondary", className)}>
      {asset ? <Image src={asset.src} alt={asset.alt} fill sizes={sizes} className="object-cover" /> : <ImageIcon className="absolute inset-0 m-auto size-5 text-muted-foreground" aria-label="No media" />}
    </span>
  );
}
