import type { PostStatus } from "@/types";

/** Label + chip colours for every post status. Keep in sync with docs/design-system.md. */
export const statusMeta: Record<PostStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-slate-100 text-slate-600" },
  in_review: { label: "In review", className: "bg-amber-soft text-amber-ink" },
  changes_requested: { label: "Changes requested", className: "bg-coral-soft text-coral-ink" },
  approved: { label: "Approved", className: "bg-mint-soft text-mint-ink" },
  scheduled: { label: "Scheduled", className: "bg-lavender text-violet-ink" },
  publishing: { label: "Publishing", className: "bg-sky-soft text-sky-ink" },
  published: { label: "Published", className: "bg-mint-soft text-mint-ink" },
  failed: { label: "Failed", className: "bg-red-50 text-red-700" },
  archived: { label: "Archived", className: "bg-slate-100 text-slate-500" },
};
