import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { ApprovalsPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "Approvals" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/approvals"
      prompt="06"
      phase="Approvals & Collaboration"
      previewTitle="Review queue"
      capabilities={[
        "Review queues per approver",
        "Inline comments and revision history",
        "Compliance review for clinical content",
        "Approve, request changes or reject",
      ]}
    >
      <ApprovalsPreview />
    </ModulePlaceholder>
  );
}
