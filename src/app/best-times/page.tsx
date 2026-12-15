import type { Metadata } from "next";
import { Clock4 } from "lucide-react";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Best times to post" };

export default function Page() {
  return (
    <ComingSoon
      title={"Best times to post"}
      description={"When each audience is most active, by brand and platform."}
      icon={Clock4}
      phase={2}
      spec={[
        "Day-by-hour heatmap of engagement per platform.",
        "Suggested slots surfaced in the composer's scheduler.",
        "Based on the last 90 days of the brand's own posts."
      ]}
    />
  );
}
