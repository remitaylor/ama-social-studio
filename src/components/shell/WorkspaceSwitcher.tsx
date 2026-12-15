"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { workspaces, workspaceById } from "@/lib/mock";
import { cn } from "@/lib/format";
import { useWorkspace } from "./WorkspaceContext";

export function WorkspaceSwitcher() {
  const { workspace, setWorkspace } = useWorkspace();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = workspaceById(workspace);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-control border border-line bg-white px-3 py-2.5 text-left transition hover:border-line-strong"
      >
        <span className="grid h-8 min-w-8 shrink-0 place-items-center rounded-lg px-1.5 text-[11px] font-bold text-white" style={{ background: current.color }}>
          {current.short}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-faint">Brand</span>
          <span className="block truncate text-sm font-semibold text-ink">{current.name}</span>
        </span>
        <ChevronsUpDown className="size-4 shrink-0 text-ink-faint" aria-hidden />
      </button>
      {open && (
        <ul role="listbox" aria-label="Choose a brand" className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-control border border-line bg-white p-1 shadow-raised">
          {workspaces.map((w) => (
            <li key={w.id} role="option" aria-selected={w.id === workspace}>
              <button
                type="button"
                onClick={() => {
                  setWorkspace(w.id);
                  setOpen(false);
                }}
                className={cn("flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-canvas", w.id === workspace && "bg-ama-50")}
              >
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: w.color }} aria-hidden />
                <span className="flex-1 truncate text-ink">{w.name}</span>
                {w.id === workspace && <Check className="size-4 text-ama-ink" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
