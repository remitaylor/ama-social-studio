"use client";

import { currentUser } from "@/data/users";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { DropdownMenu, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Breadcrumbs } from "./breadcrumbs";
import { GlobalSearch } from "./global-search";
import { Notifications } from "./notifications";
import { UserMenuContent } from "./user-menu";

export function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-md sm:px-5">
      <SidebarTrigger className="-ml-1 size-9 rounded-lg" />
      <Separator orientation="vertical" className="mx-1 hidden data-[orientation=vertical]:h-5 sm:block" />
      <div className="min-w-0 shrink">
        <Breadcrumbs />
      </div>
      <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1.5 sm:gap-2">
        <div className="min-w-0 flex-1 sm:max-w-xs sm:flex-none sm:basis-72">
          <GlobalSearch />
        </div>
        <Notifications />
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Profile menu">
            <UserAvatar user={currentUser} />
          </DropdownMenuTrigger>
          <UserMenuContent />
        </DropdownMenu>
      </div>
    </header>
  );
}
