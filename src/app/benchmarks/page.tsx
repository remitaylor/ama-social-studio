import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Benchmarks" };

export default function Page() {
  return (
    <ComingSoon
      title={"Benchmarks"}
      description={"How AMA brands compare with each other and with peer healthcare groups."}
      icon={Trophy}
      phase={2}
      spec={[
        "Compare brands side by side (engagement rate, growth, posting cadence).",
        "Track a list of peer/competitor public pages.",
        "Goals per brand with progress."
      ]}
    />
  );
}
