import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { AnalyticsPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "Analytics" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/analytics"
      prompt="09"
      phase="Analytics & Reporting"
      previewTitle="Last 30 days"
      capabilities={[
        "Enterprise, brand, channel and post analytics",
        "Period comparisons and benchmarks",
        "Scheduled reports",
        "CSV and PDF exports",
      ]}
    >
      <AnalyticsPreview />
    </ModulePlaceholder>
  );
}
