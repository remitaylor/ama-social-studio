"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, LayoutGrid, List, Plus } from "lucide-react";
import { MOCK_TODAY, platformList, posts, workspaceById, type PlatformId, type Post } from "@/lib/mock";
import { cn, fmtDay, fmtTime } from "@/lib/format";
import { colors } from "@/lib/tokens";
import { useInWorkspace } from "@/components/shell/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlatformBadge, PlatformStack } from "@/components/ui/PlatformBadge";
import { StatusPill, statusLabel } from "@/components/ui/StatusPill";
import { SpecNotes } from "@/components/ui/SpecNotes";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const key = (d: Date) => d.toISOString().slice(0, 10);

export function CalendarView() {
  const [month, setMonth] = useState({ y: MOCK_TODAY.getUTCFullYear(), m: MOCK_TODAY.getUTCMonth() });
  const [view, setView] = useState<"month" | "list">("month");
  const [hidden, setHidden] = useState<PlatformId[]>([]);
  const all = useInWorkspace(posts);
  const list = all.filter((p) => p.scheduledAt && p.platforms.some((id) => !hidden.includes(id)));

  const byDay = useMemo(() => {
    const map = new Map<string, Post[]>();
    for (const p of list) {
      const k = p.scheduledAt!.slice(0, 10);
      map.set(k, [...(map.get(k) ?? []), p].sort((a, b) => a.scheduledAt!.localeCompare(b.scheduledAt!)));
    }
    return map;
  }, [list]);

  // Monday-first grid covering the whole month.
  const first = new Date(Date.UTC(month.y, month.m, 1));
  const start = new Date(first);
  start.setUTCDate(1 - ((first.getUTCDay() + 6) % 7));
  const daysInMonth = new Date(Date.UTC(month.y, month.m + 1, 0)).getUTCDate();
  const cells = Math.ceil((daysInMonth + ((first.getUTCDay() + 6) % 7)) / 7) * 7;
  const days = Array.from({ length: cells }, (_, i) => new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + i)));
  const monthLabel = first.toLocaleDateString("en-US", { timeZone: "UTC", month: "long", year: "numeric" });
  const inMonth = list.filter((p) => p.scheduledAt!.startsWith(`${month.y}-${String(month.m + 1).padStart(2, "0")}`)).sort((a, b) => a.scheduledAt!.localeCompare(b.scheduledAt!));

  const shift = (d: number) => setMonth(({ y, m }) => ({ y: m + d < 0 ? y - 1 : m + d > 11 ? y + 1 : y, m: (m + d + 12) % 12 }));
  const toggle = (id: PlatformId) => setHidden((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id]));

  return (
    <>
      <PageHeader
        title="Content calendar"
        description="Every planned, scheduled and published post across your brands and platforms."
        actions={<Link href="/compose" className="btn-primary"><Plus className="size-4" aria-hidden /> New post</Link>}
      />

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => shift(-1)} className="grid size-9 place-items-center rounded-control border border-line hover:bg-canvas" aria-label="Previous month"><ChevronLeft className="size-4" aria-hidden /></button>
            <button type="button" onClick={() => shift(1)} className="grid size-9 place-items-center rounded-control border border-line hover:bg-canvas" aria-label="Next month"><ChevronRight className="size-4" aria-hidden /></button>
            <h2 className="ml-1 text-lg font-bold text-navy" aria-live="polite">{monthLabel}</h2>
            <button type="button" onClick={() => setMonth({ y: MOCK_TODAY.getUTCFullYear(), m: MOCK_TODAY.getUTCMonth() })} className="chip ml-1">Today</button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Show platforms">
              {platformList.map((p) => (
                <button key={p.id} type="button" onClick={() => toggle(p.id)} aria-pressed={!hidden.includes(p.id)} className={cn("chip !px-1.5 !pr-2.5", hidden.includes(p.id) && "opacity-45")}>
                  <PlatformBadge id={p.id} size="sm" /> {p.name}
                </button>
              ))}
            </div>
            <div className="hidden rounded-control border border-line p-0.5 md:flex" role="group" aria-label="View">
              {([["month", LayoutGrid, "Month"], ["list", List, "List"]] as const).map(([v, Icon, label]) => (
                <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v} className={cn("flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold", view === v ? "bg-navy text-white" : "text-ink-muted hover:text-ink")}>
                  <Icon className="size-3.5" aria-hidden /> {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {view === "month" && (
          <div className="hidden md:block">
            <div className="grid grid-cols-7 border-b border-line bg-canvas/60">
              {WEEKDAYS.map((d) => (
                <div key={d} className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {days.map((d, i) => {
                const k = key(d);
                const items = byDay.get(k) ?? [];
                const out = d.getUTCMonth() !== month.m;
                const today = k === key(MOCK_TODAY);
                return (
                  <div key={k} className={cn("min-h-[118px] border-line p-1.5 3xl:min-h-[148px]", i % 7 !== 6 && "border-r", i < cells - 7 && "border-b", out && "bg-canvas/50")}>
                    <span className={cn("mb-1 inline-grid size-7 place-items-center rounded-full text-xs font-semibold", today ? "bg-coral text-white" : out ? "text-ink-faint/70" : "text-ink-muted")}>{d.getUTCDate()}</span>
                    <ul className="flex flex-col gap-1">
                      {items.slice(0, 3).map((p) => (
                        <li key={p.id}>
                          <button type="button" className="flex w-full items-center gap-1.5 rounded-md border-l-[3px] bg-canvas px-1.5 py-1 text-left hover:bg-ama-50" style={{ borderLeftColor: colors.status[p.status] }} title={`${p.title} · ${statusLabel[p.status]}`}>
                            <span className="shrink-0 text-[10px] font-semibold text-ink-muted">{fmtTime(p.scheduledAt!).replace(":00", "").replace(" ", "").toLowerCase()}</span>
                            <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-ink">{p.title}</span>
                            <PlatformBadge id={p.platforms[0]} size="sm" className="!size-4 !text-[7px] !rounded" />
                          </button>
                        </li>
                      ))}
                      {items.length > 3 && <li className="px-1.5 text-[11px] font-medium text-ama-ink">+{items.length - 3} more</li>}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* List view; also the only view on phones, where a 7-column grid is too cramped. */}
        <div className={cn(view === "month" && "md:hidden")}>
          {inMonth.length === 0 ? (
            <p className="p-10 text-center text-sm text-ink-muted">No posts this month for the selected brand and platforms.</p>
          ) : (
            <ol className="divide-y divide-line">
              {inMonth.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-4 py-3 sm:gap-4">
                  <div className="w-12 shrink-0 text-center">
                    <p className="text-[11px] font-semibold uppercase text-ink-faint">{fmtDay(p.scheduledAt!).split(",")[0]}</p>
                    <p className="text-lg font-bold leading-tight text-navy">{new Date(p.scheduledAt!).getUTCDate()}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{p.title}</p>
                    <p className="truncate text-xs text-ink-muted">{fmtTime(p.scheduledAt!)} · {workspaceById(p.workspace).name}</p>
                  </div>
                  <PlatformStack ids={p.platforms} />
                  <span className="hidden sm:block"><StatusPill status={p.status} /></span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line px-4 py-3 text-xs text-ink-muted">
          {(Object.keys(statusLabel) as (keyof typeof statusLabel)[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-1 rounded-full" style={{ background: colors.status[s] }} aria-hidden />{statusLabel[s]}</span>
          ))}
        </div>
      </div>

      <SpecNotes
        items={[
          "Month, week and list views; the prototype has month and list.",
          "Drag a post to another day or time to reschedule (approved posts go back to review if the time changes).",
          "Click a post to open it in the composer side panel.",
          "Filter by brand (sidebar switcher), platform, status, campaign and author.",
          "Colour bar on each post = workflow status; legend sits under the grid.",
          "Show holidays and AMA awareness dates (e.g. Heart Month) as day labels.",
          "Click an empty day to start a new post on that date.",
          "Phones get the list view only.",
        ]}
      />
    </>
  );
}
