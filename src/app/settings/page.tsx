import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { SettingsPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/settings"
      prompt="12"
      phase="Settings & Permissions"
      previewTitle="Team and roles"
      capabilities={[
        "Users, roles and permissions",
        "Brand-level access controls",
        "Notification preferences",
        "Audit log",
      ]}
    >
      <SettingsPreview />
    </ModulePlaceholder>
  );
}
