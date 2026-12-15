/**
 * Shared domain types for Social Studio.
 * These mirror the records the real backend will own; the prototype fills them from src/data.
 */

export type ID = string;
/** ISO 8601 timestamp, always with a time zone (UTC "Z" in mock data). */
export type ISODate = string;

/* ---------- Brands ---------- */

export type BrandId =
  | "ama-enterprise"
  | "ama-corporate"
  | "ama-practices"
  | "southern-primary-care"
  | "st-louis-area"
  | "southeast-missouri"
  | "missouri-valley"
  | "ama-ohio"
  | "ama-ltc"
  | "post-acute-medical";

export type BrandKind = "enterprise" | "organization" | "network";

export interface Brand {
  id: BrandId;
  name: string;
  shortName: string;
  /** Parent brand: networks sit under AMA Practices; organizations under the enterprise. */
  parentId?: BrandId;
  kind: BrandKind;
  /** Accent used for brand dots, chips and calendar colour-coding. */
  color: string;
  initials: string;
  description: string;
  website?: string;
}

/* ---------- Channels & accounts ---------- */

export type Channel = "facebook" | "instagram" | "linkedin";

export type AccountStatus = "connected" | "needs_reconnect" | "not_connected";

export interface SocialAccount {
  id: ID;
  brandId: BrandId;
  channel: Channel;
  handle: string;
  displayName: string;
  followers: number;
  status: AccountStatus;
  /** Every account in the prototype is illustrative, not a verified connection. */
  isDemo: true;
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

export interface Asset {
  id: ID;
  name: string;
  type: AssetType;
  /** Public path to the file (or its poster frame). */
  src: string;
  alt: string;
  brandId: BrandId;
  tags: string[];
  approved: boolean;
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
