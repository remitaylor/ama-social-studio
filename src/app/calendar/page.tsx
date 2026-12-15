import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { CalendarPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "Calendar" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/calendar"
      prompt="04"
      phase="Content Calendar"
      previewTitle="Upcoming schedule"
      capabilities={[
        "Month, week and list views",
        "Drag-and-drop rescheduling",
        "Color-coding by brand and status",
        "Filters for brand, channel, campaign and owner",
      ]}
      actions={
        <Button asChild size="lg">
          <Link href="/create">
            <Plus /> Create post
          </Link>
        </Button>
      }
    >
      <CalendarPreview />
    </ModulePlaceholder>
  );
}
