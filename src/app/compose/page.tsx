import type { Metadata } from "next";
import { ComposeView } from "@/components/views/ComposeView";

export const metadata: Metadata = { title: "Compose" };

export default function Page() {
  return <ComposeView />;
}
