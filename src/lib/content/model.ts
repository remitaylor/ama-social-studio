import type { BrandId, ContentFormat, ContentItem, ContentVariant, ID, LinkInfo, MediaRef, Platform, Post, SocialAccount } from "@/types";

/**
 * Pure content-model operations. No React, no storage: everything takes a ContentItem and
 * returns a new one, so the same logic can run on a server later.
 *
 * Inheritance: a variant in "inherit" mode has no caption/media of its own and always reads
 * the master's current value, so master edits reach inherited variants automatically and can
 * never overwrite a customized one.
 */

export const CONTENT_SCHEMA_VERSION = 2 as const;

let counter = 0;
export function newId(prefix: string) {
  counter = (counter + 1) % 1e6;
  return `${prefix}-${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function createContent(opts: { brandId: BrandId; userId: ID; now: string; id?: ID }): ContentItem {
  return {
    schemaVersion: CONTENT_SCHEMA_VERSION,
    id: opts.id ?? newId("c"),
    brandId: opts.brandId,
    title: "",
    caption: "",
    media: [],
    format: "text",
    tags: [],
    notes: "",
    creatorId: opts.userId,
    ownerId: opts.userId,
    createdAt: opts.now,
    updatedAt: opts.now,
    status: "draft",
    accountIds: [],
    variants: [],
  };
}

export function newVariant(contentId: ID, accountId: ID, platform: Platform): ContentVariant {
  return { id: newId("v"), contentId, accountId, platform, captionMode: "inherit", caption: "", mediaMode: "inherit", media: [], publishing: { state: "not_planned" } };
}

export const variantFor = (item: ContentItem, accountId: ID) => item.variants.find((v) => v.accountId === accountId);

export interface EffectiveContent {
  caption: string;
  media: MediaRef[];
  format: ContentFormat;
  link?: LinkInfo;
  captionInherited: boolean;
  mediaInherited: boolean;
  formatInherited: boolean;
}

/** What actually goes to one account: its customized values, or the master's. */
export function effectiveFor(item: ContentItem, accountId: ID): EffectiveContent {
  const v = variantFor(item, accountId);
  const captionInherited = !v || v.captionMode === "inherit";
  const mediaInherited = !v || v.mediaMode === "inherit";
  return {
    caption: captionInherited ? item.caption : v!.caption,
    media: mediaInherited ? item.media : v!.media,
    format: v?.format ?? item.format,
    link: v?.link ?? item.link,
    captionInherited,
    mediaInherited,
    formatInherited: !v?.format,
  };
}

const touch = (item: ContentItem, patch: Partial<ContentItem>): ContentItem => ({ ...item, ...patch });

const mapVariant = (item: ContentItem, accountId: ID, fn: (v: ContentVariant) => ContentVariant): ContentItem =>
  touch(item, { variants: item.variants.map((v) => (v.accountId === accountId ? fn(v) : v)) });

export const setMasterCaption = (item: ContentItem, caption: string) => touch(item, { caption });

/** Start customizing an account's caption from the current master text. */
export const customizeCaption = (item: ContentItem, accountId: ID) =>
  mapVariant(item, accountId, (v) => (v.captionMode === "custom" ? v : { ...v, captionMode: "custom", caption: item.caption }));

export const setVariantCaption = (item: ContentItem, accountId: ID, caption: string) =>
  mapVariant(item, accountId, (v) => ({ ...v, captionMode: "custom", caption }));

/** Discard the account's own caption and inherit the master again. */
export const resetCaption = (item: ContentItem, accountId: ID) => mapVariant(item, accountId, (v) => ({ ...v, captionMode: "inherit", caption: "" }));

/** True when resetting would throw away text that differs from the master. */
export const captionResetLosesEdits = (item: ContentItem, accountId: ID) => {
  const v = variantFor(item, accountId);
  return !!v && v.captionMode === "custom" && v.caption.trim() !== item.caption.trim() && v.caption.trim().length > 0;
};

export const customizeMedia = (item: ContentItem, accountId: ID) =>
  mapVariant(item, accountId, (v) => (v.mediaMode === "custom" ? v : { ...v, mediaMode: "custom", media: item.media.map((m) => ({ ...m })) }));

export const setVariantMedia = (item: ContentItem, accountId: ID, media: MediaRef[]) => mapVariant(item, accountId, (v) => ({ ...v, mediaMode: "custom", media }));

export const resetMedia = (item: ContentItem, accountId: ID) => mapVariant(item, accountId, (v) => ({ ...v, mediaMode: "inherit", media: [] }));

export const setVariantFormat = (item: ContentItem, accountId: ID, format: ContentFormat | undefined) =>
  mapVariant(item, accountId, (v) => ({ ...v, format: format === item.format ? undefined : format }));

export const setVariantLink = (item: ContentItem, accountId: ID, link: LinkInfo | undefined) => mapVariant(item, accountId, (v) => ({ ...v, link }));

/** True when a variant holds anything that would be lost if the account were deselected. */
export const variantHasCustomizations = (v: ContentVariant) =>
  (v.captionMode === "custom" && v.caption.trim().length > 0) || v.mediaMode === "custom" || !!v.format || !!v.link;

/**
 * Select exactly these accounts. Keeps existing variants (and their customizations) for accounts
 * that stay selected, creates inheriting variants for new ones and drops the rest.
 * Accounts are tracked by unique ID, so two accounts on the same platform are independent.
 */
export function setAccounts(item: ContentItem, accountIds: ID[], accounts: Pick<SocialAccount, "id" | "channel">[]): ContentItem {
  const unique = [...new Set(accountIds)];
  const byId = new Map(accounts.map((a) => [a.id, a]));
  const variants = unique.map((id) => variantFor(item, id) ?? newVariant(item.id, id, byId.get(id)?.channel ?? "facebook"));
  return touch(item, { accountIds: unique, variants });
}

export const toggleAccount = (item: ContentItem, account: Pick<SocialAccount, "id" | "channel">, on: boolean, accounts: Pick<SocialAccount, "id" | "channel">[]) =>
  setAccounts(item, on ? [...item.accountIds, account.id] : item.accountIds.filter((id) => id !== account.id), [...accounts, account]);

export interface BrandChangeImpact {
  accounts: number;
  customizedVariants: number;
  campaignCleared: boolean;
  pillarCleared: boolean;
  mediaRemoved: MediaRef[];
}

/** What changing the brand would discard. Caption, title, notes and tags are always kept. */
export function brandChangeImpact(item: ContentItem, ctx: { campaignIds: ID[]; pillars: string[]; availableAssetIds: ID[] }): BrandChangeImpact {
  return {
    accounts: item.accountIds.length,
    customizedVariants: item.variants.filter(variantHasCustomizations).length,
    campaignCleared: !!item.campaignId && !ctx.campaignIds.includes(item.campaignId),
    pillarCleared: !!item.pillar && !ctx.pillars.includes(item.pillar),
    mediaRemoved: item.media.filter((m) => !ctx.availableAssetIds.includes(m.assetId)),
  };
}

export const impactIsEmpty = (i: BrandChangeImpact) => !i.accounts && !i.customizedVariants && !i.campaignCleared && !i.pillarCleared && !i.mediaRemoved.length;

export function changeBrand(item: ContentItem, brandId: BrandId, impact: BrandChangeImpact): ContentItem {
  const removed = new Set(impact.mediaRemoved.map((m) => m.assetId));
  return touch(item, {
    brandId,
    accountIds: [],
    variants: [],
    campaignId: impact.campaignCleared ? undefined : item.campaignId,
    pillar: impact.pillarCleared ? undefined : item.pillar,
    media: item.media.filter((m) => !removed.has(m.assetId)),
    // Planned times and review prep belong to the old brand's settings.
    planned: undefined,
    review: undefined,
  });
}

export function duplicateContent(item: ContentItem, opts: { userId: ID; now: string }): ContentItem {
  const id = newId("c");
  return {
    ...structuredClone(item),
    id,
    title: item.title ? `${item.title} (copy)` : "Untitled draft (copy)",
    status: "draft",
    creatorId: opts.userId,
    createdAt: opts.now,
    updatedAt: opts.now,
    planned: undefined,
    review: undefined,
    variants: item.variants.map((v) => ({ ...structuredClone(v), id: newId("v"), contentId: id, publishing: { state: "not_planned" } })),
  };
}

/** A draft worth saving: anything the user typed or picked beyond the defaults. */
export const isMeaningful = (item: ContentItem) =>
  item.caption.trim().length > 0 || item.title.trim().length > 0 || item.media.length > 0 || item.accountIds.length > 0 || item.notes.trim().length > 0 || item.tags.length > 0 || !!item.link?.url;

export const displayTitle = (item: Pick<ContentItem, "title" | "caption">) =>
  item.title.trim() || item.caption.trim().split("\n")[0].slice(0, 60) || "Untitled draft";

export function inferFormat(media: MediaRef[], isVideo: (id: ID) => boolean, current: ContentFormat): ContentFormat {
  if (current === "link" && media.length <= 1) return "link";
  if (media.some((m) => isVideo(m.assetId))) return "video";
  if (media.length > 1) return "multi_image";
  if (media.length === 1) return "image";
  return current === "link" ? "link" : "text";
}

/* ---------------- Migration ---------------- */

/** Stored shape (v2). Version 1 was a bare Post[] written by the Prompt 01/02 composer. */
export interface ContentStoreState {
  version: typeof CONTENT_SCHEMA_VERSION;
  items: ContentItem[];
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;

/** Convert a v1 composer draft (Post with one caption copied to every channel). Nothing is dropped. */
export function migratePost(p: Post): ContentItem {
  const caption = p.variants?.[0]?.caption ?? "";
  const media = (p.mediaIds ?? []).map((assetId) => ({ assetId }));
  const item: ContentItem = {
    schemaVersion: CONTENT_SCHEMA_VERSION,
    id: p.id,
    brandId: p.brandId,
    title: p.title ?? "",
    caption,
    media,
    format: media.length > 1 ? "multi_image" : media.length === 1 ? "image" : "text",
    campaignId: p.campaignId,
    tags: p.tags ?? [],
    notes: "",
    creatorId: p.authorId,
    ownerId: p.authorId,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    status: "draft",
    accountIds: [],
    variants: [],
  };
  const accountIds = (p.variants ?? []).map((v) => v.accountId).filter(Boolean);
  item.accountIds = [...new Set(accountIds)];
  item.variants = (p.variants ?? [])
    .filter((v) => v.accountId)
    .map((v) => {
      const nv = newVariant(p.id, v.accountId, v.channel);
      // Older drafts always copied the caption; keep any that genuinely differ as customizations.
      return v.caption !== caption ? { ...nv, captionMode: "custom" as const, caption: v.caption } : nv;
    });
  return item;
}

/** Fill in fields a partially-written or older v2 record may lack. */
function normalize(x: Record<string, unknown>): ContentItem | null {
  if (typeof x.id !== "string" || typeof x.brandId !== "string") return null;
  const now = typeof x.updatedAt === "string" ? x.updatedAt : new Date(0).toISOString();
  const item = x as unknown as ContentItem;
  return {
    ...item,
    schemaVersion: CONTENT_SCHEMA_VERSION,
    title: item.title ?? "",
    caption: item.caption ?? "",
    media: Array.isArray(item.media) ? item.media : [],
    format: item.format ?? "text",
    tags: Array.isArray(item.tags) ? item.tags : [],
    notes: item.notes ?? "",
    creatorId: item.creatorId ?? "u-remi",
    ownerId: item.ownerId ?? item.creatorId ?? "u-remi",
    createdAt: item.createdAt ?? now,
    updatedAt: now,
    status: item.status ?? "draft",
    accountIds: Array.isArray(item.accountIds) ? item.accountIds : [],
    variants: Array.isArray(item.variants) ? item.variants : [],
  };
}

/** Accepts anything previously stored under the drafts key and returns valid v2 items. */
export function migrateContentStore(raw: unknown): ContentStoreState {
  let items: ContentItem[] = [];
  if (Array.isArray(raw)) {
    items = raw.filter(isObj).map((p) => ("schemaVersion" in p ? normalize(p) : typeof p.id === "string" && typeof p.brandId === "string" ? migratePost(p as unknown as Post) : null)).filter((x): x is ContentItem => !!x);
  } else if (isObj(raw) && Array.isArray(raw.items)) {
    items = raw.items.filter(isObj).map((p) => ("schemaVersion" in p ? normalize(p) : migratePost(p as unknown as Post))).filter((x): x is ContentItem => !!x);
  }
  // De-duplicate by ID (keep the most recently updated).
  const byId = new Map<string, ContentItem>();
  for (const it of items) {
    const prev = byId.get(it.id);
    if (!prev || prev.updatedAt < it.updatedAt) byId.set(it.id, it);
  }
  return { version: CONTENT_SCHEMA_VERSION, items: [...byId.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) };
}

/** Insert or replace by ID. Autosave always goes through this, so a draft is never duplicated. */
export function upsertContent(state: ContentStoreState, item: ContentItem): ContentStoreState {
  return { ...state, items: [item, ...state.items.filter((i) => i.id !== item.id)] };
}

export const removeContent = (state: ContentStoreState, id: ID): ContentStoreState => ({ ...state, items: state.items.filter((i) => i.id !== id) });
