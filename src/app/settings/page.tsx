import type { Metadata } from "next";
import { Settings } from "lucide-react";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <ComingSoon
      title={"Settings"}
      description={"Team members, roles, brands and approval rules."}
      icon={Settings}
      phase={"foundation"}
      spec={[
        "Users and roles: admin, approver, editor, viewer; per-brand access.",
        "SSO with AMA's identity provider.",
        "Approval rules per brand.",
        "Brand profiles: name, colours, logo, default hashtags.",
        "Audit log."
      ]}
    />
  );
}
