"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { ArrowDownRight, ArrowUpRight, Lightbulb, Plus, Radar, Sparkles, Target, Trash2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { COMPETITOR_POSTS, COMP_PLATFORMS, ORGS, TOPICS, insights, orgMetrics, postEngagement, rateTrend, topicShare, type CompPlatform, type TopicId } from "@/data/competitors";
import { formatCompact, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ChannelIcon } from "@/components/shared/channel-icon";
import { DemoBadge } from "@/components/shared/demo-badge";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/* ---------- locally tracked competitors (added in this browser, awaiting data) ---------- */
type Tracked = { id: string; name: string; handles: Partial<Record<CompPlatform, string>> };
const KEY = "social-studio:competitors";
const listeners = new Set<() => void>();
let raw: string | null | undefined;
let cache: Tracked[] = [];
function readTracked(): Tracked[] {
  let r: string | null = null;
  try { r = window.localStorage.getItem(KEY); } catch { /* ignore */ }
  if (r !== raw) { raw = r; try { cache = r ? JSON.parse(r) : []; } catch { cache = []; } }
  return cache;
}
function writeTracked(next: Tracked[]) {
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}
const EMPTY: Tracked[] = [];
function useTracked() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, readTracked, () => EMPTY);
}

const PLATFORM_LABEL: Record<CompPlatform, string> = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn" };

export function CompetitorsView() {
  const [platform, setPlatform] = useState<"all" | CompPlatform>("all");
  const [days, setDays] = useState(30);
  const [topicFilter, setTopicFilter] = useState<"all" | TopicId>("all");
  const [orgFilter, setOrgFilter] = useState("all");
  const [adding, setAdding] = useState(false);
  const tracked = useTracked();
  const platforms = useMemo(() => (platform === "all" ? COMP_PLATFORMS : [platform]), [platform]);

  const rows = useMemo(() => ORGS.map((o) => ({ o, m: orgMetrics(o, platforms, days) })), [platforms, days]);
  const self = rows.find((r) => r.o.self)!;
  const comps = rows.filter((r) => !r.o.self);
  const avg = (k: "rate" | "perPost" | "posts" | "growth") => comps.reduce((a, r) => a + r.m[k], 0) / comps.length;
  const rank = [...rows].sort((a, b) => b.m.rate - a.m.rate).findIndex((r) => r.o.self) + 1;

  const barData = [...rows].sort((a, b) => b.m.rate - a.m.rate).map((r) => ({ name: r.o.short, rate: +(r.m.rate * 100).toFixed(2), fill: r.o.color }));
  const barConfig = { rate: { label: "Engagement rate %" } } satisfies ChartConfig;
  const trendData = useMemo(() => {
    const series = ORGS.map((o) => rateTrend(o, platforms, days));
    return series[0].map((_, i) => Object.fromEntries([["week", `W${i + 1}`], ...ORGS.map((o, j) => [o.id, +(series[j][i] * 100).toFixed(2)])]));
  }, [platforms, days]);
  const trendConfig = Object.fromEntries(ORGS.map((o) => [o.id, { label: o.short, color: o.color }])) satisfies ChartConfig;

  const obs = useMemo(() => insights(platforms, days), [platforms, days]);
  const posts = COMPETITOR_POSTS
    .filter((p) => platforms.includes(p.platform) && p.daysAgo <= days)
    .filter((p) => topicFilter === "all" || p.topic === topicFilter)
    .filter((p) => orgFilter === "all" || p.orgId === orgFilter)
    .map((p) => ({ p, e: postEngagement(p) }))
    .sort((a, b) => b.e - a.e);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Competitors"
        description="Benchmark AMA's social performance against peer organizations and see what they post about."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={platform} onValueChange={(v) => setPlatform(v as typeof platform)}>
              <SelectTrigger className="w-40" aria-label="Platform"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All platforms</SelectItem>{COMP_PLATFORMS.map((p) => <SelectItem key={p} value={p}>{PLATFORM_LABEL[p]}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={String(days)} onValueChange={(v) => setDays(+v)}>
              <SelectTrigger className="w-36" aria-label="Period"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="30">Last 30 days</SelectItem><SelectItem value="90">Last 90 days</SelectItem></SelectContent>
            </Select>
            <Button onClick={() => setAdding(true)}><Plus /> Add competitor</Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-start gap-3 rounded-xl border border-dashed border-amber/50 bg-amber-soft/50 p-3 text-xs text-amber-ink">
        <DemoBadge />
        <p className="min-w-0 flex-1 basis-64">Competitors and their numbers are <strong>fictional placeholders</strong> for the prototype. In production, public page metrics would come from platform APIs or a social listening provider. Nothing is fetched today.</p>
      </div>

      {/* KPI strip */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Target} label="Our engagement rate" value={formatPercent(self.m.rate, 2)} delta={self.m.rate / avg("rate") - 1} sub={`Competitor average ${formatPercent(avg("rate"), 2)}`} />
        <Kpi icon={TrendingUp} label="Engagements per post" value={formatNumber(self.m.perPost)} delta={self.m.perPost / avg("perPost") - 1} sub={`Competitor average ${formatNumber(avg("perPost"))}`} />
        <Kpi icon={Radar} label="Posts this period" value={formatNumber(self.m.posts)} delta={self.m.posts / avg("posts") - 1} sub={`Competitor average ${formatNumber(avg("posts"))}`} />
        <Kpi icon={Sparkles} label="Engagement-rate rank" value={`#${rank} of ${rows.length}`} sub={`${platform === "all" ? "All platforms" : PLATFORM_LABEL[platform]} · last ${days} days`} />
      </div>

      {/* Benchmark table */}
      <section className="surface overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b p-4 sm:px-5">
          <h2 className="text-sm font-semibold">Engagement benchmark</h2>
          <span className="text-xs text-muted-foreground">Engagements = reactions + comments + shares/reposts + saves</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-secondary/40 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-5 py-2.5 font-medium">Organization</th>
                <th className="px-3 py-2.5 text-right font-medium">Followers</th>
                <th className="px-3 py-2.5 text-right font-medium">Follower growth</th>
                <th className="px-3 py-2.5 text-right font-medium">Posts</th>
                <th className="px-3 py-2.5 text-right font-medium">Engagements</th>
                <th className="px-3 py-2.5 text-right font-medium">Per post</th>
                <th className="px-5 py-2.5 text-right font-medium">Engagement rate</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {[...rows].sort((a, b) => b.m.rate - a.m.rate).map(({ o, m }) => {
                const best = Math.max(...rows.map((r) => r.m.rate));
                return (
                  <tr key={o.id} className={cn(o.self && "bg-lavender/50")}>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-2.5">
                        <span className="size-2.5 shrink-0 rounded-full" style={{ background: o.color }} aria-hidden />
                        <span className="min-w-0">
                          <span className="block font-medium">{o.name}{o.self && <span className="ml-1.5 rounded-full bg-violet px-1.5 py-0.5 text-[10px] font-semibold text-white">You</span>}</span>
                          <span className="block text-xs text-muted-foreground">{o.segment}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatCompact(m.followers)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-mint-ink">+{formatPercent(m.growth)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{m.posts}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatCompact(m.engagements)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatNumber(m.perPost)}</td>
                    <td className="px-5 py-3">
                      <span className="flex items-center justify-end gap-2">
                        <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-secondary sm:block"><span className="block h-full rounded-full" style={{ width: `${(m.rate / best) * 100}%`, background: o.color }} /></span>
                        <span className="w-14 text-right font-semibold tabular-nums">{formatPercent(m.rate, 2)}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
              {tracked.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-2.5">
                      <span className="size-2.5 shrink-0 rounded-full border border-dashed border-muted-foreground" aria-hidden />
                      <span className="min-w-0">
                        <span className="block font-medium">{t.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{Object.entries(t.handles).filter(([, h]) => h).map(([p, h]) => `${PLATFORM_LABEL[p as CompPlatform]}: ${h}`).join(" · ") || "No handles yet"}</span>
                      </span>
                    </span>
                  </td>
                  <td colSpan={5} className="px-3 py-3 text-xs text-muted-foreground">Awaiting data. Tracking starts once competitor monitoring is connected.</td>
                  <td className="px-5 py-3 text-right"><Button variant="ghost" size="icon-sm" aria-label={`Stop tracking ${t.name}`} onClick={() => writeTracked(tracked.filter((x) => x.id !== t.id))}><Trash2 /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        <section className="surface p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Engagement rate by organization</h2>
          <p className="text-xs text-muted-foreground">Average engagements per post ÷ followers</p>
          <ChartContainer config={barConfig} className="mt-4 h-[260px] w-full">
            <BarChart data={barData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" width={80} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <Bar dataKey="rate" radius={6} />
            </BarChart>
          </ChartContainer>
        </section>
        <section className="surface p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Engagement rate trend</h2>
          <p className="text-xs text-muted-foreground">Weekly, % engagement rate</p>
          <ChartContainer config={trendConfig} className="mt-4 h-[260px] w-full">
            <LineChart data={trendData} margin={{ left: 0, right: 12 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="week" tickLine={false} axisLine={false} />
              <YAxis tickFormatter={(v) => `${v}%`} width={44} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              {ORGS.map((o) => <Line key={o.id} dataKey={o.id} type="monotone" stroke={o.color} strokeWidth={o.self ? 3 : 1.75} dot={false} />)}
            </LineChart>
          </ChartContainer>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {ORGS.map((o) => <span key={o.id} className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded" style={{ background: o.color }} />{o.short}</span>)}
          </div>
        </section>
      </div>

      {/* Topics */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] [&>*]:min-w-0">
        <section className="surface overflow-hidden">
          <div className="border-b p-4 sm:px-5">
            <h2 className="text-sm font-semibold">What everyone is posting about</h2>
            <p className="text-xs text-muted-foreground">Share of each organization&apos;s posts by topic. Darker = bigger share. ▲ = topic earns above that organization&apos;s average engagement.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-2.5 text-left font-medium">Topic</th>
                  {ORGS.map((o) => <th key={o.id} className={cn("px-2 py-2.5 text-center font-medium", o.self && "text-violet-ink")}>{o.short}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y">
                {TOPICS.map((t) => (
                  <tr key={t.id}>
                    <td className="px-5 py-2 font-medium">{t.label}</td>
                    {ORGS.map((o) => {
                      const s = topicShare(o)[t.id];
                      const lift = o.lift[t.id] ?? 1;
                      return (
                        <td key={o.id} className="px-1.5 py-1.5">
                          <button
                            type="button"
                            disabled={o.self}
                            onClick={() => { setTopicFilter(t.id); setOrgFilter(o.id); document.getElementById("top-posts")?.scrollIntoView({ behavior: "smooth" }); }}
                            className="flex h-9 w-full items-center justify-center gap-0.5 rounded-md text-xs font-semibold tabular-nums enabled:hover:ring-2 enabled:hover:ring-ring/30"
                            style={{ background: s ? `color-mix(in oklab, ${o.color} ${Math.round(8 + s * 220)}%, white)` : "var(--color-secondary)", color: s > 0.22 ? "white" : undefined }}
                            title={`${o.name}: ${Math.round(s * 100)}% of posts · ${lift.toFixed(1)}× their average engagement`}
                          >
                            {s ? `${Math.round(s * 100)}%` : "—"}{s > 0 && lift > 1.15 && <span aria-label="above average engagement">▲</span>}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="surface p-4 sm:p-5">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold"><Lightbulb className="size-4 text-amber-ink" aria-hidden />Takeaways</h2>
          <p className="text-xs text-muted-foreground">Rule-based observations from the numbers above. Not AI.</p>
          <ul className="mt-4 space-y-3">
            {obs.map((x) => (
              <li key={x.title} className={cn("rounded-lg border-l-4 bg-secondary/40 p-3", x.tone === "opportunity" ? "border-sky" : x.tone === "strength" ? "border-mint" : "border-amber")}>
                <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{x.tone === "opportunity" ? "Opportunity" : x.tone === "strength" ? "Strength" : "Watch"}</p>
                <p className="mt-0.5 text-sm font-semibold">{x.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{x.detail}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Top competitor posts */}
      <section id="top-posts" className="surface scroll-mt-20 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Top competitor posts</h2>
            <p className="text-xs text-muted-foreground">Highest engagement first. Example posts written for the prototype.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={orgFilter} onValueChange={setOrgFilter}>
              <SelectTrigger className="w-48" aria-label="Competitor"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All competitors</SelectItem>{ORGS.filter((o) => !o.self).map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={topicFilter} onValueChange={(v) => setTopicFilter(v as typeof topicFilter)}>
              <SelectTrigger className="w-52" aria-label="Topic"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All topics</SelectItem>{TOPICS.map((t) => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        {posts.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No posts match these filters. <button type="button" className="font-semibold text-violet-ink hover:underline" onClick={() => { setTopicFilter("all"); setOrgFilter("all"); }}>Clear filters</button></p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {posts.map(({ p, e }) => {
              const o = ORGS.find((x) => x.id === p.orgId)!;
              const er = e / o.followers[p.platform];
              return (
                <li key={p.id} className="flex flex-col rounded-xl border bg-card p-4">
                  <div className="flex items-center gap-2.5">
                    <ChannelIcon channel={p.platform} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{o.name}</span>
                      <span className="block text-xs text-muted-foreground">{p.format} · {p.daysAgo}d ago</span>
                    </span>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed">{p.text}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3 text-xs">
                    <span className="rounded-full bg-secondary px-2 py-0.5 font-medium">{TOPICS.find((t) => t.id === p.topic)!.label}</span>
                    <span className="ml-auto font-semibold tabular-nums">{formatNumber(e)} engagements</span>
                    <span className="text-muted-foreground tabular-nums">{formatPercent(er, 1)} rate</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {adding && <AddCompetitor onClose={() => setAdding(false)} onAdd={(t) => { writeTracked([...tracked, t]); toast.success(`Tracking ${t.name}`, { description: "Shown in the benchmark as awaiting data until monitoring is connected." }); setAdding(false); }} />}
    </div>
  );
}

function Kpi({ icon: Icon, label, value, delta, sub }: { icon: typeof Target; label: string; value: string; delta?: number; sub: string }) {
  const up = (delta ?? 0) > 0.005, down = (delta ?? 0) < -0.005;
  return (
    <div className="surface p-4">
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Icon className="size-3.5" aria-hidden />{label}</p>
      <p className="mt-1.5 flex items-baseline gap-2">
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
        {delta !== undefined && (
          <span className={cn("inline-flex items-center text-xs font-semibold", up ? "text-mint-ink" : down ? "text-coral-ink" : "text-muted-foreground")}>
            {up ? <ArrowUpRight className="size-3.5" /> : down ? <ArrowDownRight className="size-3.5" /> : null}
            {up || down ? `${Math.abs(Math.round(delta * 100))}% vs avg` : "on par"}
          </span>
        )}
      </p>
      <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{sub}</p>
    </div>
  );
}

function AddCompetitor({ onClose, onAdd }: { onClose: () => void; onAdd: (t: Tracked) => void }) {
  const [name, setName] = useState("");
  const [handles, setHandles] = useState<Partial<Record<CompPlatform, string>>>({});
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a competitor</DialogTitle>
          <DialogDescription>Add an organization to track. Their public page metrics will appear once competitor monitoring is connected. Nothing is fetched in the prototype.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (name.trim()) onAdd({ id: `cmp-${Date.now().toString(36)}`, name: name.trim(), handles }); }}>
          <div className="grid gap-1.5"><Label htmlFor="cmp-name">Organization name</Label><Input id="cmp-name" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></div>
          {COMP_PLATFORMS.map((p) => (
            <div key={p} className="grid gap-1.5">
              <Label htmlFor={`cmp-${p}`} className="flex items-center gap-1.5"><ChannelIcon channel={p} size="sm" />{PLATFORM_LABEL[p]} page or handle <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Input id={`cmp-${p}`} value={handles[p] ?? ""} onChange={(e) => setHandles({ ...handles, [p]: e.target.value })} />
            </div>
          ))}
          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!name.trim()}>Start tracking</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
