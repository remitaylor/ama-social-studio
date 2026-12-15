"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { BrandId } from "@/types";
import { useAccounts } from "@/lib/org";
import { accountStatusMeta } from "@/lib/channels";
import { DEMO_TODAY } from "@/data/demo-clock";
import { inboxThreads } from "@/data/notifications";
import { posts } from "@/data/posts";
import { useLocalDrafts } from "@/lib/drafts";
import { cn } from "@/lib/utils";

const WEEK = 7 * 864e5;

export function AttentionPanel({ scope }: { scope: BrandId[] }) {
  const localDrafts = useLocalDrafts().filter((d) => scope.includes(d.brandId));
  const inScope = posts.filter((p) => scope.includes(p.brandId));
  const accounts = useAccounts();
  const now = DEMO_TODAY.getTime();
  const n = (count: number, one: string, many: string) => (count === 1 ? one : many);

  const items = [
    { count: inScope.filter((p) => p.status === "in_review").length, one: "Post awaiting approval", many: "Posts awaiting approval", href: "/approvals", tone: "bg-amber-soft text-amber-ink" },
    { count: inScope.filter((p) => p.status === "changes_requested").length, one: "Post sent back with changes", many: "Posts sent back with changes", href: "/approvals", tone: "bg-coral-soft text-coral-ink" },
    {
      count: inScope.filter((p) => p.status === "draft" && p.scheduledAt && +new Date(p.scheduledAt) - now < WEEK).length + localDrafts.length,
      one: "Draft due this week",
      many: "Drafts due this week",
      href: "/content",
      tone: "bg-lavender text-violet-ink",
    },
    { count: inboxThreads.filter((t) => t.unread && scope.includes(t.brandId)).length, one: "Unread message", many: "Unread messages", href: "/inbox", tone: "bg-sky-soft text-sky-ink" },
    { count: accounts.filter((a) => accountStatusMeta[a.status].attention && scope.includes(a.brandId)).length, one: "Account needs attention", many: "Accounts need attention", href: "/brands?tab=accounts&health=attention", tone: "bg-coral-soft text-coral-ink" },
    { count: inScope.filter((p) => p.status === "failed").length, one: "Post failed to publish", many: "Posts failed to publish", href: "/content", tone: "bg-red-50 text-red-700" },
  ]
    .filter((i) => i.count > 0)
    .map((i) => ({ ...i, label: n(i.count, i.one, i.many) }));

  return (
    <section className="surface p-5" aria-labelledby="attention-title">
      <h2 id="attention-title" className="font-semibold text-ink">Needs your attention</h2>
      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Nothing needs you right now.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-1">
          {items.map((i) => (
            <li key={i.label}>
              <Link href={i.href} className="group flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-secondary/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg text-sm font-bold tabular-nums", i.tone)}>{i.count}</span>
                <span className="flex-1 text-sm text-ink">{i.label}</span>
                <ChevronRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
