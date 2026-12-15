"use client";

import Link from "next/link";
import { Bell, HelpCircle, Menu, Plus, Search } from "lucide-react";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={onMenu} className="grid size-10 place-items-center rounded-control text-ink-muted hover:bg-white lg:hidden" aria-label="Open menu">
          <Menu className="size-5" aria-hidden />
        </button>

        <label className="relative flex min-w-0 max-w-md flex-1 items-center">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute left-3 size-4 text-ink-faint" aria-hidden />
          <input
            type="search"
            placeholder="Search posts, assets, campaigns…"
            className="h-10 w-full rounded-control border border-line bg-white pl-9 pr-14 text-sm text-ink placeholder:text-ink-faint focus:border-ama focus:outline-none focus:ring-4 focus:ring-ama/15"
          />
          <kbd className="pointer-events-none absolute right-2.5 hidden rounded-md border border-line bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink-faint sm:block">⌘K</kbd>
        </label>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link href="/compose" className="hidden h-10 items-center gap-1.5 rounded-control bg-ama-ink px-4 text-sm font-semibold text-white shadow-card transition hover:bg-navy sm:inline-flex">
            <Plus className="size-4" aria-hidden /> Create post
          </Link>
          <Link href="/compose" className="grid size-10 place-items-center rounded-control bg-ama-ink text-white sm:hidden" aria-label="Create post">
            <Plus className="size-5" aria-hidden />
          </Link>
          <button type="button" className="relative hidden size-10 place-items-center rounded-control text-ink-muted hover:bg-white hover:text-ink sm:grid" aria-label="Help">
            <HelpCircle className="size-5" aria-hidden />
          </button>
          <button type="button" className="relative grid size-10 place-items-center rounded-control text-ink-muted hover:bg-white hover:text-ink" aria-label="Notifications (3 new)">
            <Bell className="size-5" aria-hidden />
            <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-coral ring-2 ring-canvas" aria-hidden />
          </button>
          <button type="button" className="ml-1 flex items-center gap-2.5 rounded-control py-1 pl-1 pr-2 hover:bg-white" aria-label="Account menu">
            <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-ama to-navy text-xs font-bold text-white">JL</span>
            <span className="hidden text-left leading-tight xl:block">
              <span className="block text-sm font-semibold text-ink">Jordan Lee</span>
              <span className="block text-xs text-ink-muted">Marketing Manager</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
