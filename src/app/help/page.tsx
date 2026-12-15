import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { HelpPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "Help & Support" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/help"
      prompt="13"
      phase="QA & Developer Handoff"
      previewTitle="Getting around"
      capabilities={[
        "Guides for each workflow",
        "Shortcut reference",
        "Release notes",
        "Contact the marketing ops team",
      ]}
    >
      <HelpPreview />
    </ModulePlaceholder>
  );
}
