import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { AiStudioPreview } from "@/components/modules/previews";

export const metadata: Metadata = { title: "AI Studio" };

export default function Page() {
  return (
    <ModulePlaceholder
      href="/ai-studio"
      prompt="11"
      phase="AI Studio"
      previewTitle="Ideas and brand voice"
      capabilities={[
        "Brand-aware caption drafts",
        "Campaign ideation",
        "Tone and plain-language rewrites",
        "Guardrails for healthcare content",
      ]}
    >
      <AiStudioPreview />
    </ModulePlaceholder>
  );
}
