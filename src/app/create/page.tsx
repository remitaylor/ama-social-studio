import type { Metadata } from "next";
import { Suspense } from "react";
import { Composer } from "@/components/composer/composer";

export const metadata: Metadata = { title: "Create post" };

export default function Page() {
  return (
    <Suspense>
      <Composer />
    </Suspense>
  );
}
