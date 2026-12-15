import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { AssetsPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "Asset Library" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/assets"
      prompt="07"
      phase="Asset Library"
      previewTitle="Approved media"
      capabilities={[
        "Folders, tags and search",
        "Upload with approval status",
        "Usage rights and consent tracking",
        "Brand templates",
      ]}
    >
      <AssetsPreview />
    </ModulePlaceholder>
  );
}
