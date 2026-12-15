"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Brand, BrandId } from "@/types";
import { flattenTree, indexBrands, postableBrands, scopeOf } from "./hierarchy";
import * as repo from "./repository";

/**
 * Browser-local persistence for the org (brands, accounts, kits, guidelines, teams, approval settings).
 * Only this file knows about localStorage. Swap it for API calls when a backend exists;
 * components use the hooks and `org` actions below and don't change.
 */

export const ORG_STORAGE_KEY = "social-studio:org";

const SEED = repo.seedState();
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: repo.OrgState = SEED;

function read(): repo.OrgState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(ORG_STORAGE_KEY);
  } catch {
    return cached;
  }
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    cached = raw ? repo.migrate(JSON.parse(raw)) : SEED;
  } catch {
    cached = SEED; // unreadable data: fall back to seeds without overwriting what's stored
  }
  return cached;
}

function write(next: repo.OrgState) {
  try {
    window.localStorage.setItem(ORG_STORAGE_KEY, JSON.stringify(next));
  } catch {
    cachedRaw = undefined;
    cached = next;
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === ORG_STORAGE_KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Full org state. Server render and hydration use the seed data. */
export function useOrg(): repo.OrgState {
  return useSyncExternalStore(subscribe, read, () => SEED);
}

export function useBrands(): Brand[] {
  return useOrg().brands;
}

export function useBrandIndex() {
  const brands = useBrands();
  return useMemo(() => indexBrands(brands), [brands]);
}

/** Look up a brand, falling back to a neutral placeholder for records whose brand no longer exists. */
export function useBrandLookup() {
  const index = useBrandIndex();
  return useMemo(() => (id: BrandId): Brand => index[id] ?? { ...SEED.brands[0], id, name: "Unknown brand", shortName: "Unknown", initials: "?", color: "#9AA0B4" }, [index]);
}

export function useAccounts(opts: { includeArchived?: boolean } = {}) {
  const accounts = useOrg().accounts;
  return useMemo(() => (opts.includeArchived ? accounts : accounts.filter((a) => !a.archived)), [accounts, opts.includeArchived]);
}

export function usePostableBrands() {
  const brands = useBrands();
  return useMemo(() => postableBrands(brands), [brands]);
}

export function useBrandTree(includeArchived = false) {
  const brands = useBrands();
  return useMemo(() => flattenTree(brands, { includeArchived }), [brands, includeArchived]);
}

export function useScope(id: BrandId) {
  const brands = useBrands();
  return useMemo(() => scopeOf(brands, id), [brands, id]);
}

const now = () => new Date().toISOString();

function run<T>(fn: (s: repo.OrgState) => repo.Result<T>): { ok: true; value: T } | { ok: false; error: string } {
  const r = fn(read());
  if (!r.ok) return r;
  write(r.state);
  return { ok: true, value: r.value };
}

/** Mutations. Each validates through the repository and returns { ok, value | error }. */
export const org = {
  createBrand: (input: repo.BrandInput) => run((s) => repo.createBrand(s, input, now())),
  updateBrand: (id: BrandId, input: repo.BrandInput) => run((s) => repo.updateBrand(s, id, input)),
  archiveBrand: (id: BrandId, impact: repo.ArchiveImpact) => run((s) => repo.archiveBrand(s, id, impact, now())),
  restoreBrand: (id: BrandId) => run((s) => repo.restoreBrand(s, id)),
  addAccount: (input: repo.AccountInput) => run((s) => repo.addAccount(s, input, now())),
  updateAccount: (id: string, input: repo.AccountInput) => run((s) => repo.updateAccount(s, id, input, now())),
  setAccountArchived: (id: string, archived: boolean) => run((s) => repo.setAccountArchived(s, id, archived)),
  setKit: (kit: Parameters<typeof repo.setKit>[1]) => run((s) => repo.setKit(s, { ...kit, updatedAt: now() })),
  setGuidelines: (g: Parameters<typeof repo.setGuidelines>[1]) => run((s) => repo.setGuidelines(s, { ...g, updatedAt: now() })),
  setTeam: (brandId: BrandId, team: Parameters<typeof repo.setTeam>[2]) => run((s) => repo.setTeam(s, brandId, team)),
  setApprovalPrefs: (brandId: BrandId, p: Parameters<typeof repo.setApprovalPrefs>[2]) => run((s) => repo.setApprovalPrefs(s, brandId, p)),
  /** Restores seeded brands and accounts. Local drafts and other stores are untouched. */
  reset: () => {
    try {
      window.localStorage.removeItem(ORG_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    cachedRaw = undefined;
    cached = SEED;
    listeners.forEach((l) => l());
  },
  /** IDs of the seeded demo brands and accounts (anything else was created in this browser). */
  seedIds: () => ({ brands: new Set(SEED.brands.map((b) => b.id)), accounts: new Set(SEED.accounts.map((a) => a.id)) }),
  read,
};
