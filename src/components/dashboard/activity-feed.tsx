"use client";

import Link from "next/link";
import type { BrandId } from "@/types";
import { useBrandLookup } from "@/lib/org";
import { activity } from "@/data/notifications";
import { userById } from "@/data/users";
import { formatAgo } from "@/lib/format";
import { UserAvatar } from "@/components/shared/user-avatar";

export function ActivityFeed({ scope }: { scope: BrandId[] }) {
  const brandOf = useBrandLookup();
  const items = activity.filter((a) => scope.includes(a.brandId)).slice(0, 6);
  return (
    <section className="surface p-5" aria-labelledby="activity-title">
      <h2 id="activity-title" className="font-semibold text-ink">Recent team activity</h2>
      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No recent activity for this brand.</p>
      ) : (
        <ol className="mt-3 flex flex-col gap-3.5">
          {items.map((a) => {
            const user = userById[a.userId];
            return (
              <li key={a.id} className="flex gap-3">
                <UserAvatar user={user} className="size-8" />
                <div className="min-w-0 text-sm leading-snug">
                  <p className="text-ink/90">
                    <span className="font-semibold text-ink">{user.name}</span> {a.action}{" "}
                    <Link href={a.href} className="font-medium text-violet-ink hover:underline">{a.target}</Link>
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{brandOf(a.brandId).shortName} · {formatAgo(a.createdAt)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
