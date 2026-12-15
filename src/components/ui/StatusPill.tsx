import type { PostStatus } from "@/lib/mock";
import { colors } from "@/lib/tokens";

export const statusLabel: Record<PostStatus, string> = {
  draft: "Draft",
  review: "In review",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  rejected: "Changes requested",
};

export function StatusPill({ status }: { status: PostStatus }) {
  const c = colors.status[status];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium" style={{ background: `${c}1A`, color: status === "review" ? "#9A6512" : c }}>
      <span className="size-1.5 rounded-full" style={{ background: c }} aria-hidden />
      {statusLabel[status]}
    </span>
  );
}
