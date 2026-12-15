import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="surface mx-auto mt-10 max-w-lg p-8 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-xl bg-lavender text-violet-ink"><Compass className="size-6" aria-hidden /></span>
      <h1 className="mt-4 text-xl font-bold">Page not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">That page doesn&apos;t exist in Social Studio. Use the sidebar or search to find what you need.</p>
      <Button asChild className="mt-5" size="lg"><Link href="/">Back to Overview</Link></Button>
    </div>
  );
}
