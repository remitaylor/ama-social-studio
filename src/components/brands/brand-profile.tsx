"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, CalendarDays, CheckCircle2, ExternalLink, Globe, Link2, Pencil, PenSquare, RotateCcw, SearchX, Target } from "lucide-react";
import { toast } from "sonner";
import type { Brand } from "@/types";
import { activity } from "@/data/notifications";
import { posts } from "@/data/posts";
import { userById } from "@/data/users";
import { DEMO_TODAY } from "@/data/demo-clock";
import { getKpis } from "@/lib/analytics";
import { accountHealth, ancestorsOf, childrenOf, kindLabel, org, scopeOf, useAccounts, useBrandIndex, useBrands } from "@/lib/org";
import { formatAgo, formatCompact, formatNumber, formatPercent, formatWhen } from "@/lib/format";
import { platformMeta } from "@/lib/channels";
import { useWorkspace } from "@/lib/workspace";
import { useLocalDrafts } from "@/lib/drafts";
import { displayTitle } from "@/lib/content";
import { useHydrated } from "@/lib/use-hydrated";
import { BrandAvatar } from "@/components/shared/brand-avatar";
import { ChannelIcon, ChannelStack } from "@/components/shared/channel-icon";
import { DemoBadge } from "@/components/shared/demo-badge";
import { PostThumb } from "@/components/shared/post-thumb";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AccountsInventory } from "./accounts-inventory";
import { AccountStatusBadge, BrandStatusBadge, EmptyState, HealthIndicator, KindBadge, useQueryState } from "./bits";
import { BrandActionsMenu } from "./brand-card";
import { BrandDialogs } from "./brand-dialogs";
import { openDialog } from "./dialog-state";
import { BrandKitTab } from "./profile-kit";
import { GuidelinesTab } from "./profile-guidelines";
import { TeamTab } from "./profile-team";
import { SettingsTab } from "./profile-settings";

const TABS = [
  { value: "overview", label: "Overview" },
  { value: "accounts", label: "Social accounts" },
  { value: "kit", label: "Brand kit" },
  { value: "guidelines", label: "Content guidelines" },
  { value: "team", label: "Team & approvals" },
  { value: "settings", label: "Settings" },
];

export function BrandProfile({ brandId }: { brandId: string }) {
  const index = useBrandIndex();
  const brand = index[brandId];
  const [tab, setTab] = useQueryState("tab", "overview");
  const hydrated = useHydrated();

  if (!brand && !hydrated) return <div className="h-64 animate-pulse rounded-xl bg-secondary/60" aria-busy="true" aria-label="Loading brand" />;
  if (!brand) {
    return (
      <EmptyState
        icon={SearchX}
        title="Brand not found"
        body="It may have been created in another browser, or the brand demo data was reset."
        action={<Button asChild><Link href="/brands">Back to Brands &amp; Accounts</Link></Button>}
        className="mt-10 bg-card"
      />
    );
  }

  return (
    <>
      <ProfileHeader brand={brand} onEdit={() => setTab("settings")} />
      <Tabs value={TABS.some((t) => t.value === tab) ? tab : "overview"} onValueChange={setTab} className="mt-5">
        <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <TabsList className="w-max">
            {TABS.map((t) => <TabsTrigger key={t.value} value={t.value} className="px-3">{t.label}</TabsTrigger>)}
          </TabsList>
        </div>
        <TabsContent value="overview" className="mt-4"><OverviewTab brand={brand} onTab={setTab} /></TabsContent>
        <TabsContent value="accounts" className="mt-4"><AccountsInventory brandId={brand.id} /></TabsContent>
        <TabsContent value="kit" className="mt-4"><BrandKitTab brand={brand} /></TabsContent>
        <TabsContent value="guidelines" className="mt-4"><GuidelinesTab brand={brand} /></TabsContent>
        <TabsContent value="team" className="mt-4"><TeamTab brand={brand} /></TabsContent>
        <TabsContent value="settings" className="mt-4"><SettingsTab brand={brand} /></TabsContent>
      </Tabs>
      <BrandDialogs />
    </>
  );
}

function ProfileHeader({ brand, onEdit }: { brand: Brand; onEdit: () => void }) {
  const index = useBrandIndex();
  const accounts = useAccounts().filter((a) => a.brandId === brand.id);
  const h = accountHealth(accounts);
  const trail = ancestorsOf(index, brand.id);
  const { brandId, setBrandId } = useWorkspace();
  const root = brand.kind === "enterprise";

  return (
    <section className="surface overflow-hidden">
      <div className="h-20 sm:h-24" style={{ background: `linear-gradient(120deg, ${brand.color} 0%, ${brand.color}cc 45%, ${brand.secondaryColor ?? "#EEE9FC"} 130%)` }} aria-hidden />
      <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end">
        <div className="-mt-9 shrink-0 rounded-2xl bg-card p-1 shadow-[var(--shadow-card)] sm:-mt-11">
          {root ? (
            <span className="grid size-16 place-items-center rounded-xl bg-ink text-white sm:size-20"><Building2 className="size-7" aria-hidden /></span>
          ) : (
            <BrandAvatar brand={brand} className="size-16 rounded-xl text-xl sm:size-20 sm:text-2xl" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          {trail.length > 0 && (
            <p className="truncate text-xs text-muted-foreground">
              {trail.map((a, i) => (
                <span key={a.id}>{i > 0 && " › "}<Link href={`/brands/${a.id}`} className="hover:text-ink hover:underline">{a.kind === "enterprise" ? "AMA Enterprise" : a.name}</Link></span>
              ))}
            </p>
          )}
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight break-words text-ink sm:text-[28px]">{brand.name}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <KindBadge kind={brand.kind} />
            <BrandStatusBadge status={brand.status} />
            {!root && <HealthIndicator health={h.health} detail={h.total ? `${h.healthy} of ${h.total} connected` : undefined} />}
            {brand.website && (
              <a href={brand.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-violet-ink hover:underline">
                <Globe className="size-3.5" aria-hidden />{brand.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}<ExternalLink className="size-3" aria-hidden />
              </a>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {brand.status === "archived" ? (
            <Button variant="outline" onClick={() => { const r = org.restoreBrand(brand.id); if (r.ok) toast.success(`${brand.name} restored`); else toast.error("Can't restore yet", { description: r.error }); }}><RotateCcw /> Restore</Button>
          ) : brandId !== brand.id ? (
            <Button variant="outline" onClick={() => { setBrandId(brand.id); toast.success(`Working in ${root ? "all AMA brands" : brand.name}`); }}><Target /> Set as workspace</Button>
          ) : (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-lavender px-2.5 text-xs font-semibold text-violet-ink"><CheckCircle2 className="size-3.5" aria-hidden /> Current workspace</span>
          )}
          <Button onClick={onEdit}><Pencil /> Edit brand</Button>
          <BrandActionsMenu brand={brand} />
        </div>
      </div>
      {brand.status === "archived" && (
        <p className="border-t bg-secondary/60 px-5 py-2.5 text-xs text-muted-foreground">Archived {brand.archivedAt ? formatAgo(brand.archivedAt) : ""}. It&apos;s hidden from the composer and brand pickers; its history is preserved.</p>
      )}
    </section>
  );
}

function OverviewTab({ brand, onTab }: { brand: Brand; onTab: (t: string) => void }) {
  const router = useRouter();
  const brands = useBrands();
  const index = useBrandIndex();
  const accounts = useAccounts();
  const drafts = useLocalDrafts();
  const { setBrandId } = useWorkspace();
  const scope = useMemo(() => scopeOf(brands, brand.id), [brands, brand.id]);
  const scopeSet = useMemo(() => new Set(scope), [scope]);
  const kids = childrenOf(brands, brand.id);
  const own = accounts.filter((a) => a.brandId === brand.id);
  const kpis = useMemo(() => getKpis(scope, "30d"), [scope]);
  const hasData = kpis.some((k) => k.value > 0);
  const now = DEMO_TODAY.getTime();
  const inScope = posts.filter((p) => scopeSet.has(p.brandId));
  const upcoming = inScope.filter((p) => p.scheduledAt && +new Date(p.scheduledAt) >= now && ["scheduled", "approved", "publishing"].includes(p.status)).sort((a, b) => a.scheduledAt!.localeCompare(b.scheduledAt!)).slice(0, 4);
  const awaiting = inScope.filter((p) => p.status === "in_review" || p.status === "changes_requested");
  const recent = activity.filter((a) => scopeSet.has(a.brandId)).slice(0, 5);
  const localDrafts = drafts.filter((d) => scopeSet.has(d.brandId));
  const contact = brand.primaryContactId ? userById[brand.primaryContactId] : undefined;
  const active = brand.status === "active";

  const go = (href: string) => { setBrandId(brand.id); router.push(href); };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-5 xl:col-span-2">
        <section className="surface p-5">
          <h2 className="font-semibold">About</h2>
          <p className="mt-2 text-sm text-ink/90">{brand.description || <span className="text-muted-foreground">No description yet. Add one in Settings.</span>}</p>
          <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <Info label="Brand type" value={kindLabel[brand.kind]} />
            <Info label="Parent organization" value={brand.parentId ? <Link className="text-violet-ink hover:underline" href={`/brands/${brand.parentId}`}>{index[brand.parentId]?.kind === "enterprise" ? "AMA Enterprise" : index[brand.parentId]?.name}</Link> : "Top of the hierarchy"} />
            <Info label="Legal entity" value={brand.legalEntity ?? "—"} />
            <Info label="Primary contact" value={contact ? <span className="flex items-center gap-1.5"><UserAvatar user={contact} className="size-5 text-[9px]" />{contact.name}</span> : "Not assigned"} />
            <Info label="Default time zone" value={brand.timeZone.replace("America/", "").replace("_", " ")} />
            <Info label="Sub-brands" value={kids.length ? `${kids.length}` : "None"} />
          </dl>
          {kids.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {kids.map((k) => (
                <Link key={k.id} href={`/brands/${k.id}`} className="inline-flex max-w-full items-center gap-2 rounded-lg border bg-card py-1 pr-2.5 pl-1 text-xs font-medium hover:border-violet/40 hover:bg-lavender/40">
                  <BrandAvatar brand={k} className="size-6 rounded-md text-[9px]" /><span className="truncate">{k.name}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="surface p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Upcoming scheduled content</h2>
            <Button variant="link" size="sm" className="h-auto p-0" onClick={() => go("/calendar")}>View calendar <ArrowRight /></Button>
          </div>
          {upcoming.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground">Nothing scheduled{kids.length ? " for this brand or its sub-brands" : ""}.</p>
          ) : (
            <ul className="mt-3 divide-y">
              {upcoming.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <PostThumb mediaIds={p.mediaIds} className="size-10 rounded-md" sizes="40px" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{p.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{index[p.brandId]?.name} · {formatWhen(p.scheduledAt!)}</span>
                  </span>
                  <ChannelStack channels={p.variants.map((v) => v.channel)} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          <section className="surface p-5">
            <h2 className="font-semibold">Awaiting approval</h2>
            {awaiting.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No content waiting on review.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {awaiting.map((p) => (
                  <li key={p.id} className="flex items-center gap-2.5">
                    <span className="min-w-0 flex-1 truncate text-sm">{p.title}</span>
                    <StatusBadge status={p.status} />
                  </li>
                ))}
              </ul>
            )}
            {awaiting.length > 0 && <Link href="/approvals" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet-ink hover:underline">Open approvals <ArrowRight className="size-3.5" aria-hidden /></Link>}
          </section>
          <section className="surface p-5">
            <h2 className="font-semibold">Recent brand activity</h2>
            {recent.length === 0 && localDrafts.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No activity yet.</p>
            ) : (
              <ol className="mt-3 space-y-3">
                {localDrafts.slice(0, 2).map((d) => (
                  <li key={d.id} className="text-sm leading-snug"><span className="font-semibold">You</span> saved a draft <Link href={`/create?draft=${d.id}`} className="font-medium text-violet-ink hover:underline">{displayTitle(d)}</Link><span className="block text-xs text-muted-foreground">{formatAgo(d.updatedAt)} · this browser</span></li>
                ))}
                {recent.map((a) => (
                  <li key={a.id} className="text-sm leading-snug"><span className="font-semibold">{userById[a.userId]?.name}</span> {a.action} <Link href={a.href} className="font-medium text-violet-ink hover:underline">{a.target}</Link><span className="block text-xs text-muted-foreground">{formatAgo(a.createdAt)}</span></li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <section className="surface p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Last 30 days</h2>
            <DemoBadge />
          </div>
          {hasData ? (
            <>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                {kpis.map((k) => (
                  <div key={k.key} className="rounded-lg bg-secondary/50 p-3">
                    <dt className="text-xs text-muted-foreground">{k.key === "audience" ? "Followers" : k.label}</dt>
                    <dd className="mt-0.5 text-lg font-bold tabular-nums">{k.format === "percent" ? formatPercent(k.value) : k.format === "compact" ? formatCompact(k.value) : formatNumber(k.value)}</dd>
                  </div>
                ))}
              </dl>
              {kids.length > 0 && <p className="mt-2 text-[11px] text-muted-foreground">Includes {kids.length} sub-brand{kids.length === 1 ? "" : "s"}. Each account is counted once.</p>}
            </>
          ) : (
            <p className="mt-3 rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">No performance data yet. Metrics appear once accounts are connected and active. Nothing is estimated for new brands.</p>
          )}
        </section>

        <section className="surface p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Social accounts</h2>
            <Button variant="link" size="sm" className="h-auto p-0" onClick={() => onTab("accounts")}>Manage <ArrowRight /></Button>
          </div>
          {own.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">{brand.kind === "enterprise" ? "The enterprise has no accounts of its own. Accounts belong to its brands." : "No accounts yet."}</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {own.map((a) => (
                <li key={a.id} className="flex items-center gap-2.5">
                  <ChannelIcon channel={a.channel} size="lg" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{a.handle}</span>
                    <span className="block text-xs text-muted-foreground">{platformMeta[a.channel].label}{a.followers ? ` · ${formatCompact(a.followers)} followers` : ""}</span>
                  </span>
                  <AccountStatusBadge status={a.status} className="max-w-28 truncate sm:max-w-none" />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface p-5">
          <h2 className="font-semibold">Quick actions</h2>
          <div className="mt-3 grid gap-2">
            <Button variant="outline" className="justify-start" disabled={!active || brand.kind === "enterprise"} onClick={() => go(`/create?brand=${brand.id}`)}><PenSquare /> Create a post for this brand</Button>
            <Button variant="outline" className="justify-start" onClick={() => go("/calendar")}><CalendarDays /> View calendar</Button>
            <Button variant="outline" className="justify-start" disabled={!active || brand.kind === "enterprise"} onClick={() => openDialog({ kind: "account", brandId: brand.id })}><Link2 /> Add social account</Button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate font-medium text-ink">{value}</dd>
    </div>
  );
}
