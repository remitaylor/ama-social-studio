import type { ReactNode } from "react";
import { Check, Construction } from "lucide-react";
import { navItems } from "@/components/layout/nav-config";
import { PageHeader } from "@/components/shared/page-header";
import { DemoBadge } from "@/components/shared/demo-badge";

/**
 * Shared shell for modules that are scaffolded in Prompt 01 and built out later.
 * Shows what the module will do, which roadmap prompt builds it, and a preview of its mock data.
 */
export function ModulePlaceholder({
  href, prompt, phase, capabilities, actions, previewTitle, children,
}: {
  href: string;
  prompt: string;
  phase: string;
  capabilities: string[];
  actions?: ReactNode;
  previewTitle: string;
  children: ReactNode;
}) {
  const item = navItems.find((n) => n.href === href)!;
  const Icon = item.icon;
  return (
    <>
      <PageHeader title={item.label} description={item.summary} actions={actions} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="surface order-2 min-w-0 p-5 xl:order-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{previewTitle}</h2>
            <DemoBadge />
          </div>
          {children}
        </section>
        <aside className="surface order-1 h-fit p-5 xl:order-2">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-lavender text-violet-ink">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Roadmap · Prompt {prompt}</p>
              <p className="font-semibold">{phase}</p>
            </div>
          </div>
          <p className="mt-4 flex items-start gap-2 rounded-lg bg-amber-soft/70 p-3 text-xs text-amber-ink">
            <Construction className="mt-px size-3.5 shrink-0" aria-hidden />
            This module is scaffolded. The preview uses shared demo data; full workflows arrive in Prompt {prompt}.
          </p>
          <h3 className="mt-5 mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Planned capabilities</h3>
          <ul className="space-y-2 text-sm">
            {capabilities.map((c) => (
              <li key={c} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
