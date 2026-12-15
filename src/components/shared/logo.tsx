import { cn } from "@/lib/utils";

/** Original geometric mark: a rounded tile with a rising triangle and a spark dot. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8 shrink-0", className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#7864D8" />
      <path d="M8.5 22.5 15.2 10.4a1 1 0 0 1 1.75 0l6.55 12.1a.9.9 0 0 1-.8 1.33H9.3a.9.9 0 0 1-.8-1.33Z" fill="#fff" opacity=".95" />
      <path d="M13.4 23.8 19.6 12.6l3.9 9.9a.9.9 0 0 1-.83 1.3Z" fill="#EEE9FC" />
      <circle cx="23.2" cy="9.2" r="2.2" fill="#F2A58D" />
    </svg>
  );
}

export function Logo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!collapsed && (
        <span className="leading-none">
          <span className="block text-[17px] font-bold tracking-tight text-ink">
            social studio<span className="text-violet">.</span>
          </span>
          <span className="mt-1 block text-[11px] font-medium text-muted-foreground">by AMA Technology</span>
        </span>
      )}
    </span>
  );
}
