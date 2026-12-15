import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  return (
    <ComingSoon
      title={"Reports"}
      description={"Scheduled and shareable reports for leadership and each practice network."}
      icon={FileText}
      phase={2}
      spec={[
        "Monthly report per brand, emailed as PDF to a set list.",
        "Report builder: choose widgets, date range and brands.",
        "Shareable read-only link.",
        "AMA-branded PDF template."
      ]}
    />
  );
}
