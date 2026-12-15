"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, CalendarClock, Copy, FilePen, Send, Trash2 } from "lucide-react";
import type { ContentItem } from "@/types";
import { contentStore, useContentItems } from "@/lib/content/store";
import { displayTitle, formatInZone } from "@/lib/content";
import { useAccounts, useBrandIndex } from "@/lib/org";
import { useWorkspace } from "@/lib/workspace";
import { formatAgo } from "@/lib/format";
import { ChannelStack } from "@/components/shared/channel-icon";
import { PostThumb } from "@/components/shared/post-thumb";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

/** Drafts in the current workspace, plus any whose brand is no longer available (never hidden). */
export function useScopedDrafts() {
  const items = useContentItems();
  const { scope } = useWorkspace();
  const index = useBrandIndex();
  return useMemo(() => {
    const set = new Set(scope);
    return items.filter((i) => set.has(i.brandId) || !index[i.brandId]);
  }, [items, scope, index]);
}

export function DraftsList({ limit }: { limit?: number }) {
  const router = useRouter();
  const drafts = useScopedDrafts();
  const index = useBrandIndex();
  const accounts = useAccounts({ includeArchived: true });
  const accountById = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);
  const [del, setDel] = useState<ContentItem | null>(null);
  const shown = limit ? drafts.slice(0, limit) : drafts;

  if (!drafts.length) {
    return <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No drafts yet. Posts you create in Content Studio are saved here automatically.</p>;
  }

  return (
    <>
      <ul className="divide-y rounded-lg border">
        {shown.map((d) => {
          const brand = index[d.brandId];
          const platforms = [...new Set(d.accountIds.map((id) => accountById.get(id)?.channel).filter((c): c is NonNullable<typeof c> => !!c))];
          const missing = d.accountIds.filter((id) => !accountById.get(id) || accountById.get(id)!.archived).length;
          const problem = !brand ? "Brand unavailable" : brand.status === "archived" ? "Brand archived" : missing ? `${missing} account${missing === 1 ? "" : "s"} unavailable` : null;
          const title = displayTitle(d);
          return (
            <li key={d.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
              <PostThumb mediaIds={d.media.map((m) => m.assetId)} className="size-11 rounded-md" sizes="44px" />
              <span className="min-w-0 flex-1 basis-40">
                <Link href={`/create?draft=${d.id}`} className="block truncate text-sm font-medium hover:underline" title={title}>{title}</Link>
                <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                  <span className="truncate">{brand?.name ?? "Unavailable brand"}</span>
                  <span>· edited {formatAgo(d.updatedAt)}</span>
                </span>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {problem && <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-1.5 text-[10px] font-semibold text-amber-ink" title="Open the draft to resolve. Content is kept."><AlertTriangle className="size-3" aria-hidden />{problem}</span>}
                  {d.review && <span className="inline-flex items-center gap-1 rounded-full bg-lavender px-1.5 text-[10px] font-semibold text-violet-ink"><Send className="size-2.5" aria-hidden />Review prepared</span>}
                  {d.planned && <span className="inline-flex items-center gap-1 rounded-full bg-sky-soft px-1.5 text-[10px] font-semibold text-sky-ink"><CalendarClock className="size-2.5" aria-hidden />Planned {formatInZone(d.planned.at, d.planned.timeZone, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>}
                </span>
              </span>
              {platforms.length > 0 && <ChannelStack channels={platforms} />}
              <span className="flex shrink-0 items-center">
                <Button asChild size="icon-sm" variant="ghost" aria-label={`Edit ${title}`}><Link href={`/create?draft=${d.id}`}><FilePen /></Link></Button>
                <Button size="icon-sm" variant="ghost" aria-label={`Duplicate ${title}`} onClick={() => { const c = contentStore.duplicate(d.id); if (c) toast.success("Draft duplicated", { action: { label: "Open", onClick: () => router.push(`/create?draft=${c.id}`) } }); }}><Copy /></Button>
                <Button size="icon-sm" variant="ghost" aria-label={`Delete ${title}`} onClick={() => setDel(d)}><Trash2 /></Button>
              </span>
            </li>
          );
        })}
      </ul>
      {limit && drafts.length > limit && <p className="mt-2 text-xs text-muted-foreground">Showing {limit} of {drafts.length} drafts.</p>}
      <AlertDialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{del ? displayTitle(del) : ""}”?</AlertDialogTitle>
            <AlertDialogDescription>The draft and its account-specific versions are removed from this browser. This can&apos;t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep draft</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { if (del) { contentStore.remove(del.id); toast("Draft deleted"); } setDel(null); }}>Delete draft</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
