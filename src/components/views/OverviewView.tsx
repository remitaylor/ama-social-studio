"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, CheckCircle2, Clock, Send, Users } from "lucide-react";
import { accounts, posts, MOCK_TODAY, workspaceById } from "@/lib/mock";
import { fmtCompact, fmtDay, fmtTime } from "@/lib/format";
import { useInWorkspace, useWorkspace } from "@/components/shell/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlatformStack } from "@/components/ui/PlatformBadge";
import { StatusPill } from "@/components/ui/StatusPill";
import { SpecNotes } from "@/components/ui/SpecNotes";

const now = MOCK_TODAY.getTime();
const WEEK = 7 * 864e5;

export function OverviewView() {
  const { workspace } = useWorkspace();
  const list = useInWorkspace(posts);
  const accts = useInWorkspace(accounts);
  const upcoming = list.filter((p) => p.scheduledAt && +new Date(p.scheduledAt) >= now && ["scheduled", "approved"].includes(p.status)).sort((a, b) => a.scheduledAt!.localeCompare(b.scheduledAt!));
  const review = list.filter((p) => p.status === "review" || p.status === "rejected");
  const thisWeek = upcoming.filter((p) => +new Date(p.scheduledAt!) < now + WEEK).length;
  const published30 = list.filter((p) => p.status === "published").length;
  const audience = accts.reduce((s, a) => s + a.followers, 0);

  const stats = [
    { label: "Going out this week", value: thisWeek, icon: CalendarClock, tone: "bg-ama-50 text-ama-ink" },
    { label: "Waiting on approval", value: list.filter((p) => p.status === "review").length, icon: Clock, tone: "bg-coral-50 text-coral-ink" },
    { label: "Published, last 30 days", value: published30, icon: Send, tone: "bg-[#E8F5EE] text-[#1F7A50]" },
    { label: "Total audience", value: fmtCompact(audience), icon: Users, tone: "bg-[#EEF0FB] text-[#4B4FB0]", sub: `${accts.length} accounts` },
  ];

  return (
    <>
      <PageHeader
        title="Good morning, Jordan"
        description={`Here's what's happening across ${workspace === "all" ? "every AMA brand" : workspaceById(workspace).name} today, ${fmtDay(MOCK_TODAY.toISOString())}.`}
        actions={
          <>
            <Link href="/calendar" className="btn-secondary">Open calendar</Link>
            <Link href="/compose" className="btn-primary">Create post</Link>
          </>
        }
      />

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-ink-muted sm:text-sm">{s.label}</p>
              <span className={`grid size-8 shrink-0 place-items-center rounded-lg sm:size-9 ${s.tone}`}>
                <s.icon className="size-4" aria-hidden />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-[32px]">{s.value}</p>
            {s.sub && <p className="text-xs text-ink-faint">{s.sub}</p>}
          </div>
        ))}
      </section>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-6 xl:grid-cols-5">
        <section className="card min-w-0 p-5 xl:col-span-3" aria-labelledby="up-next">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="up-next" className="font-semibold text-navy">Up next</h2>
            <Link href="/calendar" className="inline-flex items-center gap-1 text-sm font-medium text-ama-ink hover:text-navy">
              Calendar <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-muted">Nothing scheduled for this brand yet.</p>
          ) : (
            <ol className="divide-y divide-line">
              {upcoming.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3 sm:gap-4">
                  <div className="w-[4.5rem] shrink-0 whitespace-nowrap text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{fmtDay(p.scheduledAt!).split(",")[0]}</p>
                    <p className="text-sm font-semibold text-navy">{fmtTime(p.scheduledAt!)}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{p.title}</p>
                    <p className="truncate text-xs text-ink-muted">{workspaceById(p.workspace).name} · {fmtDay(p.scheduledAt!)}</p>
                  </div>
                  <PlatformStack ids={p.platforms} />
                  <span className="hidden sm:block"><StatusPill status={p.status} /></span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="card min-w-0 p-5 xl:col-span-2" aria-labelledby="needs-review">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="needs-review" className="font-semibold text-navy">Needs your review</h2>
            <Link href="/approvals" className="inline-flex items-center gap-1 text-sm font-medium text-ama-ink hover:text-navy">
              Approvals <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          {review.length === 0 ? (
            <p className="flex items-center justify-center gap-2 py-8 text-sm text-ink-muted"><CheckCircle2 className="size-4 text-status-approved" aria-hidden /> All caught up.</p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {review.map((p) => (
                <li key={p.id} className="rounded-control border border-line p-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-ink">{p.title}</p>
                    <PlatformStack ids={p.platforms} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                    <StatusPill status={p.status} />
                    <span>by {p.author}</span>
                    {p.scheduledAt && <span>for {fmtDay(p.scheduledAt)}</span>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-4 overflow-hidden rounded-card bg-navy p-5 text-white sm:mt-6 sm:p-6" aria-labelledby="roadmap">
        <h2 id="roadmap" className="font-semibold">Build plan</h2>
        <p className="mt-1 text-sm text-white/70">This prototype uses mock data. Screens fill in phase by phase.</p>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { t: "Phase 1 · Core CMS", d: "Calendar, composer, approvals, asset library", now: true },
            { t: "Phase 2 · Insights", d: "Analytics, reports, best times, benchmarks" },
            { t: "Phase 3 · Engagement", d: "Unified inbox, listening, AI replies, alerts" },
            { t: "Foundation", d: "Meta, LinkedIn, X, TikTok and YouTube connections" },
          ].map((s) => (
            <li key={s.t} className={`rounded-control p-4 ${s.now ? "bg-white text-ink" : "bg-white/[0.07]"}`}>
              <p className={`text-sm font-semibold ${s.now ? "text-navy" : ""}`}>{s.t}</p>
              <p className={`mt-1 text-xs ${s.now ? "text-ink-muted" : "text-white/65"}`}>{s.d}</p>
              {s.now && <p className="mt-2 inline-flex rounded-full bg-ama-50 px-2 py-0.5 text-[11px] font-semibold text-ama-ink">In progress</p>}
            </li>
          ))}
        </ol>
      </section>

      <SpecNotes
        items={[
          "Landing screen after sign-in (SSO in the real build; no auth in the prototype).",
          "Every number and list follows the brand switcher in the sidebar.",
          "Up next: approved and scheduled posts in time order; click opens the post.",
          "Needs your review: posts in review or sent back, for users with approver rights.",
          "Stat tiles link to the filtered calendar, approvals or analytics view.",
          "Times show in the viewer's time zone (the prototype uses UTC).",
        ]}
      />
    </>
  );
}
