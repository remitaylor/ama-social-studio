import { describe, expect, it } from "vitest";
import type { ContentItem, Post, SocialAccount } from "@/types";
import {
  brandChangeImpact, captionResetLosesEdits, changeBrand, createContent, customizeCaption, customizeMedia, duplicateContent, effectiveFor,
  migrateContentStore, resetCaption, resetMedia, setAccounts, setMasterCaption, setVariantCaption, setVariantMedia, upsertContent,
} from "../model";
import { readiness } from "../validation";
import { zonedToUtc, utcToZoned } from "../time";
import { assetById } from "@/data/assets";

const acc = (id: string, channel: SocialAccount["channel"], brandId = "ama-corporate", status: SocialAccount["status"] = "connected"): SocialAccount =>
  ({ id, channel, brandId, status, handle: id, displayName: id, followers: 0, accountType: "page", isDemo: true });

const li1 = acc("li-main", "linkedin");
const li2 = acc("li-careers", "linkedin");
const fb = acc("fb", "facebook");
const ig = acc("ig", "instagram");
const ALL = [li1, li2, fb, ig];
const base = () => setAccounts(createContent({ brandId: "ama-corporate", userId: "u-remi", now: "2026-12-15T15:00:00.000Z", id: "c1" }), ["fb", "li-main", "li-careers"], ALL);

describe("account selection", () => {
  it("tracks accounts by ID, so two accounts on one platform are independent", () => {
    const item = base();
    expect(item.accountIds).toEqual(["fb", "li-main", "li-careers"]);
    expect(item.variants.map((v) => v.accountId)).toEqual(["fb", "li-main", "li-careers"]);
    const custom = setVariantCaption(item, "li-careers", "We're hiring");
    expect(effectiveFor(custom, "li-careers").caption).toBe("We're hiring");
    expect(effectiveFor(custom, "li-main").captionInherited).toBe(true);
  });

  it("keeps customizations for accounts that stay selected and drops deselected ones", () => {
    let item = setVariantCaption(base(), "fb", "Facebook only");
    item = setAccounts(item, ["fb", "ig"], ALL);
    expect(item.accountIds).toEqual(["fb", "ig"]);
    expect(effectiveFor(item, "fb").caption).toBe("Facebook only");
    expect(item.variants.find((v) => v.accountId === "li-main")).toBeUndefined();
  });

  it("ignores duplicate IDs", () => {
    expect(setAccounts(base(), ["fb", "fb"], ALL).variants).toHaveLength(1);
  });
});

describe("caption inheritance", () => {
  it("propagates master edits to inherited variants without overwriting customized ones", () => {
    let item = setMasterCaption(base(), "Master v1");
    item = setVariantCaption(item, "li-main", "LinkedIn version");
    item = setMasterCaption(item, "Master v2");
    expect(effectiveFor(item, "fb").caption).toBe("Master v2");
    expect(effectiveFor(item, "li-careers").caption).toBe("Master v2");
    expect(effectiveFor(item, "li-main").caption).toBe("LinkedIn version");
    expect(effectiveFor(item, "li-main").captionInherited).toBe(false);
  });

  it("customizing starts from the master text, and reset returns to inheriting", () => {
    let item = setMasterCaption(base(), "Hello");
    item = customizeCaption(item, "fb");
    expect(effectiveFor(item, "fb")).toMatchObject({ caption: "Hello", captionInherited: false });
    expect(captionResetLosesEdits(item, "fb")).toBe(false);
    item = setVariantCaption(item, "fb", "Hello Facebook");
    expect(captionResetLosesEdits(item, "fb")).toBe(true);
    item = resetCaption(item, "fb");
    item = setMasterCaption(item, "Updated");
    expect(effectiveFor(item, "fb")).toMatchObject({ caption: "Updated", captionInherited: true });
  });
});

describe("media overrides", () => {
  it("lets one account use its own media without changing the master", () => {
    let item = { ...base(), media: [{ assetId: "as-care-team" }] };
    item = customizeMedia(item, "fb");
    item = setVariantMedia(item, "fb", [{ assetId: "as-lab" }, { assetId: "as-care-team" }]);
    expect(item.media).toEqual([{ assetId: "as-care-team" }]);
    expect(effectiveFor(item, "fb").media.map((m) => m.assetId)).toEqual(["as-lab", "as-care-team"]);
    expect(effectiveFor(item, "li-main").media.map((m) => m.assetId)).toEqual(["as-care-team"]);
    item = resetMedia(item, "fb");
    expect(effectiveFor(item, "fb").mediaInherited).toBe(true);
  });
});

describe("brand change", () => {
  it("reports and clears brand-specific selections but keeps the caption", () => {
    let item: ContentItem = { ...setMasterCaption(base(), "Keep me"), campaignId: "cmp-careers", media: [{ assetId: "as-care-team" }, { assetId: "as-hospital" }] };
    item = setVariantCaption(item, "fb", "custom");
    const impact = brandChangeImpact(item, { campaignIds: [], pillars: [], availableAssetIds: ["as-care-team"] });
    expect(impact).toMatchObject({ accounts: 3, customizedVariants: 1, campaignCleared: true });
    expect(impact.mediaRemoved.map((m) => m.assetId)).toEqual(["as-hospital"]);
    const next = changeBrand(item, "southern-primary-care", impact);
    expect(next).toMatchObject({ brandId: "southern-primary-care", caption: "Keep me", accountIds: [], variants: [], campaignId: undefined });
    expect(next.media.map((m) => m.assetId)).toEqual(["as-care-team"]);
  });
});

describe("drafts and persistence", () => {
  it("autosave upserts the same record instead of duplicating it", () => {
    let state = migrateContentStore(null);
    const item = base();
    state = upsertContent(state, item);
    state = upsertContent(state, setMasterCaption(item, "edited"));
    state = upsertContent(state, setMasterCaption(item, "edited again"));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].caption).toBe("edited again");
  });

  it("round-trips through JSON (browser storage) unchanged", () => {
    const state = upsertContent(migrateContentStore(null), setVariantCaption(setMasterCaption(base(), "x"), "fb", "y"));
    expect(migrateContentStore(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });

  it("duplicates with new IDs, no planned time and no review prep", () => {
    const item = { ...base(), title: "Post", planned: { date: "2026-12-20", time: "09:00", timeZone: "America/Chicago", at: "x", savedAt: "x" } };
    const copy = duplicateContent(item, { userId: "u-jordan", now: "2026-12-16T00:00:00.000Z" });
    expect(copy.id).not.toBe(item.id);
    expect(copy.title).toBe("Post (copy)");
    expect(copy.planned).toBeUndefined();
    expect(copy.variants.every((v) => v.contentId === copy.id)).toBe(true);
    expect(new Set([...copy.variants, ...item.variants].map((v) => v.id)).size).toBe(6);
  });
});

describe("migration from Prompt 01/02 drafts", () => {
  const v1: Post = {
    id: "local-abc", brandId: "southern-primary-care", title: "Flu clinic", status: "draft", authorId: "u-remi", createdAt: "2026-12-10T00:00:00.000Z", updatedAt: "2026-12-11T00:00:00.000Z",
    mediaIds: ["as-clinic-visit"], tags: [], isLocal: true,
    variants: [
      { channel: "facebook", accountId: "acc-spc-fb", caption: "Get your flu shot", mediaIds: ["as-clinic-visit"] },
      { channel: "instagram", accountId: "acc-spc-ig", caption: "Get your flu shot", mediaIds: ["as-clinic-visit"] },
    ],
  };

  it("converts a bare Post[] into master content with inheriting variants", () => {
    const { version, items } = migrateContentStore([v1]);
    expect(version).toBe(2);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ id: "local-abc", brandId: "southern-primary-care", title: "Flu clinic", caption: "Get your flu shot", format: "image", accountIds: ["acc-spc-fb", "acc-spc-ig"] });
    expect(items[0].variants.every((v) => v.captionMode === "inherit")).toBe(true);
  });

  it("keeps per-channel captions that differed as customizations", () => {
    const odd = { ...v1, variants: [v1.variants[0], { ...v1.variants[1], caption: "IG text" }] };
    const [item] = migrateContentStore([odd]).items;
    expect(effectiveFor(item, "acc-spc-ig")).toMatchObject({ caption: "IG text", captionInherited: false });
  });

  it("drops unreadable records but never throws", () => {
    expect(migrateContentStore([null, 3, { nope: true }, v1]).items).toHaveLength(1);
    expect(migrateContentStore("garbage").items).toEqual([]);
  });
});

describe("readiness", () => {
  const ctx = (purpose: "draft" | "review" | "schedule") => ({
    brand: { id: "ama-corporate", name: "AMA Corporate", status: "active" } as never,
    accounts: [...ALL, acc("gone-archived", "facebook")].map((a) => (a.id === "gone-archived" ? { ...a, archived: true } : a)),
    assets: assetById, now: new Date("2026-12-15T15:00:00Z"), purpose,
  });

  it("never blocks saving a draft, but blocks review when nothing is selected", () => {
    const item = createContent({ brandId: "ama-corporate", userId: "u-remi", now: "x" });
    expect(readiness(item, ctx("draft")).some((c) => c.level === "blocking")).toBe(false);
    expect(readiness(item, ctx("review")).some((c) => c.level === "blocking")).toBe(true);
  });

  it("flags Instagram text posts and over-long captions per account", () => {
    let item = setAccounts(createContent({ brandId: "ama-corporate", userId: "u", now: "x" }), ["ig", "fb"], ALL);
    item = setMasterCaption(item, "a".repeat(2300));
    const checks = readiness(item, ctx("review"));
    expect(checks.find((c) => c.id === "fmt-ig")?.level).toBe("blocking");
    expect(checks.find((c) => c.id === "len-ig")?.level).toBe("blocking");
    expect(checks.find((c) => c.id === "len-fb")).toBeUndefined();
  });

  it("flags missing and archived accounts instead of crashing", () => {
    const item = { ...setMasterCaption(createContent({ brandId: "ama-corporate", userId: "u", now: "x" }), "Hi"), accountIds: ["deleted-acc", "gone-archived"] };
    const checks = readiness(item, ctx("review"));
    expect(checks.find((c) => c.id === "acc-missing-deleted-acc")?.level).toBe("blocking");
    expect(checks.find((c) => c.id === "acc-archived-gone-archived")?.level).toBe("blocking");
  });
});

describe("planned time zones", () => {
  it("converts brand-local wall time to UTC and back", () => {
    expect(zonedToUtc("2026-12-18", "09:00", "America/Chicago")).toBe("2026-12-18T15:00:00.000Z");
    expect(zonedToUtc("2026-07-01", "09:00", "America/New_York")).toBe("2026-07-01T13:00:00.000Z");
    expect(utcToZoned("2026-12-18T15:00:00.000Z", "America/Los_Angeles")).toEqual({ date: "2026-12-18", time: "07:00" });
  });
});
