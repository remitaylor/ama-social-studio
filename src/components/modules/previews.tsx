"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, CircleSlash, FilePen, Lightbulb, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Channel, PostStatus } from "@/types";
import { accounts } from "@/data/accounts";
import { approvals } from "@/data/approvals";
import { assets } from "@/data/assets";
import { brandById, brands, childrenOf } from "@/data/brands";
import { campaigns } from "@/data/campaigns";
import { DEMO_TODAY, dayKey } from "@/data/demo-clock";
import { inboxThreads } from "@/data/notifications";
import { postById, posts } from "@/data/posts";
import { userById, users } from "@/data/users";
import { getKpis } from "@/lib/analytics";
import { channelMeta } from "@/lib/channels";
import { deleteLocalDraft, useLocalDrafts } from "@/lib/drafts";
import { formatAgo, formatBytes, formatCompact, formatDate, formatTime, formatWhen } from "@/lib/format";
import { statusMeta } from "@/lib/status";
import { cn } from "@/lib/utils";
import { useInScope, useWorkspace } from "@/lib/workspace";
import { BrandAvatar, BrandDot } from "@/components/shared/brand-avatar";
import { ChannelIcon, ChannelStack } from "@/components/shared/channel-icon";
import { PostThumb } from "@/components/shared/post-thumb";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { ChannelDonut } from "@/components/dashboard/channel-donut";
import { Button } from "@/components/ui/button";

const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">{children}</p>
);

const chans = (p: { variants: { channel: Channel }[] }) => p.variants.map((v) => v.channel);

/* ---------------- Calendar ---------------- */

export function CalendarPreview() {
  const scoped = useInScope(posts);
  const days = useMemo(() => {
    const upcoming = scoped
      .filter((p) => p.scheduledAt && ["scheduled", "approved", "publishing", "in_review"].includes(p.status) && new Date(p.scheduledAt) >= new Date(dayKey(0)))
      .sort((a, b) => a.scheduledAt!.localeCompare(b.scheduledAt!));
    const map = new Map<string, typeof upcoming>();
    for (const p of upcoming) {
      const k = formatDate(p.scheduledAt!, { weekday: "long", month: "short", day: "numeric" });
      map.set(k, [...(map.get(k) ?? []), p]);
    }
    return [...map.entries()].slice(0, 6);
  }, [scoped]);

  if (!days.length) return <Empty>Nothing scheduled for this brand in the coming weeks.</Empty>;
  return (
    <div className="space-y-5">
      {days.map(([day, list]) => (
        <div key={day}>
          <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{day}</p>
          <ul className="space-y-2">
            {list.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-lg border p-2.5" style={{ borderLeft: `3px solid ${brandById[p.brandId].color}` }}>
                <span className="w-16 shrink-0 text-xs font-medium tabular-nums text-muted-foreground">{formatTime(p.scheduledAt!)}</span>
                <PostThumb mediaIds={p.mediaIds} className="size-9 rounded-md" sizes="36px" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{p.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{brandById[p.brandId].name}</span>
                </span>
                <ChannelStack channels={chans(p)} />
                <StatusBadge status={p.status} className="hidden sm:inline-flex" />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Content ---------------- */

const order: PostStatus[] = ["draft", "in_review", "changes_requested", "approved", "scheduled", "publishing", "published", "failed", "archived"];

export function ContentPreview() {
  const scoped = useInScope(posts);
  const local = useInScope(useLocalDrafts());
  const counts = order.map((s) => [s, scoped.filter((p) => p.status === s).length] as const);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
        {counts.map(([s, n]) => (
          <div key={s} className="rounded-lg border p-2.5">
            <p className="text-xl font-semibold tabular-nums">{n + (s === "draft" ? local.length : 0)}</p>
            <p className={cn("mt-1 inline-flex rounded px-1.5 py-0.5 text-[10px] font-medium", statusMeta[s].className)}>{statusMeta[s].label}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Your drafts in this browser</h3>
          <Button asChild size="sm" variant="outline"><Link href="/create">New post</Link></Button>
        </div>
        {local.length === 0 ? (
          <Empty>No local drafts yet. Drafts you save in Create post appear here.</Empty>
        ) : (
          <ul className="divide-y rounded-lg border">
            {local.map((d) => (
              <li key={d.id} className="flex items-center gap-3 p-3">
                <PostThumb mediaIds={d.mediaIds} className="size-10 rounded-md" sizes="40px" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{d.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{brandById[d.brandId].name} · edited {formatAgo(d.updatedAt)}</span>
                </span>
                <ChannelStack channels={chans(d)} />
                <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${d.title}`}>
                  <Link href={`/create?draft=${d.id}`}><FilePen /></Link>
                </Button>
                <Button size="icon-sm" variant="ghost" aria-label={`Delete ${d.title}`} onClick={() => { deleteLocalDraft(d.id); toast("Draft deleted"); }}>
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold">Recently updated</h3>
        <ul className="divide-y rounded-lg border">
          {[...scoped].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6).map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-3">
              <PostThumb mediaIds={p.mediaIds} className="size-10 rounded-md" sizes="40px" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{p.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{brandById[p.brandId].name} · {userById[p.authorId]?.name}</span>
              </span>
              <ChannelStack channels={chans(p)} />
              <StatusBadge status={p.status} className="hidden sm:inline-flex" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Campaigns ---------------- */

export function CampaignsPreview() {
  const { scope } = useWorkspace();
  const list = campaigns.filter((c) => c.brandIds.some((b) => scope.includes(b)));
  if (!list.length) return <Empty>No campaigns include this brand yet.</Empty>;
  const today = DEMO_TODAY.getTime();
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {list.map((c) => {
        const start = new Date(c.startDate).getTime(), end = new Date(c.endDate).getTime();
        const pct = Math.min(100, Math.max(0, ((today - start) / (end - start)) * 100));
        const count = posts.filter((p) => p.campaignId === c.id).length;
        return (
          <article key={c.id} className="rounded-xl border p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-semibold"><BrandDot color={c.color} className="size-2.5" />{c.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{c.objective}</p>
              </div>
              <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium capitalize", c.status === "active" ? "bg-mint-soft text-mint-ink" : "bg-sky-soft text-sky-ink")}>{c.status}</span>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: c.color }} /></div>
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
              <span>{formatDate(c.startDate)} – {formatDate(c.endDate, { month: "short", day: "numeric", year: "numeric" })}</span>
              <span>{count} posts · {c.brandIds.length} brands · {userById[c.ownerId]?.name}</span>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/* ---------------- Approvals ---------------- */

export function ApprovalsPreview() {
  const { scope } = useWorkspace();
  const list = approvals.filter((a) => scope.includes(postById[a.postId].brandId));
  if (!list.length) return <Empty>Nothing waiting for review in this brand.</Empty>;
  return (
    <ul className="divide-y rounded-lg border">
      {list.map((a) => {
        const p = postById[a.postId];
        return (
          <li key={a.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
            <PostThumb mediaIds={p.mediaIds} className="size-11 rounded-md" sizes="44px" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{p.title}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {brandById[p.brandId].name} · from {userById[a.requestedBy]?.name} · reviewer {userById[a.reviewerId]?.name}
              </span>
              {a.note && <span className="mt-1 block text-xs text-coral-ink">“{a.note}”</span>}
            </span>
            <span className="text-xs whitespace-nowrap text-muted-foreground">Due {formatWhen(a.dueAt)}</span>
            <StatusBadge status={p.status} />
          </li>
        );
      })}
    </ul>
  );
}

/* ---------------- Inbox ---------------- */

export function InboxPreview() {
  const list = useInScope(inboxThreads);
  if (!list.length) return <Empty>No messages for this brand.</Empty>;
  return (
    <ul className="divide-y rounded-lg border">
      {list.map((t) => (
        <li key={t.id} className={cn("flex items-start gap-3 p-3", t.unread && "bg-lavender/40")}>
          <ChannelIcon channel={t.channel} size="lg" />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-sm">
              <span className={cn("truncate", t.unread && "font-semibold")}>{t.author}</span>
              <span className="truncate text-xs text-muted-foreground">on {brandById[t.brandId].name}</span>
            </span>
            <span className="mt-0.5 block text-sm text-muted-foreground">{t.preview}</span>
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">{formatAgo(t.receivedAt)}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- Analytics ---------------- */

export function AnalyticsPreview() {
  const { scope } = useWorkspace();
  const kpis = useMemo(() => getKpis(scope, "30d"), [scope]);
  return (
    <div className="space-y-4">
      <KpiCards metrics={kpis} comparisonLabel="vs previous 30 days" />
      <div className="grid gap-4 lg:grid-cols-2">
        <ChannelDonut scope={scope} />
        <div className="rounded-xl border p-5">
          <h3 className="text-sm font-semibold">Coming in the full analytics module</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {["Post-level performance with sortable tables", "Brand vs. brand comparisons", "Best time to post", "Exportable PDF and CSV reports"].map((x) => (
              <li key={x} className="flex gap-2"><ArrowRight className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden />{x}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Assets ---------------- */

export function AssetsPreview() {
  const list = useInScope(assets);
  const shown = list.length ? list : assets;
  return (
    <>
      {!list.length && <p className="mb-3 text-xs text-muted-foreground">No assets are tagged to this brand yet, so the whole library is shown.</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
        {shown.map((a) => (
          <figure key={a.id} className="overflow-hidden rounded-xl border">
            <div className="relative aspect-[4/3] bg-secondary">
              <Image src={a.src} alt={a.alt} fill sizes="(min-width: 1536px) 240px, (min-width: 640px) 30vw, 45vw" className="object-cover" />
              {a.approved && <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-mint-ink"><CheckCircle2 className="size-3" aria-hidden />Approved</span>}
            </div>
            <figcaption className="p-2.5">
              <p className="truncate text-sm font-medium">{a.name}</p>
              <p className="truncate text-xs text-muted-foreground">{brandById[a.brandId].name} · {formatBytes(a.size)}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}

/* ---------------- Brands & accounts ---------------- */

const statusChip = {
  connected: { label: "Connected (demo)", className: "bg-mint-soft text-mint-ink", icon: CheckCircle2 },
  needs_reconnect: { label: "Needs reconnect", className: "bg-coral-soft text-coral-ink", icon: AlertTriangle },
  not_connected: { label: "Not connected", className: "bg-slate-100 text-slate-600", icon: CircleSlash },
} as const;

function BrandRow({ id, depth }: { id: (typeof brands)[number]["id"]; depth: number }) {
  const b = brandById[id];
  const accs = accounts.filter((a) => a.brandId === id);
  return (
    <>
      <li className="p-3" style={{ paddingLeft: 12 + depth * 16 }}>
        <div className="flex items-center gap-3">
          <BrandAvatar brand={b} className={depth ? "size-7 text-[10px]" : undefined} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{b.name}</span>
            <span className="block text-xs text-muted-foreground capitalize">{b.kind}{accs.length ? ` · ${accs.length} account${accs.length > 1 ? "s" : ""}` : ""}</span>
          </span>
        </div>
        {accs.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2 sm:pl-11">
            {accs.map((a) => {
              const s = statusChip[a.status];
              return (
                <span key={a.id} className="inline-flex max-w-full min-w-0 flex-wrap items-center gap-1.5 rounded-lg border bg-card py-1 pr-2 pl-1 text-xs">
                  <ChannelIcon channel={a.channel} size="sm" />
                  <span className="max-w-40 min-w-0 truncate">{a.handle}</span>
                  <span className="text-muted-foreground">{a.followers ? formatCompact(a.followers) : "—"}</span>
                  <span className={cn("inline-flex items-center gap-1 rounded px-1 py-px text-[10px] font-medium", s.className)}><s.icon className="size-3" aria-hidden />{s.label}</span>
                </span>
              );
            })}
          </div>
        )}
      </li>
      {childrenOf(id).map((c) => <BrandRow key={c.id} id={c.id} depth={depth + 1} />)}
    </>
  );
}

export function BrandsPreview() {
  const { brandId } = useWorkspace();
  return <ul className="divide-y rounded-lg border"><BrandRow id={brandId} depth={0} /></ul>;
}

/* ---------------- AI Studio ---------------- */

const ideas = [
  "Write three Facebook captions for our flu shot walk-in hours",
  "Turn this news release into a LinkedIn post",
  "Suggest a week of posts for Heart Month",
  "Rewrite this caption in a warmer, plain-language tone",
];

export function AiStudioPreview() {
  const { brand } = useWorkspace();
  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-gradient-to-br from-lavender/70 to-card p-5">
        <p className="flex items-center gap-2 text-sm font-semibold"><Lightbulb className="size-4 text-violet" aria-hidden /> Try asking (preview only)</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ideas.map((i) => (
            <button key={i} type="button" onClick={() => toast.info("AI Studio isn't connected yet", { description: "Brand-aware writing help arrives in Prompt 11. No AI requests are made in this prototype." })} className="rounded-full border bg-card px-3 py-1.5 text-left text-xs hover:border-violet/50 hover:bg-lavender/50">
              {i}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-xl border p-5">
        <h3 className="text-sm font-semibold">Brand voice for {brand.name}</h3>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="text-xs text-muted-foreground">Tone</dt><dd>Warm, clear, reassuring</dd></div>
          <div><dt className="text-xs text-muted-foreground">Avoid</dt><dd>Medical claims, patient details, jargon</dd></div>
          <div><dt className="text-xs text-muted-foreground">Always</dt><dd>Plain language and a clear next step</dd></div>
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">Placeholder guidelines. Real brand kits are set up in Brands &amp; Accounts (Prompt 02).</p>
      </div>
    </div>
  );
}

/* ---------------- Settings ---------------- */

export function SettingsPreview() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-sm">
        <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-2 font-medium">Team member</th><th className="py-2 font-medium">Role</th><th className="py-2 font-medium">Brand access</th></tr></thead>
        <tbody className="divide-y">
          {users.map((u) => (
            <tr key={u.id}>
              <td className="py-2.5"><span className="flex items-center gap-2.5"><UserAvatar user={u} /><span><span className="block font-medium">{u.name}</span><span className="block text-xs text-muted-foreground">{u.title}</span></span></span></td>
              <td className="py-2.5 capitalize">{u.role}</td>
              <td className="py-2.5 text-muted-foreground">{u.brandIds.length ? u.brandIds.map((b) => brandById[b].name).join(", ") : "All brands"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Help ---------------- */

export function HelpPreview() {
  const shortcuts = [["⌘ K / Ctrl K", "Search posts, campaigns, assets and pages"], ["⌘ B / Ctrl B", "Collapse or expand the sidebar"], ["Esc", "Close dialogs and menus"]];
  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-sm font-semibold">Keyboard shortcuts</h3>
        <ul className="divide-y rounded-lg border">
          {shortcuts.map(([k, v]) => (
            <li key={k} className="flex items-center justify-between gap-3 p-3 text-sm"><span>{v}</span><kbd className="rounded border bg-secondary px-1.5 py-0.5 font-mono text-xs">{k}</kbd></li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold">About this prototype</h3>
        <ul className="space-y-1.5 text-sm text-muted-foreground">
          <li>All brands, accounts, posts and numbers are demo data. No real social accounts are connected.</li>
          <li>Drafts you save are stored only in this browser.</li>
          <li>Nothing is ever published to Facebook, Instagram or LinkedIn.</li>
        </ul>
      </div>
      <p className="text-xs text-muted-foreground">Channel limits used for checks: {Object.values(channelMeta).map((m) => `${m.label} ${m.captionLimit.toLocaleString()}`).join(" · ")} characters.</p>
    </div>
  );
}
