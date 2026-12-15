import type { ContentFormat, Platform } from "@/types";

/**
 * Central, configurable platform rules for the composer, previews and readiness checks.
 *
 * PROVISIONAL: these values are illustrative and must be validated against each platform's
 * official API documentation during production integration. UI components read them from here
 * and never hardcode limits.
 */
export interface PlatformRules {
  /** Hard caption limit in characters. */
  captionLimit: number;
  /** Characters shown before the platform collapses the caption behind "See more". */
  foldAt: number;
  /** Formats the composer may target on this platform. Empty = publishing not supported in the prototype. */
  formats: ContentFormat[];
  /** Maximum images in one post. */
  maxImages: number;
  /** Maximum video length in seconds. */
  maxVideoSec: number;
  /** Maximum hashtags before the platform rejects or penalizes the post (0 = no fixed limit). */
  maxHashtags: number;
  /** Whether links in the caption are clickable. */
  clickableLinks: boolean;
  /** Whether the platform renders a link preview card. */
  linkPreview: boolean;
  /** Whether per-image alt text can be supplied through the API. */
  altText: boolean;
  /** A text-only post is impossible: at least one media item is required. */
  requiresMedia: boolean;
}

export const PLATFORM_RULES: Partial<Record<Platform, PlatformRules>> = {
  facebook: { captionLimit: 63206, foldAt: 240, formats: ["text", "image", "multi_image", "video", "link"], maxImages: 10, maxVideoSec: 240 * 60, maxHashtags: 0, clickableLinks: true, linkPreview: true, altText: true, requiresMedia: false },
  instagram: { captionLimit: 2200, foldAt: 125, formats: ["image", "multi_image", "video"], maxImages: 10, maxVideoSec: 15 * 60, maxHashtags: 30, clickableLinks: false, linkPreview: false, altText: true, requiresMedia: true },
  linkedin: { captionLimit: 3000, foldAt: 210, formats: ["text", "image", "multi_image", "video", "link"], maxImages: 9, maxVideoSec: 10 * 60, maxHashtags: 0, clickableLinks: true, linkPreview: true, altText: true, requiresMedia: false },
};

export const rulesFor = (p: Platform): PlatformRules | undefined => PLATFORM_RULES[p];

export const supportsFormat = (p: Platform, f: ContentFormat) => !!rulesFor(p)?.formats.includes(f);

export const formatMeta: Record<ContentFormat, { label: string; short: string; description: string; media: "none" | "image" | "images" | "video" | "optional-image" }> = {
  text: { label: "Text post", short: "Text", description: "Caption only.", media: "none" },
  image: { label: "Single image", short: "Image", description: "One image with a caption.", media: "image" },
  multi_image: { label: "Multiple images", short: "Multi-image", description: "Two or more images (album or carousel).", media: "images" },
  video: { label: "Video", short: "Video", description: "One video. Placeholders only in the prototype.", media: "video" },
  link: { label: "Link post", short: "Link", description: "A link with a preview card.", media: "optional-image" },
};

export const FORMATS: ContentFormat[] = ["text", "image", "multi_image", "video", "link"];

export const CTA_OPTIONS = ["Learn more", "Contact us", "Apply now", "Sign up", "Book now", "Register", "Download"];

/** Counts hashtags the way the platforms do: #word tokens. */
export const countHashtags = (text: string) => (text.match(/(^|\s)#[\p{L}\p{N}_]+/gu) ?? []).length;

/** Character count as platforms count it (code points, so emoji count once). */
export const charCount = (text: string) => [...text].length;

export const isValidUrl = (url: string) => {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
};
