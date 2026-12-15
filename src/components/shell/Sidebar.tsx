"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { nav, isActive, type Phase } from "@/lib/nav";
import { accounts, posts, platformList } from "@/lib/mock";
import { cn } from "@/lib/format";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";
import { useInWorkspace } from "./WorkspaceContext";

const phaseTag = (phase: Phase) => (phase === 2 ? "Phase 2" : phase === 3 ? "Phase 3" : null);

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const inReview = useInWorkspace(posts).filter((p) => p.status === "review").length;

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto px-4 pb-4 pt-5">
      <Link href="/" onClick={onNavigate} className="flex items-center gap-3 px-1">
        <Image src="/brand/ama-logo.png" alt="AMA" width={56} height={29} priority className="h-[29px] w-auto" />
        <span className="border-l border-line pl-3 leading-tight">
          <span className="block text-[13px] font-bold text-navy">Social Media</span>
          <span className="block text-[13px] font-medium text-ink-muted">Manager</span>
        </span>
      </Link>

      <WorkspaceSwitcher />

      <nav aria-label="Main" className="flex flex-col gap-5">
        {nav.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint">{group.label}</p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href, pathname);
                const tag = phaseTag(item.phase);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-control px-3 py-2 text-sm transition",
                        active ? "bg-navy font-semibold text-white shadow-card" : "text-ink-muted hover:bg-canvas hover:text-ink",
                      )}
                    >
                      <Icon className={cn("size-[18px] shrink-0", active ? "text-ama" : tag ? "text-ink-faint" : "text-ink-muted group-hover:text-navy")} aria-hidden />
                      <span className={cn("flex-1 truncate", tag && !active && "text-ink-faint")}>{item.label}</span>
                      {item.badge === "approvals" && inReview > 0 && (
                        <span className={cn("rounded-full px-1.5 text-[11px] font-bold leading-5", active ? "bg-white/15 text-white" : "bg-coral text-white")}>{inReview}</span>
                      )}
                      {tag && !active && <span className="rounded-full border border-line px-1.5 text-[10px] font-medium leading-4 text-ink-faint">{tag}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <ConnectionHealth onNavigate={onNavigate} />
    </div>
  );
}

/** Replaces the usual "upgrade" promo with something the team actually needs: are all accounts still connected? */
function ConnectionHealth({ onNavigate }: { onNavigate?: () => void }) {
  const list = useInWorkspace(accounts);
  const issues = list.filter((a) => a.status !== "connected");
  const connected = list.length - issues.length;
  return (
    <div className="mt-auto rounded-card bg-gradient-to-br from-navy to-navy-700 p-4 text-white">
      <p className="text-xs font-medium text-white/70">Connected accounts</p>
      <p className="mt-0.5 text-2xl font-bold">
        {connected}
        <span className="text-base font-medium text-white/60"> / {list.length}</span>
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {platformList.map((p) => {
          const has = list.some((a) => a.platform === p.id);
          return <PlatformBadge key={p.id} id={p.id} size="sm" className={cn(!has && "opacity-30 grayscale")} />;
        })}
      </div>
      {issues.length > 0 && (
        <p className="mt-3 flex items-start gap-1.5 text-xs text-white/85">
          <AlertTriangle className="mt-px size-3.5 shrink-0 text-coral" aria-hidden />
          {issues.length} {issues.length === 1 ? "account needs" : "accounts need"} attention
        </p>
      )}
      <Link href="/connections" onClick={onNavigate} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ama hover:text-white">
        Manage connections <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </div>
  );
}
