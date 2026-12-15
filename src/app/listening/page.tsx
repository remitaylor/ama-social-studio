import type { Metadata } from "next";
import { Radar } from "lucide-react";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Listening" };

export default function Page() {
  return (
    <ComingSoon
      title={"Listening"}
      description={"What people are saying about AMA and its clinics across the web."}
      icon={Radar}
      phase={3}
      spec={[
        "Track keywords: brand names, clinic names, providers.",
        "Sentiment trend and spikes.",
        "Share of voice vs peers."
      ]}
    />
  );
}
