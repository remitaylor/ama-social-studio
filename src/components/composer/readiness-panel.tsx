"use client";

import { useState } from "react";
import { AlertOctagon, AlertTriangle, CheckCircle2, ChevronDown, HeartPulse, Info } from "lucide-react";
import { HEALTHCARE_REMINDER, levelOrder, summarize, type CheckLevel, type ReadinessCheck } from "@/lib/content";
import { cn } from "@/lib/utils";
import { ChannelIcon } from "@/components/shared/channel-icon";
import { useComposer } from "./composer-context";

const SINGULAR: Record<CheckLevel, string> = { blocking: "blocking", warning: "warning", info: "recommendation", done: "complete" };

export const levelMeta: Record<CheckLevel, { label: string; icon: typeof Info; className: string; chip: string }> = {
  blocking: { label: "Blocking", icon: AlertOctagon, className: "text-red-600", chip: "bg-red-50 text-red-700" },
  warning: { label: "Warnings", icon: AlertTriangle, className: "text-amber-ink", chip: "bg-amber-soft text-amber-ink" },
  info: { label: "Recommendations", icon: Info, className: "text-sky-ink", chip: "bg-sky-soft text-sky-ink" },
  done: { label: "Complete", icon: CheckCircle2, className: "text-mint-ink", chip: "bg-mint-soft text-mint-ink" },
};

export function ReadinessPanel() {
  const { checks } = useComposer();
  const [showDone, setShowDone] = useState(false);
  const s = summarize(checks);
  const sorted = [...checks].sort((a, b) => levelOrder[a.level] - levelOrder[b.level]);
  const open = sorted.filter((c) => c.level !== "done");
  const done = sorted.filter((c) => c.level === "done");
  const ready = s.blocking === 0;

  return (
    <section className="surface p-4 sm:p-5" aria-labelledby="readiness-heading">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 id="readiness-heading" className="text-sm font-semibold">Content readiness</h2>
          <p className="text-xs text-muted-foreground">{ready ? "Ready to submit for review." : "Fix blocking items before review or scheduling."} Drafts can always be saved.</p>
        </div>
        <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold", ready ? "bg-mint-soft text-mint-ink" : "bg-red-50 text-red-700")}>{ready ? "Ready" : `${s.blocking} blocking`}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Summary">
        {(["blocking", "warning", "info", "done"] as const).map((l) => (
          <span key={l} className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", levelMeta[l].chip)}>
            {(() => { const I = levelMeta[l].icon; return <I className="size-3" aria-hidden />; })()}
            {s[l]} {s[l] === 1 ? SINGULAR[l] : levelMeta[l].label.toLowerCase()}
          </span>
        ))}
      </div>

      {open.length > 0 && <ul className="mt-3 space-y-1">{open.map((c) => <CheckRow key={c.id} c={c} />)}</ul>}

      {done.length > 0 && (
        <div className="mt-2">
          <button type="button" onClick={() => setShowDone(!showDone)} className="flex items-center gap-1 rounded-md px-1 py-1 text-xs font-medium text-muted-foreground hover:text-ink" aria-expanded={showDone}>
            <ChevronDown className={cn("size-3.5 transition-transform", showDone && "rotate-180")} aria-hidden />{done.length} completed check{done.length === 1 ? "" : "s"}
          </button>
          {showDone && <ul className="mt-1 space-y-1">{done.map((c) => <CheckRow key={c.id} c={c} />)}</ul>}
        </div>
      )}

      <div className="mt-3 flex gap-2 rounded-lg border border-coral/30 bg-coral-soft/40 p-3 text-xs text-ink">
        <HeartPulse className="mt-0.5 size-4 shrink-0 text-coral-ink" aria-hidden />
        <p><span className="font-semibold">Healthcare content reminder.</span> {HEALTHCARE_REMINDER}</p>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">Rule-based checks using the brand&apos;s configured guidelines and provisional platform limits. Not AI review and not compliance approval.</p>
    </section>
  );
}

function CheckRow({ c }: { c: ReadinessCheck }) {
  const { accountById, setTab, setPreviewAccountId } = useComposer();
  const m = levelMeta[c.level];
  const a = c.accountId ? accountById.get(c.accountId) : undefined;
  const Icon = m.icon;
  const body = (
    <>
      <Icon className={cn("mt-0.5 size-4 shrink-0", m.className)} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-[13px] font-medium text-ink">{a && <ChannelIcon channel={a.channel} size="sm" />}<span>{c.title}</span></span>
        {c.detail && <span className="block text-xs text-muted-foreground">{c.detail}</span>}
      </span>
      <span className="sr-only">({m.label})</span>
    </>
  );
  return (
    <li>
      {a ? (
        <button type="button" className="flex w-full items-start gap-2 rounded-lg px-1.5 py-1.5 text-left hover:bg-secondary/70" onClick={() => { setTab(a.id); setPreviewAccountId(a.id); }} title="Open this account's version">
          {body}
        </button>
      ) : (
        <div className="flex items-start gap-2 px-1.5 py-1.5">{body}</div>
      )}
    </li>
  );
}
