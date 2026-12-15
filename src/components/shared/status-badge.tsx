import type { PostStatus } from "@/types";
import { statusMeta } from "@/lib/status";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: PostStatus; className?: string }) {
  const m = statusMeta[status];
  return <span className={cn("inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-semibold", m.className, className)}>{m.label}</span>;
}
