import type { LucideIcon } from "lucide-react";
import type { Phase } from "@/lib/nav";
import { PageHeader } from "./PageHeader";
import { PhaseBadge } from "./PhaseBadge";
import { SpecNotes } from "./SpecNotes";

/** Placeholder for screens in later phases: says what is coming and keeps the planned scope next to the nav item. */
export function ComingSoon({ title, description, icon: Icon, phase, spec }: { title: string; description: string; icon: LucideIcon; phase: Phase; spec: string[] }) {
  return (
    <>
      <PageHeader eyebrow={<PhaseBadge phase={phase} />} title={title} description={description} />
      <div className="card relative overflow-hidden px-6 py-14 text-center sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,theme(colors.ama.50),transparent_60%)]" aria-hidden />
        <div className="relative mx-auto max-w-md">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-navy text-ama shadow-raised">
            <Icon className="size-7" aria-hidden />
          </span>
          <h2 className="mt-5 text-lg font-bold text-navy">Planned for {phase === "foundation" ? "the foundation build" : `Phase ${phase}`}</h2>
          <p className="mt-2 text-sm text-ink-muted">This screen is a placeholder in the prototype. The planned scope is listed below and will be designed once Phase 1 is signed off.</p>
        </div>
      </div>
      <SpecNotes items={spec} open />
    </>
  );
}
