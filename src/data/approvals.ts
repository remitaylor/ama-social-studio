import type { Approval } from "@/types";
import { posts } from "./posts";
import { at } from "./demo-clock";

/** One approval request per post waiting on (or sent back by) a reviewer. */
export const approvals: Approval[] = posts
  .filter((p) => p.status === "in_review" || p.status === "changes_requested")
  .map((p, i) => ({
    id: `ap-${p.id}`,
    postId: p.id,
    requestedBy: p.authorId,
    reviewerId: p.brandId === "post-acute-medical" || p.brandId === "missouri-valley" ? "u-marcus" : "u-jordan",
    status: p.status === "changes_requested" ? "changes_requested" : "pending",
    requestedAt: at(-1 - (i % 3), 10 + i),
    dueAt: at(1 + (i % 3), 17),
    note: p.status === "changes_requested" ? "Please use an approved headshot from the asset library and confirm the provider's consent form is on file." : undefined,
  }));
