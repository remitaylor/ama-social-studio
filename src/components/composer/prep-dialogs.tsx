"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AlertOctagon, AlertTriangle, CalendarClock, Info, Send, ShieldCheck } from "lucide-react";
import type { BrandTeamMember, ReviewerCategory } from "@/types";
import { userById } from "@/data/users";
import { displayTitle, effectiveFor, formatInZone, formatMeta, reviewerLabel, reviewersFor, utcToZoned, zonedToUtc, type ReadinessCheck } from "@/lib/content";
import { platformMeta } from "@/lib/channels";
import { cn } from "@/lib/utils";
import { TIME_ZONES } from "@/components/brands/brand-form";
import { BrandAvatar } from "@/components/shared/brand-avatar";
import { ChannelIcon } from "@/components/shared/channel-icon";
import { AccountStatusBadge } from "@/components/brands/bits";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useComposer } from "./composer-context";

function Summary() {
  const { item, brand, accountById } = useComposer();
  return (
    <div className="rounded-xl border bg-secondary/30 p-3">
      <div className="flex items-center gap-2.5">
        <BrandAvatar brand={brand} className="size-8 rounded-lg text-[10px]" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{displayTitle(item)}</p>
          <p className="truncate text-xs text-muted-foreground">{brand.name} · {formatMeta[item.format].label}</p>
        </div>
      </div>
      {item.caption && <p className="mt-2 line-clamp-3 text-xs whitespace-pre-wrap text-muted-foreground">{item.caption}</p>}
      <ul className="mt-2.5 space-y-1.5">
        {item.accountIds.map((id) => {
          const a = accountById.get(id);
          const eff = effectiveFor(item, id);
          return (
            <li key={id} className="flex flex-wrap items-center gap-2 text-xs">
              {a ? <ChannelIcon channel={a.channel} size="sm" /> : <AlertTriangle className="size-3.5 text-coral-ink" aria-hidden />}
              <span className="min-w-0 flex-1 truncate font-medium">{a ? `${a.displayName} (${platformMeta[a.channel].label})` : "Unavailable account"}</span>
              <span className="text-muted-foreground">{eff.captionInherited ? "Master caption" : "Custom caption"}</span>
              {a && a.status !== "connected" && <AccountStatusBadge status={a.status} />}
            </li>
          );
        })}
        {!item.accountIds.length && <li className="text-xs text-muted-foreground">No accounts selected.</li>}
      </ul>
    </div>
  );
}

function Issues({ checks }: { checks: ReadinessCheck[] }) {
  const issues = checks.filter((c) => c.level === "blocking" || c.level === "warning");
  if (!issues.length) return <p className="flex items-center gap-1.5 rounded-lg bg-mint-soft/60 p-2.5 text-xs font-medium text-mint-ink"><ShieldCheck className="size-3.5" aria-hidden />No blocking issues or warnings.</p>;
  return (
    <ul className="max-h-44 space-y-1 overflow-y-auto rounded-lg border p-2">
      {issues.map((c) => (
        <li key={c.id} className="flex items-start gap-2 text-xs">
          {c.level === "blocking" ? <AlertOctagon className="mt-px size-3.5 shrink-0 text-red-600" aria-label="Blocking" /> : <AlertTriangle className="mt-px size-3.5 shrink-0 text-amber-ink" aria-label="Warning" />}
          <span><span className="font-medium">{c.title}</span>{c.detail && <span className="text-muted-foreground"> · {c.detail}</span>}</span>
        </li>
      ))}
    </ul>
  );
}

const reviewerRoles: Record<ReviewerCategory, (m: BrandTeamMember) => boolean> = {
  marketing: (m) => m.role === "brand_lead" || (m.canApprove && m.role !== "compliance_reviewer" && m.role !== "brand_approver"),
  brand_rep: (m) => m.role === "brand_approver",
  compliance: (m) => m.role === "compliance_reviewer",
};

export function ReviewDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { item, update, prefs, team, checksFor } = useComposer();
  const [note, setNote] = useState(item.review?.note ?? "");
  const checks = useMemo(() => (open ? checksFor("review") : []), [open, checksFor]);
  const blocking = checks.filter((c) => c.level === "blocking").length;
  const reviewers = reviewersFor(prefs);

  function save() {
    update((i) => ({ ...i, review: { note: note.trim(), reviewers, approvalSnapshot: prefs, preparedAt: new Date().toISOString() } }));
    onOpenChange(false);
    toast.success("Review preparation saved", { description: "Saved with this draft. No reviewer has been notified. The review workflow arrives in Prompt 06." });
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (o) setNote(item.review?.note ?? ""); onOpenChange(o); }}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Send className="size-4 text-violet" aria-hidden />Prepare for review</DialogTitle>
          <DialogDescription>Check what reviewers will need. The full review workflow (assignments, comments, approvals) arrives in Prompt 06, so nobody is notified yet.</DialogDescription>
        </DialogHeader>
        <Summary />
        <div>
          <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Required reviewers (from brand approval preferences)</h3>
          {reviewers.length === 0 ? (
            <p className="text-sm text-muted-foreground">This brand doesn&apos;t require review before publishing.</p>
          ) : (
            <ul className="space-y-1.5">
              {reviewers.map((r) => {
                const people = team.filter((m) => m.status === "active" && reviewerRoles[r](m)).map((m) => userById[m.userId]?.name).filter(Boolean);
                return (
                  <li key={r} className="flex items-start justify-between gap-3 rounded-lg border p-2.5 text-sm">
                    <span className="font-medium">{reviewerLabel[r]}</span>
                    <span className={cn("text-right text-xs", people.length ? "text-muted-foreground" : "text-amber-ink")}>{people.length ? people.join(", ") : "No one assigned"}</span>
                  </li>
                );
              })}
            </ul>
          )}
          {prefs.allowBypass && <p className="mt-1.5 text-[11px] text-muted-foreground">Bypass is enabled for named users. It isn&apos;t applied in the prototype.</p>}
        </div>
        <div>
          <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Readiness</h3>
          <Issues checks={checks} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="review-note">Note for reviewers (optional, internal)</Label>
          <Textarea id="review-note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Context, deadlines or anything reviewers should check." maxLength={1000} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={save} disabled={blocking > 0}>{blocking ? `Fix ${blocking} blocking issue${blocking === 1 ? "" : "s"}` : "Save review preparation"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function defaults(tz: string) {
  const tomorrow = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  return { date: utcToZoned(tomorrow, tz).date, time: "09:00" };
}

export function ScheduleDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { item, update, brand, prefs, checksFor } = useComposer();
  const initTz = item.planned?.timeZone ?? brand.timeZone ?? "America/Chicago";
  const [tz, setTz] = useState(initTz);
  const [date, setDate] = useState(item.planned?.date ?? defaults(initTz).date);
  const [time, setTime] = useState(item.planned?.time ?? "09:00");

  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && /^\d{2}:\d{2}$/.test(time);
  const at = valid ? zonedToUtc(date, time, tz) : undefined;
  const candidate = useMemo(() => (at ? { ...item, planned: { date, time, timeZone: tz, at, savedAt: "" } } : item), [item, at, date, time, tz]);
  const checks = useMemo(() => (open ? checksFor("schedule", candidate) : []), [open, checksFor, candidate]);
  const blocking = checks.filter((c) => c.level === "blocking").length;
  const reviewers = reviewersFor(prefs);
  const tzOptions = TIME_ZONES.some((t) => t.value === tz) ? TIME_ZONES : [...TIME_ZONES, { value: tz, label: tz }];

  function reset(o: boolean) {
    if (o) {
      const z = item.planned?.timeZone ?? brand.timeZone ?? "America/Chicago";
      setTz(z);
      setDate(item.planned?.date ?? defaults(z).date);
      setTime(item.planned?.time ?? "09:00");
    }
    onOpenChange(o);
  }

  function save() {
    if (!at) return;
    update((i) => ({
      ...i,
      planned: { date, time, timeZone: tz, at, savedAt: new Date().toISOString() },
      variants: i.variants.map((v) => ({ ...v, publishing: { state: "planned", plannedAt: at } })),
    }));
    onOpenChange(false);
    toast.success("Planned time saved", { description: `${formatInZone(at, tz)}. Planned only: nothing is scheduled or published in the prototype.` });
  }

  function clear() {
    update((i) => ({ ...i, planned: undefined, variants: i.variants.map((v) => ({ ...v, publishing: { state: "not_planned" } })) }));
    onOpenChange(false);
    toast("Planned time cleared");
  }

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><CalendarClock className="size-4 text-violet" aria-hidden />Plan publishing time</DialogTitle>
          <DialogDescription>Save when this post should go out. This is a planned time, not a scheduled publishing job. Nothing is queued or published in the prototype.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)] [&>div]:min-w-0">
          <div className="grid gap-1.5"><Label htmlFor="plan-date">Date</Label><Input id="plan-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div className="grid gap-1.5"><Label htmlFor="plan-time">Time</Label><Input id="plan-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} step={300} /></div>
          <div className="grid gap-1.5">
            <Label htmlFor="plan-tz">Time zone</Label>
            <Select value={tz} onValueChange={setTz}>
              <SelectTrigger id="plan-tz" className="w-full min-w-0 [&>span]:truncate"><SelectValue /></SelectTrigger>
              <SelectContent position="popper">{tzOptions.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}{t.value === brand.timeZone ? " · brand default" : ""}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        {at && (
          <p className="flex items-start gap-2 rounded-lg bg-lavender/50 p-2.5 text-xs text-violet-ink">
            <Info className="mt-px size-3.5 shrink-0" aria-hidden />
            <span>Planned for <strong>{formatInZone(at, tz, { weekday: "long", month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}</strong>{tz !== "America/Chicago" && <> ({formatInZone(at, "America/Chicago", { hour: "numeric", minute: "2-digit" })} in Chicago)</>}.</span>
          </p>
        )}
        <Summary />
        <div>
          <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Approval</h3>
          <p className="text-sm text-muted-foreground">{reviewers.length ? `Before publishing, this brand requires: ${reviewers.map((r) => reviewerLabel[r].toLowerCase()).join(", ")}.` : "This brand doesn't require review before publishing."}{item.review ? " Review preparation is saved." : ""}</p>
        </div>
        <div>
          <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Validation</h3>
          <Issues checks={checks} />
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          {item.planned ? <Button variant="ghost" onClick={clear}>Clear planned time</Button> : <span />}
          <span className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={save} disabled={!at || blocking > 0}>{blocking ? `Fix ${blocking} blocking issue${blocking === 1 ? "" : "s"}` : "Save planned time"}</Button>
          </span>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
