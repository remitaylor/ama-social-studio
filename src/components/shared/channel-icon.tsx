import { Camera } from "lucide-react";
import type { Channel } from "@/types";
import { channelMeta } from "@/lib/channels";
import { cn } from "@/lib/utils";

/**
 * Neutral channel marks (no third-party logos in the prototype).
 * Colours are the networks' recognisable hues so channels are identifiable at a glance.
 */
const style: Record<Channel, string> = {
  facebook: "bg-[#1877F2] text-white",
  instagram: "bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white",
  linkedin: "bg-[#0A66C2] text-white",
};

export function ChannelIcon({ channel, size = "md", className }: { channel: Channel; size?: "sm" | "md" | "lg"; className?: string }) {
  const s = size === "sm" ? "size-4 rounded text-[9px]" : size === "lg" ? "size-8 rounded-lg text-sm" : "size-5 rounded-md text-[10px]";
  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center font-bold leading-none", s, style[channel], className)} title={channelMeta[channel].label}>
      {channel === "instagram" ? <Camera className={size === "lg" ? "size-4" : "size-[60%]"} aria-hidden /> : <span aria-hidden>{channel === "facebook" ? "f" : "in"}</span>}
      <span className="sr-only">{channelMeta[channel].label}</span>
    </span>
  );
}

export function ChannelStack({ channels, size = "sm" }: { channels: Channel[]; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5">
      {channels.map((c) => (
        <ChannelIcon key={c} channel={c} size={size} />
      ))}
    </span>
  );
}
