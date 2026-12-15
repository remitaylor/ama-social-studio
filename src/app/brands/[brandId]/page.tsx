import type { Metadata } from "next";
import { Suspense } from "react";
import { seedBrands } from "@/data/brands";
import { BrandProfile } from "@/components/brands/brand-profile";

type Props = { params: Promise<{ brandId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brandId } = await params;
  // Brands created in the browser aren't known on the server, so fall back to a generic title.
  return { title: seedBrands.find((b) => b.id === brandId)?.name ?? "Brand profile" };
}

export default async function Page({ params }: Props) {
  const { brandId } = await params;
  return (
    <Suspense>
      <BrandProfile brandId={decodeURIComponent(brandId)} />
    </Suspense>
  );
}
