import type { Brand } from "@/types";
import { readableOn } from "@/lib/color";
import { cn } from "@/lib/utils";

/** Initials-based brand mark (the prototype has no approved logo files). */
export function BrandAvatar({ brand, className }: { brand: Pick<Brand, "color" | "initials" | "status">; className?: string }) {
  return (
    <span
      className={cn("inline-grid size-8 shrink-0 place-items-center rounded-lg text-[11px] font-bold", brand.status === "archived" && "opacity-60 grayscale", className)}
      style={{ background: brand.color, color: readableOn(brand.color) }}
      aria-hidden
    >
      {brand.initials}
    </span>
  );
}

export function BrandDot({ color, className }: { color: string; className?: string }) {
  return <span className={cn("inline-block size-2 shrink-0 rounded-full", className)} style={{ background: color }} aria-hidden />;
}
