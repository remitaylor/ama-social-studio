import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Analytics" };

export default function Page() {
  return (
    <ComingSoon
      title={"Analytics"}
      description={"Followers, reach, engagement and clicks across every brand and platform."}
      icon={BarChart3}
      phase={2}
      spec={[
        "Totals with change vs previous period: followers, reach, impressions, engagement, link clicks.",
        "Audience growth over time, by platform and brand.",
        "Top posts ranked by engagement rate.",
        "Audience breakdown (age, location) where the platform API allows.",
        "Filter by brand, platform, campaign and date range.",
        "Export CSV."
      ]}
    />
  );
}
