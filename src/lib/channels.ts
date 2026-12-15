import type { Channel } from "@/types";

/** Channel metadata. Chart colours follow the Social Studio palette, not the networks' own brand colours. */
export const channelMeta: Record<Channel, { label: string; chartColor: string; captionLimit: number }> = {
  facebook: { label: "Facebook", chartColor: "#7864D8", captionLimit: 63206 },
  instagram: { label: "Instagram", chartColor: "#83CBB6", captionLimit: 2200 },
  linkedin: { label: "LinkedIn", chartColor: "#F2A58D", captionLimit: 3000 },
};

export const channels: Channel[] = ["facebook", "instagram", "linkedin"];
