import type { Brand } from "@/types";
import { cn } from "@/lib/utils";

export function BrandAvatar({ brand, className }: { brand: Brand; className?: string }) {
  return (
    <span className={cn("inline-grid size-8 shrink-0 place-items-center rounded-lg text-[11px] font-bold text-white", className)} style={{ background: brand.color }} aria-hidden>
      {brand.initials}
    </span>
  );
}

export function BrandDot({ color, className }: { color: string; className?: string }) {
  return <span className={cn("inline-block size-2 shrink-0 rounded-full", className)} style={{ background: color }} aria-hidden />;
}
