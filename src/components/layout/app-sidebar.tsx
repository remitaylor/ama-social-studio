"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { posts } from "@/data/posts";
import { useInScope } from "@/lib/workspace";
import { Logo, LogoMark } from "@/components/shared/logo";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarRail, SidebarSeparator, useSidebar,
} from "@/components/ui/sidebar";
import { isActivePath, navItems, type NavItem } from "./nav-config";
import { SidebarUserMenu } from "./user-menu";
import { WorkspaceSwitcher } from "./workspace-switcher";

export function AppSidebar() {
  const pathname = usePathname();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const pending = useInScope(posts).filter((p) => p.status === "in_review").length;
  const close = () => isMobile && setOpenMobile(false);

  const renderItems = (items: NavItem[]) =>
    items.map((item) => {
      const active = isActivePath(item.href, pathname);
      return (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton asChild isActive={active} tooltip={item.label} className="h-9 font-medium data-[active=true]:font-semibold">
            <Link href={item.href} onClick={close} aria-current={active ? "page" : undefined}>
              <item.icon aria-hidden />
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
          {item.badge === "approvals" && pending > 0 && (
            <SidebarMenuBadge className="rounded-full bg-ink px-1.5 text-[11px] font-bold text-white peer-data-[active=true]/menu-button:bg-violet peer-data-[active=true]/menu-button:text-white">{pending}</SidebarMenuBadge>
          )}
        </SidebarMenuItem>
      );
    });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3 px-3 pt-4">
        <Link href="/" onClick={close} className="flex h-10 items-center rounded-md px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0" aria-label="Social Studio overview">
          {collapsed ? <LogoMark /> : <Logo />}
        </Link>
        <WorkspaceSwitcher />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Create post" className="h-10 justify-center bg-primary font-semibold text-primary-foreground shadow-sm hover:bg-violet-ink hover:text-white active:bg-violet-ink active:text-white">
              <Link href="/create" onClick={close}>
                <Plus aria-hidden />
                <span>Create post</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-1">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-[0.08em]">Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(navItems.filter((i) => i.group === "Workspace"))}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarSeparator className="mx-3" />
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-[0.08em]">Resources</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(navItems.filter((i) => i.group === "Resources"))}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(navItems.filter((i) => i.group === "Account"))}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <SidebarUserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
