import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Alerts" };

export default function Page() {
  return (
    <ComingSoon
      title={"Alerts"}
      description={"Get told when something needs attention right away."}
      icon={Bell}
      phase={3}
      spec={[
        "Negative sentiment spike, viral post, unanswered message over SLA.",
        "Account disconnected or token expiring.",
        "Delivery by email, in-app and (optional) Teams/Slack."
      ]}
    />
  );
}
