"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, Archive, CheckCircle2, CircleDashed, CircleDot, type LucideIcon } from "lucide-react";
import type { AccountStatus, BrandKind, BrandStatus } from "@/types";
import type { Health } from "@/lib/org";
import { kindLabel } from "@/lib/org";
import { accountStatusMeta } from "@/lib/channels";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function AccountStatusBadge({ status, className }: { status: AccountStatus; className?: string }) {
  const m = accountStatusMeta[status];
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2 text-[11px] font-semibold whitespace-nowrap", m.className, className)}>
      <span className={cn("size-1.5 rounded-full", m.dot)} aria-hidden />
      {m.label}
    </span>
  );
}

const healthMeta: Record<Health, { label: string; icon: LucideIcon; className: string }> = {
  healthy: { label: "Healthy", icon: CheckCircle2, className: "text-mint-ink" },
  partial: { label: "Partially connected", icon: CircleDot, className: "text-amber-ink" },
  attention: { label: "Needs attention", icon: AlertTriangle, className: "text-coral-ink" },
  none: { label: "No accounts", icon: CircleDashed, className: "text-muted-foreground" },
};

export function HealthIndicator({ health, detail, className }: { health: Health; detail?: string; className?: string }) {
  const m = healthMeta[health];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", m.className, className)}>
      <m.icon className="size-3.5" aria-hidden />
      {m.label}
      {detail && <span className="font-normal text-muted-foreground">· {detail}</span>}
    </span>
  );
}

export function KindBadge({ kind, className }: { kind: BrandKind; className?: string }) {
  return <span className={cn("inline-flex h-5 items-center rounded-md bg-secondary px-1.5 text-[11px] font-medium text-muted-foreground", className)}>{kindLabel[kind]}</span>;
}

export function BrandStatusBadge({ status }: { status: BrandStatus }) {
  if (status === "active") return <span className="inline-flex h-5 items-center rounded-md bg-mint-soft px-1.5 text-[11px] font-semibold text-mint-ink">Active</span>;
  return (
    <span className="inline-flex h-5 items-center gap-1 rounded-md bg-slate-100 px-1.5 text-[11px] font-semibold text-slate-600">
      <Archive className="size-3" aria-hidden /> Archived
    </span>
  );
}

export function IllustrativeNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 rounded-lg border border-dashed border-amber/70 bg-amber-soft/40 p-3 text-xs text-amber-ink", className)}>
      <AlertTriangle className="mt-px size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function FilterSelect<T extends string>({ label, value, onChange, options, className }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; className?: string }) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger aria-label={label} className={cn("h-9 w-full bg-card sm:w-auto sm:min-w-36", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function EmptyState({ icon: Icon, title, body, action, className }: { icon: LucideIcon; title: string; body?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center rounded-xl border border-dashed px-6 py-10 text-center", className)}>
      <span className="grid size-11 place-items-center rounded-xl bg-lavender text-violet-ink"><Icon className="size-5" aria-hidden /></span>
      <p className="mt-3 font-semibold text-ink">{title}</p>
      {body && <p className="mt-1 max-w-md text-sm text-muted-foreground">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Keep a piece of UI state (tab, filter) in the URL so views can be linked and survive refresh. */
export function useQueryState(key: string, fallback: string) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const value = params.get(key) ?? fallback;
  const set = (next: string) => {
    const sp = new URLSearchParams(params.toString());
    if (next === fallback) sp.delete(key);
    else sp.set(key, next);
    const q = sp.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };
  return [value, set] as const;
}
