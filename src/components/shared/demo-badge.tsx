import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

/** Marks numbers and records that come from mock data. */
export function DemoBadge({ className, label = "Demo data" }: { className?: string; label?: string }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1 rounded-full border border-dashed border-border bg-card px-2 text-[11px] font-medium text-muted-foreground", className)}>
      <FlaskConical className="size-3" aria-hidden />
      {label}
    </span>
  );
}
