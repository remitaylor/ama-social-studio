/**
 * Shared domain types for Social Studio.
 * These mirror the records the real backend will own; the prototype fills them from src/data.
 */

export type ID = string;
/** ISO 8601 timestamp, always with a time zone (UTC "Z" in mock data). */
export type ISODate = string;

/* ---------- Brands ---------- */

/** Stable, URL-safe brand ID. Seed brands use readable slugs; brands created in the app get a generated slug. */
export type BrandId = string;

/**
 * Marketing/operational brand types. The hierarchy follows how AMA markets itself,
 * not strictly its legal structure (legal entities are recorded on the brand instead).
 */
export type BrandKind =
  | "enterprise"
  | "organization"
  | "subsidiary"
  | "brand"
  | "network"
  | "practice"
  | "hospital"
  | "location";

export type BrandStatus = "active" | "archived";

export interface Brand {
  id: BrandId;
  name: string;
  shortName: string;
  /** Every brand except the enterprise root has a parent. */
  parentId?: BrandId;
  kind: BrandKind;
  /** Accent used for brand dots, chips and calendar colour-coding. */
  color: string;
  secondaryColor?: string;
  initials: string;
  description: string;
  website?: string;
  /** Associated legal entity, where relevant (informational only). */
  legalEntity?: string;
  primaryContactId?: ID;
  /** IANA time zone used as the brand's default for scheduling. */
  timeZone: string;
  status: BrandStatus;
  createdAt: ISODate;
  archivedAt?: ISODate;
  /** True for brands created in this browser (not part of the seeded demo data). */
  isLocal?: boolean;
}

/* ---------- Channels & accounts ---------- */

/** Channels the composer can publish to in this prototype. */
export type Channel = "facebook" | "instagram" | "linkedin";

/** Every platform an account record can represent. Only `Channel`s are publishable for now. */
export type Platform = Channel | "google_business" | "youtube" | "tiktok" | "x";

export type AccountStatus = "connected" | "needs_reconnect" | "disconnected" | "not_connected" | "error";

export type AccountType = "page" | "business_profile" | "company_page" | "location_profile" | "channel" | "profile";

export type AccountCapability = "publish" | "schedule" | "analytics" | "inbox" | "reviews";

export interface SocialAccount {
  id: ID;
  brandId: BrandId;
  channel: Platform;
  accountType: AccountType;
  handle: string;
  displayName: string;
  followers: number;
  status: AccountStatus;
  /** Last successful (simulated) sync. */
  lastSyncAt?: ISODate;
  /** Explanation shown for error / reconnect states. */
  statusNote?: string;
  archived?: boolean;
  /** Every account in the prototype is illustrative, not a verified connection. */
  isDemo: true;
  /** True for account records created in this browser. */
  isLocal?: boolean;
  createdAt?: ISODate;
}

/* ---------- Brand kit, guidelines, team ---------- */

export interface BrandLogo {
  /** Free-text description of the approved file (prototype has no uploads). */
  label: string;
  note?: string;
  /** Optional reference to an Asset Library record. */
  assetId?: ID;
}

export interface BrandColor {
  id: ID;
  name: string;
  hex: string;
  role: "primary" | "secondary" | "accent";
}

export interface BrandDocument {
  id: ID;
  name: string;
  kind: "guidelines" | "template" | "policy" | "other";
  updatedAt: ISODate;
}

export interface BrandKit {
  brandId: BrandId;
  logos: { primary?: BrandLogo; secondary?: BrandLogo; mark?: BrandLogo };
  colors: BrandColor[];
  typography: { heading: string; body: string; notes: string };
  documents: BrandDocument[];
  imageryAssetIds: ID[];
  /** Illustrative until marketing replaces it with approved materials. */
  approval: "illustrative" | "approved";
  updatedAt: ISODate;
}

export interface ContentGuidelines {
  brandId: BrandId;
  description: string;
  mission: string;
  audiences: string[];
  voice: string;
  toneTraits: string[];
  preferredTerms: string[];
  avoidTerms: string[];
  approvedMessages: string[];
  ctas: string[];
  hashtags: string[];
  disclaimers: string[];
  sensitive: string[];
  pillars: string[];
  approval: "illustrative" | "approved";
  updatedAt: ISODate;
}

export type BrandRole = "brand_lead" | "contributor" | "brand_approver" | "compliance_reviewer" | "viewer";

export interface BrandTeamMember {
  userId: ID;
  role: BrandRole;
  responsibilities: string;
  canApprove: boolean;
  status: "active" | "invited" | "paused";
}

export interface ApprovalPreferences {
  requireMarketing: boolean;
  requireBrandRep: boolean;
  requireCompliance: boolean;
  allowBypass: boolean;
  bypassUserIds: ID[];
}

/* ---------- Users ---------- */

export type Role = "admin" | "approver" | "editor" | "viewer";

export interface User {
  id: ID;
  name: string;
  initials: string;
  title: string;
  role: Role;
  /** Brands the user can work in; empty = all brands. */
  brandIds: BrandId[];
  avatarColor: string;
}

/* ---------- Posts ---------- */

export type PostStatus =
  | "draft"
  | "in_review"
  | "changes_requested"
  | "approved"
  | "scheduled"
  | "publishing"
  | "published"
  | "failed"
  | "archived";

export interface PostMetrics {
  impressions: number;
  reach: number;
  engagements: number;
  clicks: number;
}

/** One post can go to several channels, each with its own caption and media. */
export interface ChannelVariant {
  channel: Channel;
  accountId: ID;
  caption: string;
  mediaIds: ID[];
  /** Per-channel outcome once published (or a failure message). */
  metrics?: PostMetrics;
  error?: string;
}

export interface Post {
  id: ID;
  brandId: BrandId;
  title: string;
  status: PostStatus;
  campaignId?: ID;
  authorId: ID;
  createdAt: ISODate;
  updatedAt: ISODate;
  /** When the post is (or was) due to go out. Drafts may not have one yet. */
  scheduledAt?: ISODate;
  publishedAt?: ISODate;
  /** Primary thumbnail (first media item). */
  mediaIds: ID[];
  variants: ChannelVariant[];
  tags: string[];
  /** True for drafts created in this browser with the composer. */
  isLocal?: boolean;
}

/* ---------- Content Studio (master content + account variants) ---------- */

/** Prototype content formats. Which ones a platform accepts lives in src/lib/content/platform-rules.ts. */
export type ContentFormat = "text" | "image" | "multi_image" | "video" | "link";

export type ContentObjective =
  | "awareness"
  | "engagement"
  | "recruitment"
  | "provider_spotlight"
  | "patient_education"
  | "service_promotion"
  | "event_promotion"
  | "corporate_announcement"
  | "other";

/** A media reference. `alt` overrides the asset library's description for this post only. */
export interface MediaRef {
  assetId: ID;
  alt?: string;
}

export interface LinkInfo {
  url: string;
  /** Call-to-action label shown with the link preview where the platform supports one. */
  cta?: string;
}

/** "inherit" = use the master value; "custom" = use the variant's own value. */
export type InheritMode = "inherit" | "custom";

/** Per-account publishing state. Always "not_planned" or "planned" in the prototype (no real jobs). */
export interface VariantPublishing {
  state: "not_planned" | "planned" | "queued" | "published" | "failed";
  plannedAt?: ISODate;
  /** Filled by the future publishing service. */
  externalPostId?: string;
  error?: string;
}

/** Account-specific version of a content record. Inherits from the master unless customized. */
export interface ContentVariant {
  id: ID;
  contentId: ID;
  accountId: ID;
  platform: Platform;
  captionMode: InheritMode;
  /** Used only when captionMode is "custom". */
  caption: string;
  mediaMode: InheritMode;
  /** Used only when mediaMode is "custom". */
  media: MediaRef[];
  /** Overrides the master format when set (e.g. a link post on LinkedIn, an image post on Instagram). */
  format?: ContentFormat;
  /** Overrides the master link when set. */
  link?: LinkInfo;
  publishing: VariantPublishing;
}

/** An intended publishing time. Not a scheduled job: nothing is queued in the prototype. */
export interface PlannedPublish {
  /** Local date and time as entered, in `timeZone`. */
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  timeZone: string;
  /** The same moment in UTC. */
  at: ISODate;
  savedAt: ISODate;
}

export type ReviewerCategory = "marketing" | "brand_rep" | "compliance";

/** Saved review preparation. Nobody is notified until Approvals (Prompt 06) exists. */
export interface ReviewPrep {
  note: string;
  reviewers: ReviewerCategory[];
  /** Copy of the brand's approval preferences when the preparation was saved. */
  approvalSnapshot: ApprovalPreferences;
  preparedAt: ISODate;
}

/** Master content record. One per post, owned by one brand, targeting one or more of its accounts. */
export interface ContentItem {
  schemaVersion: 2;
  id: ID;
  brandId: BrandId;
  /** Internal only. Never shown in social previews. */
  title: string;
  caption: string;
  media: MediaRef[];
  format: ContentFormat;
  link?: LinkInfo;
  campaignId?: ID;
  pillar?: string;
  objective?: ContentObjective;
  /** Internal only. */
  tags: string[];
  /** Internal only. */
  notes: string;
  creatorId: ID;
  ownerId: ID;
  createdAt: ISODate;
  updatedAt: ISODate;
  status: PostStatus;
  planned?: PlannedPublish;
  review?: ReviewPrep;
  /** Selected account IDs, in display order. Each has exactly one variant. */
  accountIds: ID[];
  variants: ContentVariant[];
}

/* ---------- Campaigns ---------- */

export type CampaignStatus = "planning" | "active" | "completed" | "paused";

export interface Campaign {
  id: ID;
  name: string;
  brandIds: BrandId[];
  objective: string;
  startDate: ISODate;
  endDate: ISODate;
  status: CampaignStatus;
  ownerId: ID;
  color: string;
}

/* ---------- Assets ---------- */

export type AssetType = "image" | "video" | "document" | "template";

/**
 * illustrative = demo placeholder (AI-generated), never approved marketing material.
 * needs_review = shows people or care settings and needs consent/marketing review before use.
 * approved = carries a (demo) approval record from marketing.
 */
export type AssetReview = "illustrative" | "needs_review" | "approved";

/** brand = only the owning brand and its sub-brands can use it; shared = available to every AMA brand. */
export type AssetVisibility = "brand" | "shared";

export interface Asset {
  id: ID;
  name: string;
  type: AssetType;
  /** Public path to the file (or its poster frame). */
  src: string;
  alt: string;
  brandId: BrandId;
  tags: string[];
  review: AssetReview;
  visibility: AssetVisibility;
  /** Videos only: illustrative duration. Prototype videos are poster-frame placeholders. */
  durationSec?: number;
  /** True when the record is a labeled placeholder rather than real media (e.g. demo video). */
  placeholder?: boolean;
  uploadedBy: ID;
  uploadedAt: ISODate;
  width: number;
  height: number;
  /** Bytes */
  size: number;
}

/* ---------- Approvals ---------- */

export type ApprovalStatus = "pending" | "approved" | "changes_requested";

export interface Approval {
  id: ID;
  postId: ID;
  requestedBy: ID;
  reviewerId: ID;
  status: ApprovalStatus;
  requestedAt: ISODate;
  dueAt: ISODate;
  note?: string;
}

/* ---------- Notifications & activity ---------- */

export type NotificationType = "approval" | "comment" | "account" | "publish" | "mention" | "message";

export interface Notification {
  id: ID;
  type: NotificationType;
  title: string;
  body: string;
  createdAt: ISODate;
  read: boolean;
  href: string;
  brandId?: BrandId;
}

export interface Activity {
  id: ID;
  userId: ID;
  /** Sentence fragment after the user's name, e.g. "approved". */
  action: string;
  target: string;
  href: string;
  brandId: BrandId;
  createdAt: ISODate;
}

export interface InboxThread {
  id: ID;
  brandId: BrandId;
  channel: Channel;
  author: string;
  preview: string;
  receivedAt: ISODate;
  unread: boolean;
}

/* ---------- Analytics ---------- */

export type MetricFormat = "number" | "compact" | "percent";

/** A headline number with the value for the comparison period. */
export interface AnalyticsMetric {
  key: "audience" | "reach" | "engagementRate" | "publishedPosts" | "impressions" | "engagements";
  label: string;
  value: number;
  previous: number;
  format: MetricFormat;
}

/** One day of results for one account. */
export interface DailyStat {
  date: string; // YYYY-MM-DD
  brandId: BrandId;
  channel: Channel;
  followers: number;
  reach: number;
  impressions: number;
  engagements: number;
  posts: number;
}

export type DateRangeKey = "7d" | "30d" | "90d";
