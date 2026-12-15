import type { ApprovalPreferences, Asset, Brand, BrandTeamMember, ContentGuidelines, ContentItem, ID, ReviewerCategory, SocialAccount } from "@/types";
import { effectiveFor } from "./model";
import { charCount, countHashtags, formatMeta, isValidUrl, rulesFor, supportsFormat } from "./platform-rules";

/**
 * Content readiness. Transparent, rule-based checks: no AI, and nothing here certifies content
 * as compliant. Levels:
 *  - done: requirement met
 *  - info: recommendation, never blocks
 *  - warning: should be fixed, blocks nothing yet
 *  - blocking: prevents the given action (review submission or planning a publish time)
 * Drafts can always be saved, whatever the checks say.
 */
export type CheckLevel = "done" | "info" | "warning" | "blocking";
export type CheckGroup = "setup" | "content" | "media" | "accounts" | "guidelines" | "approval" | "schedule";

export interface ReadinessCheck {
  id: string;
  level: CheckLevel;
  group: CheckGroup;
  title: string;
  detail?: string;
  accountId?: ID;
}

export interface ReadinessContext {
  brand?: Brand;
  /** Every account record, archived included, so missing ones can be told apart from archived ones. */
  accounts: SocialAccount[];
  assets: Record<ID, Asset>;
  guidelines?: ContentGuidelines;
  approvalPrefs?: ApprovalPreferences;
  team?: BrandTeamMember[];
  now: Date;
  /** Which action the checks are for. "schedule" also requires a planned time. */
  purpose: "draft" | "review" | "schedule";
}

const HEALTH_TOPICS = /\b(flu|vaccin\w*|shot|screening|symptom\w*|diagnos\w*|treatment|medication|blood pressure|diabetes|cancer|heart|wellness|therapy|wound)\b/i;
const TESTIMONIAL = /\b(testimonial|patient story|resident story|our patient|in (his|her|their) own words)\b/i;

/** Reviewer categories the brand's approval preferences call for. */
export function reviewersFor(prefs?: ApprovalPreferences): ReviewerCategory[] {
  if (!prefs) return ["marketing"];
  const out: ReviewerCategory[] = [];
  if (prefs.requireMarketing) out.push("marketing");
  if (prefs.requireBrandRep) out.push("brand_rep");
  if (prefs.requireCompliance) out.push("compliance");
  return out;
}

export const reviewerLabel: Record<ReviewerCategory, string> = { marketing: "Marketing approval", brand_rep: "Brand representative", compliance: "Compliance review" };

export function readiness(item: ContentItem, ctx: ReadinessContext): ReadinessCheck[] {
  const out: ReadinessCheck[] = [];
  const strict = ctx.purpose !== "draft";
  const gate = (level: "warning" | "blocking"): CheckLevel => (strict ? "blocking" : level === "blocking" ? "warning" : level);
  const push = (c: ReadinessCheck) => out.push(c);
  const accountById = new Map(ctx.accounts.map((a) => [a.id, a]));

  /* Brand */
  if (!ctx.brand || ctx.brand.name === "Unknown brand") {
    push({ id: "brand", level: gate("blocking"), group: "setup", title: "Brand unavailable", detail: "This draft's brand no longer exists here. Choose a brand to continue; the content is kept." });
  } else if (ctx.brand.status === "archived") {
    push({ id: "brand", level: gate("blocking"), group: "setup", title: `${ctx.brand.name} is archived`, detail: "Archived brands can't receive new posts. Choose an active brand." });
  } else {
    push({ id: "brand", level: "done", group: "setup", title: "Brand selected", detail: ctx.brand.name });
  }

  /* Accounts */
  if (item.accountIds.length === 0) {
    push({ id: "accounts", level: strict ? "blocking" : "info", group: "accounts", title: "Choose at least one social account", detail: "Drafts can be saved without accounts." });
  } else {
    push({ id: "accounts", level: "done", group: "accounts", title: `${item.accountIds.length} account${item.accountIds.length === 1 ? "" : "s"} selected` });
  }

  for (const id of item.accountIds) {
    const a = accountById.get(id);
    if (!a) {
      push({ id: `acc-missing-${id}`, level: gate("blocking"), group: "accounts", accountId: id, title: "An account is no longer available", detail: "It was removed (for example by resetting demo data). Its content is kept; remove it from this post or pick another account." });
      continue;
    }
    if (a.archived) push({ id: `acc-archived-${id}`, level: gate("blocking"), group: "accounts", accountId: id, title: `${a.displayName} is archived`, detail: "Archived accounts can't be used for new content." });
    else if (a.brandId !== item.brandId) push({ id: `acc-brand-${id}`, level: gate("blocking"), group: "accounts", accountId: id, title: `${a.displayName} belongs to another brand`, detail: "Each post is published by one brand's own accounts." });
    else if (!rulesFor(a.channel)) push({ id: `acc-platform-${id}`, level: gate("blocking"), group: "accounts", accountId: id, title: `Publishing to ${a.channel} isn't supported yet` });
    else if (a.status !== "connected") {
      const label = a.status === "not_connected" ? "isn't connected" : a.status === "disconnected" ? "is disconnected" : a.status === "error" ? "has a connection error" : "needs reconnection";
      // Planning a publish time needs a working connection; review can still happen.
      push({ id: `acc-status-${id}`, level: ctx.purpose === "schedule" ? "blocking" : "warning", group: "accounts", accountId: id, title: `${a.displayName} ${label}`, detail: "Drafting is fine. Scheduling or publishing to this account won't be possible until it's connected." });
    }
  }

  /* Per-account content */
  let anyCaption = false;
  for (const id of item.accountIds) {
    const a = accountById.get(id);
    if (!a || !rulesFor(a.channel)) continue;
    const rules = rulesFor(a.channel)!;
    const eff = effectiveFor(item, id);
    const name = `${a.displayName} (${a.channel === "linkedin" ? "LinkedIn" : a.channel === "instagram" ? "Instagram" : "Facebook"})`;
    const caption = eff.caption.trim();
    if (caption) anyCaption = true;

    if (!supportsFormat(a.channel, eff.format)) {
      push({ id: `fmt-${id}`, level: gate("blocking"), group: "content", accountId: id, title: `${formatMeta[eff.format].label} isn't supported on ${name}`, detail: `Choose a different format for this account: ${rules.formats.map((f) => formatMeta[f].short).join(", ")}.` });
    }
    const needsCaption = eff.format === "text" || eff.format === "link";
    if (!caption && needsCaption) push({ id: `cap-${id}`, level: gate("blocking"), group: "content", accountId: id, title: `Caption needed for ${name}` });
    const len = charCount(eff.caption);
    if (len > rules.captionLimit) push({ id: `len-${id}`, level: gate("blocking"), group: "content", accountId: id, title: `Caption too long for ${name}`, detail: `${len.toLocaleString()} of ${rules.captionLimit.toLocaleString()} characters.` });
    const tags = countHashtags(eff.caption);
    if (rules.maxHashtags && tags > rules.maxHashtags) push({ id: `tags-${id}`, level: gate("blocking"), group: "content", accountId: id, title: `Too many hashtags for ${name}`, detail: `${tags} of ${rules.maxHashtags} allowed.` });
    if (len > rules.foldAt && len <= rules.captionLimit) push({ id: `fold-${id}`, level: "info", group: "content", accountId: id, title: `${name} shows the first ~${rules.foldAt} characters`, detail: "Put the key message before the \"See more\" fold." });

    /* Media for this account */
    const media = eff.media.map((m) => ({ ref: m, asset: ctx.assets[m.assetId] }));
    const missing = media.filter((m) => !m.asset);
    if (missing.length) push({ id: `media-missing-${id}`, level: gate("blocking"), group: "media", accountId: id, title: `${missing.length} media item${missing.length === 1 ? " is" : "s are"} unavailable`, detail: "Remove them or choose replacements." });
    const images = media.filter((m) => m.asset?.type === "image").length;
    const videos = media.filter((m) => m.asset?.type === "video");
    const fm = formatMeta[eff.format].media;
    if (fm === "none" && media.length) push({ id: `media-text-${id}`, level: "warning", group: "media", accountId: id, title: `Text posts don't include media (${name})`, detail: "Switch to an image or video format, or remove the media." });
    if (fm === "image" && images !== 1) push({ id: `media-img-${id}`, level: gate("blocking"), group: "media", accountId: id, title: images === 0 ? `Add an image for ${name}` : `Single-image posts take one image (${name})`, detail: images > 1 ? "Switch to Multiple images or remove extras." : undefined });
    if (fm === "images" && images < 2) push({ id: `media-multi-${id}`, level: gate("blocking"), group: "media", accountId: id, title: `Add at least two images for ${name}` });
    if ((fm === "image" || fm === "images") && videos.length) push({ id: `media-mix-${id}`, level: gate("blocking"), group: "media", accountId: id, title: `Image posts can't include video (${name})` });
    if (images > rules.maxImages) push({ id: `media-max-${id}`, level: gate("blocking"), group: "media", accountId: id, title: `${name} allows up to ${rules.maxImages} images`, detail: `${images} selected.` });
    if (fm === "video") {
      if (videos.length !== 1) push({ id: `media-video-${id}`, level: gate("blocking"), group: "media", accountId: id, title: `Video posts need exactly one video (${name})` });
      else if ((videos[0].asset?.durationSec ?? 0) > rules.maxVideoSec) push({ id: `media-vlen-${id}`, level: gate("blocking"), group: "media", accountId: id, title: `Video is too long for ${name}` });
      if (images) push({ id: `media-vimg-${id}`, level: "warning", group: "media", accountId: id, title: `Images are ignored in a video post (${name})` });
    }
    if (rules.requiresMedia && media.length === 0) push({ id: `media-req-${id}`, level: gate("blocking"), group: "media", accountId: id, title: `${name} needs an image or video` });

    /* Link */
    if (eff.format === "link") {
      if (!eff.link?.url) push({ id: `link-${id}`, level: gate("blocking"), group: "content", accountId: id, title: `Add a link for ${name}` });
      else if (!isValidUrl(eff.link.url)) push({ id: `link-${id}`, level: gate("blocking"), group: "content", accountId: id, title: `Link isn't a valid web address (${name})`, detail: "Use a full address starting with https://" });
    }
    if (!rules.clickableLinks && /https?:\/\/\S+/.test(eff.caption)) push({ id: `link-ig-${id}`, level: "warning", group: "content", accountId: id, title: `Links aren't clickable in ${name} captions`, detail: "Point people to the link in the profile instead." });
  }

  /* Master-level content checks */
  if (item.accountIds.length === 0) {
    if (item.caption.trim()) push({ id: "caption", level: "done", group: "content", title: "Master caption written" });
    else push({ id: "caption", level: "info", group: "content", title: "Write the master caption", detail: "It becomes the default for every selected account." });
  } else if (anyCaption) {
    push({ id: "caption", level: "done", group: "content", title: "Caption written" });
  }
  if (!out.some((c) => c.group === "content" && c.level !== "done" && c.level !== "info") && item.accountIds.length) {
    push({ id: "limits", level: "done", group: "content", title: "Formats and character limits OK for every account" });
  }

  /* Accessibility and media review (all media used anywhere in the post) */
  const allRefs = [...item.media, ...item.variants.filter((v) => v.mediaMode === "custom").flatMap((v) => v.media)];
  const used = [...new Map(allRefs.map((r) => [r.assetId, r])).values()];
  const usedAssets = used.map((r) => ({ ref: r, asset: ctx.assets[r.assetId] })).filter((x) => x.asset);
  if (usedAssets.length) {
    const noAlt = usedAssets.filter((x) => x.asset!.type === "image" && !(x.ref.alt ?? x.asset!.alt).trim());
    if (noAlt.length) push({ id: "alt", level: "warning", group: "media", title: `${noAlt.length} image${noAlt.length === 1 ? " needs" : "s need"} alt text` });
    else push({ id: "alt", level: "done", group: "media", title: "Alt text present for every image", detail: usedAssets.some((x) => !x.ref.alt) ? "Some use the Asset Library description. Check it fits this post." : undefined });
    const review = usedAssets.filter((x) => x.asset!.review === "needs_review");
    if (review.length) push({ id: "media-review", level: "warning", group: "media", title: `${review.length} media item${review.length === 1 ? " needs" : "s need"} consent and marketing review`, detail: review.map((x) => x.asset!.name).join(", ") });
    const demo = usedAssets.filter((x) => x.asset!.review === "illustrative" || x.asset!.placeholder);
    if (demo.length) push({ id: "media-demo", level: "info", group: "media", title: `${demo.length} illustrative demo asset${demo.length === 1 ? "" : "s"}`, detail: "Replace with approved media before anything is published." });
  }

  /* Brand guidelines (simple text matching against configured terms) */
  const texts = [item.caption, ...item.variants.filter((v) => v.captionMode === "custom").map((v) => v.caption)].join("\n");
  const g = ctx.guidelines;
  if (g) {
    const hits = g.avoidTerms.filter((t) => {
      const term = t.replace(/\s*\(.*\)\s*$/, "").trim();
      return term && new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(texts);
    });
    if (hits.length) push({ id: "avoid", level: "warning", group: "guidelines", title: `Uses ${hits.length === 1 ? "a term" : "terms"} the brand avoids`, detail: hits.map((h) => `“${h}”`).join(", ") });
    else if (texts.trim()) push({ id: "avoid", level: "done", group: "guidelines", title: "No terms from the brand's avoid list" });
    if (g.disclaimers.length && HEALTH_TOPICS.test(texts) && !g.disclaimers.some((d) => texts.includes(d.slice(0, 30)))) {
      push({ id: "disclaimer", level: "info", group: "guidelines", title: "Consider the brand's health disclaimer", detail: "This post mentions a health topic. Insert the disclaimer from the Brand Guide if it applies." });
    }
  }
  if (TESTIMONIAL.test(texts)) push({ id: "testimonial", level: "warning", group: "guidelines", title: "Looks like a patient or resident story", detail: "Testimonials need documented consent and compliance review before publishing." });

  /* Approvals */
  const reviewers = reviewersFor(ctx.approvalPrefs);
  push({ id: "approval", level: "info", group: "approval", title: reviewers.length ? `Needs ${reviewers.map((r) => reviewerLabel[r].toLowerCase()).join(", ")}` : "No review required by this brand's settings", detail: "From the brand's approval preferences. Reviews run in Approvals (Prompt 06)." });
  if (ctx.approvalPrefs?.requireCompliance && ctx.team && !ctx.team.some((m) => m.role === "compliance_reviewer" && m.status === "active")) {
    push({ id: "approval-compliance", level: "warning", group: "approval", title: "No compliance reviewer assigned to this brand", detail: "Assign one under Team & approvals." });
  }
  if (item.review) push({ id: "review-prep", level: "done", group: "approval", title: "Review preparation saved", detail: "No reviewer has been notified yet." });

  /* Scheduling */
  if (item.planned) {
    const past = new Date(item.planned.at).getTime() <= ctx.now.getTime();
    push({ id: "planned", level: past ? gate("blocking") : "done", group: "schedule", title: past ? "Planned time is in the past" : "Planned publishing time set", detail: past ? "Pick a future time." : "Planned only. Nothing is queued." });
  } else if (ctx.purpose === "schedule") {
    push({ id: "planned", level: "blocking", group: "schedule", title: "Choose a date and time" });
  }

  return out;
}

export const levelOrder: Record<CheckLevel, number> = { blocking: 0, warning: 1, info: 2, done: 3 };

export function summarize(checks: ReadinessCheck[]) {
  const count = (l: CheckLevel) => checks.filter((c) => c.level === l).length;
  return { blocking: count("blocking"), warning: count("warning"), info: count("info"), done: count("done") };
}

/** The fixed healthcare reminder shown with every readiness panel. Not a compliance certification. */
export const HEALTHCARE_REMINDER = "Before anything is published: no patient information, documented consent for any patient or resident imagery or testimonial, and compliance review for medical claims. These checks don't certify content as HIPAA-compliant or legally approved.";
