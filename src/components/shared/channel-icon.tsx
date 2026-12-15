import { Camera, MapPin, Music2, Play } from "lucide-react";
import type { Platform } from "@/types";
import { platformMeta } from "@/lib/channels";
import { cn } from "@/lib/utils";

/**
 * Neutral platform marks (no third-party logos in the prototype).
 * Colours are the networks' recognisable hues so platforms are identifiable at a glance.
 */
const style: Record<Platform, string> = {
  facebook: "bg-[#1877F2] text-white",
  instagram: "bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white",
  linkedin: "bg-[#0A66C2] text-white",
  google_business: "bg-white text-[#1A73E8] ring-1 ring-inset ring-border",
  youtube: "bg-[#E62117] text-white",
  tiktok: "bg-[#111111] text-white",
  x: "bg-[#111111] text-white",
};

const glyph: Partial<Record<Platform, string>> = { facebook: "f", linkedin: "in", x: "X" };
const iconFor: Partial<Record<Platform, typeof Camera>> = { instagram: Camera, google_business: MapPin, youtube: Play, tiktok: Music2 };

export function ChannelIcon({ channel, size = "md", className }: { channel: Platform; size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  const s = size === "sm" ? "size-4 rounded text-[9px]" : size === "lg" ? "size-8 rounded-lg text-sm" : size === "xl" ? "size-10 rounded-xl text-base" : "size-5 rounded-md text-[10px]";
  const Icon = iconFor[channel];
  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center font-bold leading-none", s, style[channel], className)} title={platformMeta[channel].label}>
      {Icon ? <Icon className={size === "lg" || size === "xl" ? "size-[50%]" : "size-[60%]"} aria-hidden /> : <span aria-hidden>{glyph[channel]}</span>}
      <span className="sr-only">{platformMeta[channel].label}</span>
    </span>
  );
}

export function ChannelStack({ channels, size = "sm" }: { channels: Platform[]; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5">
      {channels.map((c) => (
        <ChannelIcon key={c} channel={c} size={size} />
      ))}
    </span>
  );
}
