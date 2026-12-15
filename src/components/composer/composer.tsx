"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { BookOpen, CalendarClock, Check, CircleDashed, Copy, FilePlus2, FileText, Loader2, MoreHorizontal, Save, Send, Trash2 } from "lucide-react";
import type { ContentItem, ID } from "@/types";
import { assets as allAssets, assetById } from "@/data/assets";
import { campaigns as allCampaigns } from "@/data/campaigns";
import { currentUser } from "@/data/users";
import { assetsForBrand } from "@/lib/assets";
import { createContent, displayTitle, formatInZone, isMeaningful, readiness } from "@/lib/content";
import { contentStore, useContentItems } from "@/lib/content/store";
import { approvalPrefsFor, guidelinesFor, kitFor, scopeOf, teamFor, useAccounts, useBrandIndex, useBrandLookup, useBrands, useOrg, usePostableBrands } from "@/lib/org";
import { useWorkspace } from "@/lib/workspace";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { statusMeta } from "@/lib/status";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ComposerContext, type ComposerValue, type EditorTab } from "./composer-context";
import { PublishTo } from "./publish-to";
import { CaptionEditor } from "./caption-editor";
import { OrganizePanel } from "./organize-panel";
import { PreviewPanel } from "./social-preview";
import { ReadinessPanel } from "./readiness-panel";
import { BrandGuide } from "./brand-guide";
import { ReviewDialog, ScheduleDialog } from "./prep-dialogs";

const AUTOSAVE_MS = 900;
/** Everything that counts as an edit (updatedAt is set by the save itself). */
const editKey = (i: ContentItem) => JSON.stringify({ ...i, updatedAt: undefined });

/**
 * Entry point for /create and /create?draft=<id>.
 * A "session" is one editing context. Autosave rewrites the URL to ?draft=<id> without starting
 * a new session, so the same record is updated instead of duplicated.
 */
export function Composer() {
  const params = useSearchParams();
  const param = params.get("draft");
  const hydrated = useHydrated();
  const items = useContentItems();
  const [session, setSession] = useState<{ param: string | null; id: string | null; nonce: number }>({ param, id: param, nonce: 0 });
  // A different draft (or a fresh /create) was opened: start a new session.
  // When the URL catches up with our own autosave (?draft=<our id>), just record it.
  if (param !== session.param) {
    if (param !== null && param === session.id) setSession({ ...session, param });
    else setSession({ param, id: param, nonce: session.nonce + 1 });
  }

  const onPersisted = useCallback((id: ID) => {
    // Only the id changes here; `param` follows once the URL update is visible to useSearchParams.
    setSession((s) => ({ ...s, id }));
    window.history.replaceState(null, "", `/create?draft=${encodeURIComponent(id)}`);
  }, []);

  if (!hydrated) return <div className="h-[70vh] animate-pulse rounded-xl bg-secondary/60" aria-busy="true" aria-label="Loading Content Studio" />;
  const stored = session.id ? items.find((i) => i.id === session.id) : undefined;
  if (session.id && !stored) {
    return (
      <div className="surface mx-auto mt-10 max-w-lg p-8 text-center">
        <FileText className="mx-auto size-8 text-muted-foreground" aria-hidden />
        <h1 className="mt-3 text-lg font-semibold">Draft not found</h1>
        <p className="mt-1 text-sm text-muted-foreground">It may have been deleted, or it was saved in a different browser. Drafts are stored in this browser only.</p>
        <div className="mt-5 flex justify-center gap-2">
          <Button asChild variant="outline"><Link href="/content">Go to Content</Link></Button>
          <Button asChild><Link href="/create">Create a new post</Link></Button>
        </div>
      </div>
    );
  }
  return <Studio key={session.nonce} initial={stored} brandParam={params.get("brand")} onPersisted={onPersisted} />;
}

function Studio({ initial, brandParam, onPersisted }: { initial?: ContentItem; brandParam: string | null; onPersisted: (id: ID) => void }) {
  const router = useRouter();
  const org = useOrg();
  const brands = useBrands();
  const index = useBrandIndex();
  const brandOf = useBrandLookup();
  const postable = usePostableBrands();
  const allAccounts = useAccounts({ includeArchived: true });
  const { brandId: workspaceBrand } = useWorkspace();

  const [item, setItem] = useState<ContentItem>(() => {
    if (initial) return initial;
    // Start in the brand the user came from (?brand=), else their workspace brand, else the first postable brand.
    const start = postable.find((b) => b.id === brandParam)?.id ?? postable.find((b) => b.id === workspaceBrand)?.id ?? postable[0]?.id ?? "ama-corporate";
    return createContent({ brandId: start, userId: currentUser.id, now: new Date().toISOString() });
  });
  const [savedKey, setSavedKey] = useState(() => editKey(item));
  const [savedAt, setSavedAt] = useState<string | undefined>(initial?.updatedAt);
  const [persisted, setPersisted] = useState(!!initial);
  const persistedRef = useRef(!!initial);
  const [tab, setTab] = useState<EditorTab>("master");
  const [previewAccountId, setPreviewAccountId] = useState<ID | undefined>();
  const [view, setView] = useState<"editor" | "preview">("editor");
  const [guideOpen, setGuideOpen] = useState(false);
  const [dialog, setDialog] = useState<null | "review" | "schedule" | "delete">(null);
  const insertRef = useRef<((text: string) => void) | null>(null);

  const update = useCallback((fn: (i: ContentItem) => ContentItem) => setItem((i) => fn(i)), []);

  /* ---------- Autosave ---------- */
  const currentKey = useMemo(() => editKey(item), [item]);
  const dirty = currentKey !== savedKey;
  const shouldSave = dirty && (persisted || isMeaningful(item));
  const latest = useRef({ item, shouldSave, deleted: false });
  useEffect(() => {
    latest.current = { ...latest.current, item, shouldSave };
  }, [item, shouldSave]);

  const persist = useCallback(() => {
    const now = new Date().toISOString();
    const next = { ...latest.current.item, updatedAt: now };
    contentStore.save(next);
    latest.current.shouldSave = false;
    setSavedKey(editKey(next));
    setSavedAt(now);
    if (!persistedRef.current) {
      persistedRef.current = true;
      setPersisted(true);
      onPersisted(next.id);
    }
    return next;
  }, [onPersisted]);

  useEffect(() => {
    if (!shouldSave) return;
    const t = setTimeout(persist, AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [shouldSave, currentKey, persist]);

  // Never lose edits: save on unmount (in-app navigation) and warn on tab close/reload.
  useEffect(() => {
    const ref = latest;
    return () => {
      const { item: it, shouldSave: pending, deleted } = ref.current;
      if (pending && !deleted) contentStore.save({ ...it, updatedAt: new Date().toISOString() });
    };
  }, []);
  useEffect(() => {
    if (!shouldSave) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [shouldSave]);

  /* ---------- Shared brand context ---------- */
  const brand = brandOf(item.brandId);
  const brandUnavailable = !index[item.brandId];
  const accountById = useMemo(() => new Map(allAccounts.map((a) => [a.id, a])), [allAccounts]);
  const brandAccounts = useMemo(() => allAccounts.filter((a) => a.brandId === item.brandId && !a.archived), [allAccounts, item.brandId]);
  const guidelines = useMemo(() => guidelinesFor(org, brand), [org, brand]);
  const kit = useMemo(() => kitFor(org, brand), [org, brand]);
  const prefs = useMemo(() => approvalPrefsFor(org, brand), [org, brand]);
  const team = useMemo(() => teamFor(org, brand), [org, brand]);
  const campaigns = useMemo(() => allCampaigns.filter((c) => c.status !== "completed" && c.brandIds.some((b) => scopeOf(brands, b).includes(item.brandId))), [brands, item.brandId]);
  const available = useMemo(() => assetsForBrand(allAssets, brands, item.brandId, kit.imageryAssetIds), [brands, item.brandId, kit.imageryAssetIds]);
  const checksFor = useCallback<ComposerValue["checksFor"]>(
    (purpose, it) => readiness(it ?? item, { brand: brandUnavailable ? undefined : brand, accounts: allAccounts, assets: assetById, guidelines, approvalPrefs: prefs, team, now: new Date(), purpose }),
    [item, brand, brandUnavailable, allAccounts, guidelines, prefs, team],
  );
  const checks = useMemo(() => checksFor("review"), [checksFor]);

  const value: ComposerValue = {
    item, update, brand, brandUnavailable, allAccounts, accountById, brandAccounts, guidelines, kit, prefs, team, campaigns, available,
    tab, setTab, previewAccountId, setPreviewAccountId, checks, checksFor, insertRef,
  };

  /* ---------- Actions ---------- */
  function saveNow() {
    if (!isMeaningful(item) && !persisted) return toast.error("Nothing to save yet", { description: "Add a caption, media, an account or a title first." });
    persist();
    toast.success("Draft saved", { description: "Saved in this browser. Find it under Content.", action: { label: "View", onClick: () => router.push("/content") } });
  }

  function duplicate() {
    if (!persisted || dirty) persist();
    const copy = contentStore.duplicate(item.id);
    if (copy) {
      toast.success("Draft duplicated", { description: `Now editing “${displayTitle(copy)}”.` });
      router.push(`/create?draft=${copy.id}`);
    }
  }

  function remove() {
    latest.current.deleted = true;
    contentStore.remove(item.id);
    toast("Draft deleted");
    router.push("/content");
  }

  const blocking = checks.filter((c) => c.level === "blocking").length;
  const status = statusMeta[item.status];

  return (
    <ComposerContext.Provider value={value}>
      <header className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{persisted ? "Edit post" : "Create post"}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
            <span className={cn("inline-flex h-6 items-center rounded-full px-2 font-semibold", status.className)}>{status.label}</span>
            {item.review && <span className="inline-flex h-6 items-center gap-1 rounded-full bg-lavender px-2 font-semibold text-violet-ink"><Send className="size-3" aria-hidden />Review prepared</span>}
            {item.planned && (
              <button type="button" onClick={() => setDialog("schedule")} className="inline-flex h-6 items-center gap-1 rounded-full bg-sky-soft px-2 font-semibold text-sky-ink hover:underline" title="Planned time, not a scheduled job">
                <CalendarClock className="size-3" aria-hidden />Planned {formatInZone(item.planned.at, item.planned.timeZone, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
              </button>
            )}
            <SaveState saving={shouldSave} persisted={persisted} savedAt={savedAt} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="lg" onClick={() => setGuideOpen(true)} aria-label="Brand guide"><BookOpen /><span className="hidden sm:inline">Brand guide</span></Button>
          <Button variant="outline" size="lg" onClick={saveNow}><Save /> Save draft</Button>
          <Button variant="outline" size="lg" className="hidden sm:inline-flex" onClick={() => setDialog("review")}><Send /> Submit for review</Button>
          <Button size="lg" onClick={() => setDialog("schedule")}><CalendarClock /> Schedule</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" size="icon-lg" aria-label="More actions"><MoreHorizontal /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem className="sm:hidden" onSelect={() => setDialog("review")}><Send /> Submit for review</DropdownMenuItem>
              <DropdownMenuItem onSelect={duplicate} disabled={!persisted && !isMeaningful(item)}><Copy /> Duplicate draft</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => router.push("/create")}><FilePlus2 /> New post</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => router.push("/content")}><FileText /> All drafts</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" disabled={!persisted} onSelect={() => setDialog("delete")}><Trash2 /> Delete draft…</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Editor / Preview switch below lg */}
      <div className="sticky top-14 z-20 -mx-4 mb-4 bg-background/95 px-4 py-2 backdrop-blur lg:hidden" role="tablist" aria-label="Composer view">
        <div className="grid grid-cols-2 rounded-lg bg-secondary p-1">
          {(["editor", "preview"] as const).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn("rounded-md py-1.5 text-sm font-medium capitalize outline-none focus-visible:ring-2 focus-visible:ring-ring", view === v ? "bg-card text-ink shadow-sm" : "text-muted-foreground")}>
              {v === "preview" ? <>Preview{blocking > 0 && <span className="ml-1.5 rounded-full bg-red-50 px-1.5 text-[11px] text-red-700">{blocking}</span>}</> : "Editor"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(340px,2fr)] xl:gap-6">
        <div className={cn("flex min-w-0 flex-col gap-5", view === "preview" && "hidden lg:flex")}>
          <PublishTo />
          <CaptionEditor />
          <OrganizePanel />
        </div>
        <aside className={cn("flex min-w-0 flex-col gap-5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:pb-2", view === "editor" && "hidden lg:flex")} aria-label="Preview and readiness">
          <PreviewPanel />
          <ReadinessPanel />
        </aside>
      </div>

      <BrandGuide open={guideOpen} onOpenChange={setGuideOpen} />
      {dialog === "review" && <ReviewDialog open onOpenChange={(o) => !o && setDialog(null)} />}
      {dialog === "schedule" && <ScheduleDialog open onOpenChange={(o) => !o && setDialog(null)} />}
      <AlertDialog open={dialog === "delete"} onOpenChange={(o) => !o && setDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{displayTitle(item)}”?</AlertDialogTitle>
            <AlertDialogDescription>The draft and every account-specific version are removed from this browser. This can&apos;t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep draft</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={remove}>Delete draft</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ComposerContext.Provider>
  );
}

function SaveState({ saving, persisted, savedAt }: { saving: boolean; persisted: boolean; savedAt?: string }) {
  if (saving) return <span className="inline-flex items-center gap-1 text-muted-foreground" aria-live="polite"><Loader2 className="size-3 animate-spin" aria-hidden />Saving…</span>;
  if (!persisted) return <span className="inline-flex items-center gap-1 text-muted-foreground"><CircleDashed className="size-3" aria-hidden />Not saved yet · autosaves as you work</span>;
  return (
    <span className="inline-flex items-center gap-1 text-muted-foreground" aria-live="polite" title={savedAt ? new Date(savedAt).toLocaleString("en-US") : undefined}>
      <Check className="size-3 text-mint-ink" aria-hidden />Saved in this browser{savedAt && ` · ${new Date(savedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`}
    </span>
  );
}
