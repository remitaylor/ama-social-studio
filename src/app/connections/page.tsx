import type { Metadata } from "next";
import { Plug } from "lucide-react";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Connections" };

export default function Page() {
  return (
    <ComingSoon
      title={"Connections"}
      description={"Connect AMA's social accounts. Mocked in the prototype."}
      icon={Plug}
      phase={"foundation"}
      spec={[
        "OAuth connections: Meta (Facebook + Instagram), LinkedIn, X, TikTok, YouTube.",
        "Each account belongs to one brand; one provider login can add several pages.",
        "Show status: connected, token expiring, disconnected; one-click reconnect.",
        "Store tokens encrypted server-side; refresh before expiry.",
        "Respect each API's rate limits and publishing rules (e.g. Instagram needs a business account)."
      ]}
    />
  );
}
