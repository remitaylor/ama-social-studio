import type { Phase } from "@/lib/nav";

const label: Record<string, string> = { "1": "Phase 1 · Core CMS", "2": "Phase 2 · Insights", "3": "Phase 3 · Engagement", foundation: "Foundation" };

export function PhaseBadge({ phase }: { phase: Phase }) {
  return <span className="inline-flex items-center rounded-full bg-ama-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-ama-ink">{label[String(phase)]}</span>;
}
