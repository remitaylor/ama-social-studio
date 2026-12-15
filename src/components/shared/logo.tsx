import Image from "next/image";
import { cn } from "@/lib/utils";

/** AMA logo (official mark from the AMA corporate site). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg border bg-white", className)}>
      <Image src="/brand/ama-logo.png" alt="AMA" width={320} height={163} className="h-auto w-[24px]" priority />
    </span>
  );
}

export function Logo({ collapsed = false }: { collapsed?: boolean }) {
  if (collapsed) return <LogoMark />;
  return (
    <span className="flex items-center gap-2.5">
      <Image src="/brand/ama-logo.png" alt="AMA" width={320} height={163} className="h-auto w-[46px] shrink-0" priority />
      <span className="h-7 w-px shrink-0 bg-border" aria-hidden />
      <span className="leading-none">
        <span className="block text-[15px] font-bold tracking-tight whitespace-nowrap text-ink">AMA Social Studio</span>
        <span className="mt-1 block text-[11px] font-medium text-muted-foreground">Marketing workspace</span>
      </span>
    </span>
  );
}
