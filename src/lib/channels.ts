import type { AccountCapability, AccountStatus, AccountType, Channel, Platform } from "@/types";

/** Channel metadata. Chart colours follow the Social Studio palette, not the networks' own brand colours. */
export const channelMeta: Record<Channel, { label: string; chartColor: string; captionLimit: number }> = {
  facebook: { label: "Facebook", chartColor: "#7864D8", captionLimit: 63206 },
  instagram: { label: "Instagram", chartColor: "#83CBB6", captionLimit: 2200 },
  linkedin: { label: "LinkedIn", chartColor: "#F2A58D", captionLimit: 3000 },
};

export const channels: Channel[] = ["facebook", "instagram", "linkedin"];

export const isChannel = (p: Platform): p is Channel => p === "facebook" || p === "instagram" || p === "linkedin";

/** Every platform an account record can represent. `publishable` = supported by the composer in this prototype. */
export const platformMeta: Record<Platform, { label: string; publishable: boolean; capabilities: AccountCapability[]; defaultType: AccountType; handleHint: string }> = {
  facebook: { label: "Facebook", publishable: true, capabilities: ["publish", "schedule", "analytics", "inbox"], defaultType: "page", handleHint: "Page name or URL" },
  instagram: { label: "Instagram", publishable: true, capabilities: ["publish", "schedule", "analytics", "inbox"], defaultType: "business_profile", handleHint: "@handle" },
  linkedin: { label: "LinkedIn", publishable: true, capabilities: ["publish", "schedule", "analytics"], defaultType: "company_page", handleHint: "Company page slug" },
  google_business: { label: "Google Business Profile", publishable: false, capabilities: ["reviews", "analytics"], defaultType: "location_profile", handleHint: "Location name" },
  youtube: { label: "YouTube", publishable: false, capabilities: ["analytics"], defaultType: "channel", handleHint: "@channel" },
  tiktok: { label: "TikTok", publishable: false, capabilities: ["analytics"], defaultType: "profile", handleHint: "@handle" },
  x: { label: "X", publishable: false, capabilities: ["analytics"], defaultType: "profile", handleHint: "@handle" },
};

export const platforms = Object.keys(platformMeta) as Platform[];

export const capabilityLabel: Record<AccountCapability, string> = { publish: "Publish", schedule: "Schedule", analytics: "Analytics", inbox: "Inbox", reviews: "Reviews" };

export const accountTypeLabel: Record<AccountType, string> = {
  page: "Page",
  business_profile: "Business profile",
  company_page: "Company page",
  location_profile: "Location profile",
  channel: "Channel",
  profile: "Profile",
};

export const accountStatusMeta: Record<AccountStatus, { label: string; className: string; dot: string; attention: boolean }> = {
  connected: { label: "Connected (Demo)", className: "bg-mint-soft text-mint-ink", dot: "bg-mint", attention: false },
  needs_reconnect: { label: "Needs reconnection (Demo)", className: "bg-amber-soft text-amber-ink", dot: "bg-amber", attention: true },
  error: { label: "Error (Demo)", className: "bg-red-50 text-red-700", dot: "bg-red-500", attention: true },
  disconnected: { label: "Disconnected", className: "bg-coral-soft text-coral-ink", dot: "bg-coral", attention: true },
  not_connected: { label: "Not connected", className: "bg-slate-100 text-slate-600", dot: "bg-slate-400", attention: false },
};
