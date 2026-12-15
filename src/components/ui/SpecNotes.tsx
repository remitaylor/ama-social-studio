import { ClipboardList } from "lucide-react";

/**
 * Developer-facing notes on what a screen must do in the real build.
 * The prototype is the spec: keep these lists current as screens are designed.
 */
export function SpecNotes({ items, open = false }: { items: string[]; open?: boolean }) {
  return (
    <details open={open} className="group mt-8 rounded-card border border-dashed border-line-strong bg-white/60 px-5 py-4">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-navy [&::-webkit-details-marker]:hidden">
        <ClipboardList className="size-4 text-ama-ink" aria-hidden />
        Spec notes for developers
        <span className="ml-auto text-xs font-medium text-ink-faint group-open:hidden">Show</span>
        <span className="ml-auto hidden text-xs font-medium text-ink-faint group-open:inline">Hide</span>
      </summary>
      <ul className="mt-3 grid gap-x-8 gap-y-1.5 text-sm text-ink-muted md:grid-cols-2">
        {items.map((t) => (
          <li key={t} className="flex gap-2">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-ama" aria-hidden />
            {t}
          </li>
        ))}
      </ul>
    </details>
  );
}
