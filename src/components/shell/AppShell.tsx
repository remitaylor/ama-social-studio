"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { WorkspaceProvider } from "./WorkspaceContext";

export function AppShell({ children }: { children: ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();

  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    if (!drawer) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [drawer]);

  return (
    <WorkspaceProvider>
      <div className="min-h-dvh bg-canvas">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r border-line bg-white lg:block">
          <Sidebar />
        </aside>

        {/* Mobile / tablet drawer */}
        {drawer && (
          <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <button type="button" className="absolute inset-0 bg-navy-900/40 backdrop-blur-sm" onClick={() => setDrawer(false)} aria-label="Close menu" />
            <aside className="absolute inset-y-0 left-0 w-[min(300px,86vw)] bg-white shadow-float">
              <button type="button" onClick={() => setDrawer(false)} className="absolute right-3 top-4 z-10 grid size-9 place-items-center rounded-control text-ink-muted hover:bg-canvas" aria-label="Close menu">
                <X className="size-5" aria-hidden />
              </button>
              <Sidebar onNavigate={() => setDrawer(false)} />
            </aside>
          </div>
        )}

        <div className="lg:pl-[264px]">
          <Topbar onMenu={() => setDrawer(true)} />
          <main className="mx-auto max-w-[1600px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">{children}</main>
        </div>
      </div>
    </WorkspaceProvider>
  );
}
