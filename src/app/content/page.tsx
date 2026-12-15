import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { ContentPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "Content" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/content"
      prompt="05"
      phase="Content Management"
      previewTitle="Content at a glance"
      capabilities={[
        "Drafts, publishing queue and post history",
        "Filters, bulk actions and search",
        "Full lifecycle from draft to archive",
        "Duplicate and repurpose posts",
      ]}
      actions={
        <Button asChild size="lg">
          <Link href="/create">
            <Plus /> Create post
          </Link>
        </Button>
      }
    >
      <ContentPreview />
    </ModulePlaceholder>
  );
}
