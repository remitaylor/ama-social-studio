import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandsView } from "@/components/brands/brands-view";

export const metadata: Metadata = { title: "Brands & Accounts" };

export default function Page() {
  return (
    <Suspense>
      <BrandsView />
    </Suspense>
  );
}
