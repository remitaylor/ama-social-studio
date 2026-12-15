import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { BrandsPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "Brands & Accounts" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/brands"
      prompt="02"
      phase="Brands & Accounts"
      previewTitle="Brand structure and accounts"
      capabilities={[
        "Brand profiles and brand kits",
        "Connect and reconnect social accounts",
        "Workspace and network management",
        "Per-brand posting defaults",
      ]}
    >
      <BrandsPreview />
    </ModulePlaceholder>
  );
}
