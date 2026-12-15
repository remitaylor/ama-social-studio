import type { Metadata } from "next";
import { Inbox } from "lucide-react";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Unified inbox" };

export default function Page() {
  return (
    <ComingSoon
      title={"Unified inbox"}
      description={"Comments, messages and mentions from every account in one queue."}
      icon={Inbox}
      phase={3}
      spec={[
        "One stream across Facebook, Instagram, LinkedIn, X, TikTok and YouTube.",
        "Assign, tag, and mark done; SLA timers.",
        "AI reply suggestions in AMA tone of voice; never auto-send.",
        "PHI guardrail: flag messages that look like medical details and suggest moving to a private channel.",
        "Saved replies library."
      ]}
    />
  );
}
