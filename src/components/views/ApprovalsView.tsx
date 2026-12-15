"use client";

import { Check, MessageSquare, RotateCcw } from "lucide-react";
import { posts, workspaceById, type PostStatus } from "@/lib/mock";
import { fmtDay, fmtTime } from "@/lib/format";
import { colors } from "@/lib/tokens";
import { useInWorkspace } from "@/components/shell/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlatformStack } from "@/components/ui/PlatformBadge";
import { statusLabel } from "@/components/ui/StatusPill";
import { SpecNotes } from "@/components/ui/SpecNotes";

const columns: { status: PostStatus; hint: string }[] = [
  { status: "draft", hint: "Being written" },
  { status: "review", hint: "Waiting on an approver" },
  { status: "rejected", hint: "Sent back to the author" },
  { status: "approved", hint: "Ready to schedule" },
  { status: "scheduled", hint: "Queued to publish" },
];

export function ApprovalsView() {
  const list = useInWorkspace(posts);

  return (
    <>
      <PageHeader title="Approvals" description="Every post moves through draft, review and approval before it goes out." />

      <div className="relative -mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="grid min-w-[1320px] grid-cols-5 gap-4">
          {columns.map(({ status, hint }) => {
            const items = list.filter((p) => p.status === status);
            return (
              <section key={status} className="flex flex-col rounded-card bg-white/60 p-2.5 ring-1 ring-line/70" aria-labelledby={`col-${status}`}>
                <header className="flex items-center gap-2 px-1.5 pb-3 pt-1">
                  <span className="size-2.5 rounded-full" style={{ background: colors.status[status] }} aria-hidden />
                  <h2 id={`col-${status}`} className="text-sm font-semibold text-navy">{statusLabel[status]}</h2>
                  <span className="rounded-full bg-canvas px-2 text-xs font-semibold text-ink-muted">{items.length}</span>
                </header>
                <p className="-mt-2 mb-2 px-1.5 text-xs text-ink-faint">{hint}</p>
                <ul className="flex flex-col gap-2.5">
                  {items.map((p) => (
                    <li key={p.id} className="card p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white" style={{ background: workspaceById(p.workspace).color }}>{workspaceById(p.workspace).short}</span>
                        <PlatformStack ids={p.platforms} />
                      </div>
                      <p className="mt-2.5 text-sm font-semibold leading-snug text-ink">{p.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{p.caption}</p>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5 text-[11px] text-ink-faint">
                        <span>{p.author}</span>
                        <span>{p.scheduledAt ? `${fmtDay(p.scheduledAt)}, ${fmtTime(p.scheduledAt)}` : "No date"}</span>
                      </div>
                      {status === "review" && (
                        <div className="mt-2.5 grid grid-cols-2 gap-2">
                          <button type="button" className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line text-xs font-semibold text-ink-muted hover:bg-canvas hover:text-ink"><RotateCcw className="size-3.5" aria-hidden /> Changes</button>
                          <button type="button" className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-status-approved text-xs font-semibold text-white hover:brightness-95"><Check className="size-3.5" aria-hidden /> Approve</button>
                        </div>
                      )}
                      {status === "rejected" && (
                        <p className="mt-2.5 flex gap-1.5 rounded-lg bg-coral-50 p-2 text-[11px] text-coral-ink"><MessageSquare className="mt-px size-3.5 shrink-0" aria-hidden /> {p.reviewer}: &ldquo;Please use the approved headshot from the asset library.&rdquo;</p>
                      )}
                    </li>
                  ))}
                  {items.length === 0 && <li className="rounded-control border border-dashed border-line px-3 py-6 text-center text-xs text-ink-faint">Nothing here</li>}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      <SpecNotes
        items={[
          "Columns follow the workflow: Draft → In review → Approved → Scheduled → Published.",
          "Changes requested returns a post to its author with the reviewer's comment.",
          "Approvers set per brand in Settings; optional second approver for compliance (HIPAA, patient stories).",
          "Approve or request changes from the card, or open the full post to comment line by line.",
          "Editing an approved post sends it back to review.",
          "Full history on every post: who changed what and when (audit log).",
          "Email and in-app notifications when something needs review or is sent back.",
          "Board scrolls sideways on smaller screens; columns stay full width.",
        ]}
      />
    </>
  );
}
