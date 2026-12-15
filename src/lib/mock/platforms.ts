/** Social platforms the tool supports. All connections are mocked in the prototype. */
export type PlatformId = "facebook" | "instagram" | "linkedin" | "x" | "tiktok" | "youtube";

export type Platform = {
  id: PlatformId;
  name: string;
  /** Short label drawn inside the platform badge (no third-party logos in the prototype). */
  glyph: string;
  color: string;
  /** Meta covers Facebook + Instagram through one connection. */
  provider: "Meta" | "LinkedIn" | "X" | "TikTok" | "Google";
  captionLimit: number;
};

export const platforms: Record<PlatformId, Platform> = {
  facebook: { id: "facebook", name: "Facebook", glyph: "f", color: "#1877F2", provider: "Meta", captionLimit: 63206 },
  instagram: { id: "instagram", name: "Instagram", glyph: "IG", color: "#D62976", provider: "Meta", captionLimit: 2200 },
  linkedin: { id: "linkedin", name: "LinkedIn", glyph: "in", color: "#0A66C2", provider: "LinkedIn", captionLimit: 3000 },
  x: { id: "x", name: "X", glyph: "X", color: "#14171A", provider: "X", captionLimit: 280 },
  tiktok: { id: "tiktok", name: "TikTok", glyph: "TT", color: "#111827", provider: "TikTok", captionLimit: 2200 },
  youtube: { id: "youtube", name: "YouTube", glyph: "YT", color: "#E0262A", provider: "Google", captionLimit: 5000 },
};

export const platformList = Object.values(platforms);
