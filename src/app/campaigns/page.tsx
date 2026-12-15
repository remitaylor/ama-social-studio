import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { CampaignsPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "Campaigns" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/campaigns"
      prompt="08"
      phase="Campaign Management"
      previewTitle="Active and planned campaigns"
      capabilities={[
        "Campaign briefs, objectives and owners",
        "Timeline across brands",
        "Linked posts and assets",
        "Campaign performance roll-ups",
      ]}
    >
      <CampaignsPreview />
    </ModulePlaceholder>
  );
}
