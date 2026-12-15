import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { InboxPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "Inbox" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/inbox"
      prompt="10"
      phase="Social Inbox"
      previewTitle="Recent messages"
      capabilities={[
        "Comments and messages from every account",
        "Assign conversations to teammates",
        "Saved replies with brand voice",
        "Escalation for patient-privacy concerns",
      ]}
    >
      <InboxPreview />
    </ModulePlaceholder>
  );
}
