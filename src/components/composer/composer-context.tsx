"use client";

import { createContext, useContext } from "react";
import type { ApprovalPreferences, Brand, BrandKit, BrandTeamMember, Campaign, ContentGuidelines, ContentItem, ID, SocialAccount } from "@/types";
import type { AssetSource } from "@/lib/assets";
import type { Asset } from "@/types";
import type { ReadinessCheck } from "@/lib/content";

export type EditorTab = "master" | ID;

export interface ComposerValue {
  item: ContentItem;
  /** Apply a change to the working copy (autosaved). */
  update: (fn: (i: ContentItem) => ContentItem) => void;
  brand: Brand;
  brandUnavailable: boolean;
  /** Every account record (archived included) for lookups. */
  allAccounts: SocialAccount[];
  accountById: Map<ID, SocialAccount>;
  /** The brand's own non-archived accounts. Descendant brands' accounts are never included. */
  brandAccounts: SocialAccount[];
  guidelines: ContentGuidelines;
  kit: BrandKit;
  prefs: ApprovalPreferences;
  team: BrandTeamMember[];
  campaigns: Campaign[];
  available: { asset: Asset; source: AssetSource }[];
  tab: EditorTab;
  setTab: (t: EditorTab) => void;
  previewAccountId: ID | undefined;
  setPreviewAccountId: (id: ID) => void;
  /** Readiness for review submission (shown in the panel). */
  checks: ReadinessCheck[];
  checksFor: (purpose: "draft" | "review" | "schedule", item?: ContentItem) => ReadinessCheck[];
  /** Insert text into whichever caption is being edited. Set by the caption editor. */
  insertRef: React.MutableRefObject<((text: string) => void) | null>;
}

export const ComposerContext = createContext<ComposerValue | null>(null);

export function useComposer() {
  const v = useContext(ComposerContext);
  if (!v) throw new Error("useComposer must be used inside the composer");
  return v;
}

/** Tab label for an account: the platform name, or the account name when a platform appears twice. */
export function accountTabLabel(a: SocialAccount | undefined, selected: (SocialAccount | undefined)[], platformLabel: string) {
  if (!a) return "Unavailable account";
  const same = selected.filter((s) => s?.channel === a.channel).length;
  return same > 1 ? `${platformLabel} · ${a.displayName}` : platformLabel;
}
