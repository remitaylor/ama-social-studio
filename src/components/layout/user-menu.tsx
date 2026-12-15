"use client";

import Link from "next/link";
import { ChevronsUpDown, LifeBuoy, LogOut, Settings, UserRound } from "lucide-react";
import { toast } from "sonner";
import { currentUser } from "@/data/users";
import { UserAvatar } from "@/components/shared/user-avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/** Profile menu content shared by the sidebar footer and the top bar avatar. */
export function UserMenuContent({ side = "bottom" }: { side?: "top" | "bottom" | "right" }) {
  return (
    <DropdownMenuContent side={side} align="end" sideOffset={8} className="w-60">
      <DropdownMenuLabel className="flex items-center gap-2.5 py-2">
        <UserAvatar user={currentUser} />
        <span className="grid leading-tight">
          <span className="text-sm font-semibold text-ink">{currentUser.name}</span>
          <span className="text-xs font-normal text-muted-foreground">{currentUser.title}</span>
        </span>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => toast("Profiles arrive with Settings & Permissions (Prompt 12).", { description: "Demo user: Remi Taylor, Admin." })}>
        <UserRound aria-hidden /> My profile
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link href="/settings"><Settings aria-hidden /> Settings</Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link href="/help"><LifeBuoy aria-hidden /> Help & Support</Link>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => toast("Sign-in isn't built yet", { description: "The prototype has no authentication; you're always the demo user." })}>
        <LogOut aria-hidden /> Sign out
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
}

export function SidebarUserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0">
        <UserAvatar user={currentUser} />
        <span className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
          <span className="truncate text-sm font-semibold text-ink">{currentUser.name}</span>
          <span className="truncate text-xs text-muted-foreground">Marketing workspace</span>
        </span>
        <ChevronsUpDown className="size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" aria-hidden />
        <span className="sr-only">Open profile menu</span>
      </DropdownMenuTrigger>
      <UserMenuContent side="top" />
    </DropdownMenu>
  );
}
