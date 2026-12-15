import type {
  AccountStatus, AccountType, ApprovalPreferences, Brand, BrandId, BrandKind, BrandKit, BrandTeamMember,
  Campaign, ContentGuidelines, Platform, Post, SocialAccount,
} from "@/types";
import { ROOT_BRAND_ID, seedBrands } from "@/data/brands";
import { seedAccounts } from "@/data/accounts";
import { defaultApprovalPrefs, defaultGuidelines, defaultKit, defaultTeam } from "./defaults";
import { childrenOf, indexBrands, initialsFor, scopeOf, slugify, wouldCreateCycle } from "./hierarchy";

/**
 * The org repository: pure, validated operations on brand and account data.
 * UI code calls these through src/lib/org/store.ts; a real backend would implement the same operations as API endpoints.
 */

export const ORG_SCHEMA_VERSION = 1;

export interface OrgState {
  version: number;
  brands: Brand[];
  accounts: SocialAccount[];
  /** Only brands whose kit/guidelines/team/prefs were edited are stored; others use defaults. */
  kits: Record<BrandId, BrandKit>;
  guidelines: Record<BrandId, ContentGuidelines>;
  teams: Record<BrandId, BrandTeamMember[]>;
  approvalPrefs: Record<BrandId, ApprovalPreferences>;
}

export type Result<T = undefined> = { ok: true; state: OrgState; value: T } | { ok: false; error: string };
const ok = <T,>(state: OrgState, value: T): Result<T> => ({ ok: true, state, value });
const fail = (error: string): Result<never> => ({ ok: false, error });

export const seedState = (): OrgState => ({
  version: ORG_SCHEMA_VERSION,
  brands: seedBrands.map((b) => ({ ...b })),
  accounts: seedAccounts.map((a) => ({ ...a })),
  kits: {},
  guidelines: {},
  teams: {},
  approvalPrefs: {},
});

/**
 * Bring stored data up to the current schema without losing user-created records:
 * unknown/missing versions start from seed data; seed records added in later releases are merged in;
 * orphaned or circular parents are re-attached to the enterprise root.
 */
export function migrate(raw: unknown): OrgState {
  const base = seedState();
  if (!raw || typeof raw !== "object") return base;
  const s = raw as Partial<OrgState>;
  if (s.version !== ORG_SCHEMA_VERSION || !Array.isArray(s.brands) || !Array.isArray(s.accounts)) return base;

  const brands = [...s.brands];
  for (const seed of base.brands) if (!brands.some((b) => b.id === seed.id)) brands.push(seed);
  const accounts = [...s.accounts];
  for (const seed of base.accounts) if (!accounts.some((a) => a.id === seed.id)) accounts.push(seed);

  // Repair: every non-root brand needs an existing parent and no cycles.
  const ids = new Set(brands.map((b) => b.id));
  const repaired = brands.map((b) => {
    if (b.id === ROOT_BRAND_ID) return { ...b, parentId: undefined };
    if (!b.parentId || !ids.has(b.parentId)) return { ...b, parentId: ROOT_BRAND_ID };
    return b;
  });
  for (const b of repaired) {
    const seen = new Set<string>([b.id]);
    let cur = b.parentId;
    while (cur) {
      if (seen.has(cur)) { b.parentId = ROOT_BRAND_ID; break; }
      seen.add(cur);
      cur = repaired.find((x) => x.id === cur)?.parentId;
    }
  }
  return {
    version: ORG_SCHEMA_VERSION,
    brands: repaired,
    accounts: accounts.filter((a) => ids.has(a.brandId)),
    kits: s.kits ?? {},
    guidelines: s.guidelines ?? {},
    teams: s.teams ?? {},
    approvalPrefs: s.approvalPrefs ?? {},
  };
}

/* ---------------- Reads with defaults ---------------- */

export const kitFor = (s: OrgState, b: Brand) => s.kits[b.id] ?? defaultKit(b);
export const guidelinesFor = (s: OrgState, b: Brand) => s.guidelines[b.id] ?? defaultGuidelines(b);
export const teamFor = (s: OrgState, b: Brand) => s.teams[b.id] ?? defaultTeam(b);
export const approvalPrefsFor = (s: OrgState, b: Brand) => s.approvalPrefs[b.id] ?? defaultApprovalPrefs(b);

/* ---------------- Brands ---------------- */

export interface BrandInput {
  name: string;
  shortName?: string;
  kind: BrandKind;
  parentId: BrandId;
  description: string;
  website?: string;
  legalEntity?: string;
  primaryContactId?: string;
  timeZone: string;
  color: string;
  secondaryColor?: string;
  initials?: string;
}

const HEX = /^#[0-9a-f]{6}$/i;

function validateBrand(s: OrgState, input: BrandInput, id?: BrandId): string | null {
  const name = input.name.trim();
  if (!name) return "Brand name is required.";
  if (name.length > 80) return "Brand name must be 80 characters or fewer.";
  if (s.brands.some((b) => b.id !== id && b.name.trim().toLowerCase() === name.toLowerCase())) return `A brand named "${name}" already exists.`;
  if (input.kind === "enterprise") return "Only the AMA Enterprise root can be an enterprise.";
  const parent = s.brands.find((b) => b.id === input.parentId);
  if (!parent) return "Choose a parent organization.";
  if (parent.status === "archived") return "The parent organization is archived. Restore it or choose another parent.";
  if (parent.kind === "location") return "Locations can't have child brands.";
  if (id && wouldCreateCycle(s.brands, id, input.parentId)) return "A brand can't be moved under itself or one of its own child brands.";
  if (!HEX.test(input.color)) return "Primary color must be a 6-digit HEX value, like #7864D8.";
  if (input.secondaryColor && !HEX.test(input.secondaryColor)) return "Secondary color must be a 6-digit HEX value.";
  if (input.website && !/^https?:\/\/\S+\.\S+/.test(input.website.trim())) return "Website must start with http:// or https://.";
  if (!input.timeZone) return "Choose a default time zone.";
  return null;
}

export function createBrand(s: OrgState, input: BrandInput, now: string): Result<Brand> {
  const err = validateBrand(s, input);
  if (err) return fail(err);
  let id = slugify(input.name);
  for (let n = 2; s.brands.some((b) => b.id === id); n++) id = `${slugify(input.name)}-${n}`;
  const name = input.name.trim();
  const brand: Brand = {
    id,
    name,
    shortName: input.shortName?.trim() || name.split(/\s+/).slice(0, 2).join(" "),
    parentId: input.parentId,
    kind: input.kind,
    color: input.color.toUpperCase(),
    secondaryColor: input.secondaryColor?.toUpperCase() || undefined,
    initials: (input.initials?.trim() || initialsFor(name)).slice(0, 3).toUpperCase(),
    description: input.description.trim(),
    website: input.website?.trim() || undefined,
    legalEntity: input.legalEntity?.trim() || undefined,
    primaryContactId: input.primaryContactId || undefined,
    timeZone: input.timeZone,
    status: "active",
    createdAt: now,
    isLocal: true,
  };
  return ok({ ...s, brands: [...s.brands, brand] }, brand);
}

export function updateBrand(s: OrgState, id: BrandId, input: BrandInput): Result<Brand> {
  const cur = s.brands.find((b) => b.id === id);
  if (!cur) return fail("Brand not found.");
  if (id === ROOT_BRAND_ID) {
    // The enterprise root keeps its type and has no parent.
    const name = input.name.trim();
    if (!name) return fail("Brand name is required.");
    const next = { ...cur, name, description: input.description.trim(), website: input.website?.trim() || undefined, legalEntity: input.legalEntity?.trim() || undefined, primaryContactId: input.primaryContactId || undefined, timeZone: input.timeZone, color: input.color.toUpperCase() };
    return ok({ ...s, brands: s.brands.map((b) => (b.id === id ? next : b)) }, next);
  }
  const err = validateBrand(s, input, id);
  if (err) return fail(err);
  const next: Brand = {
    ...cur,
    name: input.name.trim(),
    shortName: input.shortName?.trim() || cur.shortName,
    parentId: input.parentId,
    kind: input.kind,
    color: input.color.toUpperCase(),
    secondaryColor: input.secondaryColor?.toUpperCase() || undefined,
    initials: (input.initials?.trim() || cur.initials).slice(0, 3).toUpperCase(),
    description: input.description.trim(),
    website: input.website?.trim() || undefined,
    legalEntity: input.legalEntity?.trim() || undefined,
    primaryContactId: input.primaryContactId || undefined,
    timeZone: input.timeZone,
  };
  return ok({ ...s, brands: s.brands.map((b) => (b.id === id ? next : b)) }, next);
}

export interface ArchiveImpact {
  childBrands: Brand[];
  accounts: SocialAccount[];
  inFlightPosts: Post[];
  historicalPosts: Post[];
  campaigns: Campaign[];
  /** Reasons archiving is blocked. Empty means it may proceed. */
  blockers: string[];
}

const IN_FLIGHT: Post["status"][] = ["in_review", "changes_requested", "approved", "scheduled", "publishing"];

/** Everything that depends on a brand, and whether archiving it now would leave inconsistent data. */
export function archiveImpact(s: OrgState, id: BrandId, posts: Post[], campaigns: Campaign[]): ArchiveImpact {
  const childBrands = childrenOf(s.brands, id);
  const accounts = s.accounts.filter((a) => a.brandId === id && !a.archived);
  const own = posts.filter((p) => p.brandId === id);
  const inFlightPosts = own.filter((p) => IN_FLIGHT.includes(p.status));
  const historicalPosts = own.filter((p) => !IN_FLIGHT.includes(p.status));
  const linked = campaigns.filter((c) => c.brandIds.includes(id));
  const blockers: string[] = [];
  if (id === ROOT_BRAND_ID) blockers.push("AMA Enterprise is the root of the hierarchy and can't be archived.");
  if (childBrands.length) blockers.push(`${childBrands.length} active child ${childBrands.length === 1 ? "brand needs" : "brands need"} to be moved or archived first.`);
  if (inFlightPosts.length) blockers.push(`${inFlightPosts.length} ${inFlightPosts.length === 1 ? "post is" : "posts are"} in review, approved or scheduled. Publish, reschedule or move ${inFlightPosts.length === 1 ? "it" : "them"} first.`);
  const activeOnlyBrand = linked.filter((c) => (c.status === "active" || c.status === "planning") && c.brandIds.length === 1);
  if (activeOnlyBrand.length) blockers.push(`${activeOnlyBrand.length} active ${activeOnlyBrand.length === 1 ? "campaign belongs" : "campaigns belong"} only to this brand.`);
  return { childBrands, accounts, inFlightPosts, historicalPosts, campaigns: linked, blockers };
}

export function archiveBrand(s: OrgState, id: BrandId, impact: ArchiveImpact, now: string): Result<Brand> {
  if (impact.blockers.length) return fail(impact.blockers[0]);
  const cur = s.brands.find((b) => b.id === id);
  if (!cur) return fail("Brand not found.");
  const next: Brand = { ...cur, status: "archived", archivedAt: now };
  // Accounts stay linked (history is preserved); they just stop being publishing destinations.
  return ok({ ...s, brands: s.brands.map((b) => (b.id === id ? next : b)) }, next);
}

export function restoreBrand(s: OrgState, id: BrandId): Result<Brand> {
  const cur = s.brands.find((b) => b.id === id);
  if (!cur) return fail("Brand not found.");
  const parent = s.brands.find((b) => b.id === cur.parentId);
  if (parent && parent.status === "archived") return fail(`Restore ${parent.name} first. Its child brands can't be active while it's archived.`);
  const next: Brand = { ...cur, status: "active", archivedAt: undefined };
  return ok({ ...s, brands: s.brands.map((b) => (b.id === id ? next : b)) }, next);
}

/* ---------------- Accounts ---------------- */

export interface AccountInput {
  brandId: BrandId;
  channel: Platform;
  accountType: AccountType;
  displayName: string;
  handle: string;
  status: AccountStatus;
  followers?: number;
}

function validateAccount(s: OrgState, input: AccountInput, id?: string): string | null {
  const brand = s.brands.find((b) => b.id === input.brandId);
  if (!brand) return "Choose a brand.";
  if (brand.status === "archived" && !id) return "Accounts can't be added to an archived brand.";
  if (!input.displayName.trim()) return "Account name is required.";
  if (!input.handle.trim()) return "Handle or page URL is required.";
  const dup = s.accounts.find((a) => a.id !== id && !a.archived && a.channel === input.channel && a.handle.trim().toLowerCase() === input.handle.trim().toLowerCase());
  if (dup) return "That account already exists in Social Studio.";
  return null;
}

export function addAccount(s: OrgState, input: AccountInput, now: string): Result<SocialAccount> {
  const err = validateAccount(s, input);
  if (err) return fail(err);
  const account: SocialAccount = {
    id: `acc-local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    brandId: input.brandId,
    channel: input.channel,
    accountType: input.accountType,
    displayName: input.displayName.trim(),
    handle: input.handle.trim(),
    followers: Math.max(0, Math.round(input.followers ?? 0)),
    status: input.status,
    lastSyncAt: input.status === "connected" ? now : undefined,
    isDemo: true,
    isLocal: true,
    createdAt: now,
  };
  return ok({ ...s, accounts: [...s.accounts, account] }, account);
}

export function updateAccount(s: OrgState, id: string, input: AccountInput, now: string): Result<SocialAccount> {
  const cur = s.accounts.find((a) => a.id === id);
  if (!cur) return fail("Account not found.");
  const err = validateAccount(s, input, id);
  if (err) return fail(err);
  const next: SocialAccount = {
    ...cur,
    ...input,
    displayName: input.displayName.trim(),
    handle: input.handle.trim(),
    followers: Math.max(0, Math.round(input.followers ?? cur.followers)),
    lastSyncAt: input.status === "connected" && cur.status !== "connected" ? now : cur.lastSyncAt,
    statusNote: input.status === cur.status ? cur.statusNote : undefined,
  };
  return ok({ ...s, accounts: s.accounts.map((a) => (a.id === id ? next : a)) }, next);
}

export function setAccountArchived(s: OrgState, id: string, archived: boolean): Result<SocialAccount> {
  const cur = s.accounts.find((a) => a.id === id);
  if (!cur) return fail("Account not found.");
  if (!archived) {
    const brand = s.brands.find((b) => b.id === cur.brandId);
    if (brand?.status === "archived") return fail(`Restore ${brand.name} before restoring its accounts.`);
  }
  const next = { ...cur, archived };
  return ok({ ...s, accounts: s.accounts.map((a) => (a.id === id ? next : a)) }, next);
}

/* ---------------- Brand context ---------------- */

export const setKit = (s: OrgState, kit: BrandKit): Result<BrandKit> => ok({ ...s, kits: { ...s.kits, [kit.brandId]: kit } }, kit);
export const setGuidelines = (s: OrgState, g: ContentGuidelines): Result<ContentGuidelines> => ok({ ...s, guidelines: { ...s.guidelines, [g.brandId]: g } }, g);
export const setTeam = (s: OrgState, brandId: BrandId, team: BrandTeamMember[]): Result<BrandTeamMember[]> => ok({ ...s, teams: { ...s.teams, [brandId]: team } }, team);
export const setApprovalPrefs = (s: OrgState, brandId: BrandId, p: ApprovalPreferences): Result<ApprovalPreferences> => ok({ ...s, approvalPrefs: { ...s.approvalPrefs, [brandId]: p } }, p);

/* ---------------- Derived summaries ---------------- */

/** healthy = every account connected; partial = nothing broken but some accounts not connected yet. */
export type Health = "healthy" | "partial" | "attention" | "none";
export const HEALTHY: AccountStatus[] = ["connected"];

export function accountHealth(accounts: SocialAccount[]): { health: Health; healthy: number; attention: number; notConnected: number; archived: number; total: number } {
  const live = accounts.filter((a) => !a.archived);
  const healthy = live.filter((a) => HEALTHY.includes(a.status)).length;
  const attention = live.filter((a) => a.status === "needs_reconnect" || a.status === "error" || a.status === "disconnected").length;
  const notConnected = live.filter((a) => a.status === "not_connected").length;
  const health: Health = live.length === 0 ? "none" : attention ? "attention" : notConnected ? "partial" : "healthy";
  return { health, healthy, attention, notConnected, archived: accounts.length - live.length, total: live.length };
}

export const scopeFor = (s: OrgState, id: BrandId) => scopeOf(s.brands, id);
export const indexFor = (s: OrgState) => indexBrands(s.brands);
