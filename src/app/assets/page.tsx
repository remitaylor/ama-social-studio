import type { Metadata } from "next";
import { AssetsView } from "@/components/views/AssetsView";

export const metadata: Metadata = { title: "Asset library" };

export default function Page() {
  return <AssetsView />;
}
