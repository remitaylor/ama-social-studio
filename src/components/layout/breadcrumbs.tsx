"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { extraRoutes, navItems } from "./nav-config";

export function Breadcrumbs() {
  const pathname = usePathname();
  const nav = navItems.find((n) => n.href === pathname);
  const extra = extraRoutes[pathname];
  const group = nav?.group === "Account" ? "Account" : nav?.group ?? "Workspace";
  const crumbs: { label: string; href?: string }[] = [{ label: group }];
  if (extra?.parent) {
    const parent = navItems.find((n) => n.href === extra.parent);
    if (parent) crumbs.push({ label: parent.label, href: parent.href });
  }
  crumbs.push({ label: nav?.label ?? extra?.label ?? "Not found" });

  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <span key={c.label} className={i === 0 ? "hidden items-center gap-1.5 sm:inline-flex" : "inline-flex items-center gap-1.5"}>
              <BreadcrumbItem>
                {last ? <BreadcrumbPage className="font-semibold text-ink">{c.label}</BreadcrumbPage> : c.href ? <BreadcrumbLink asChild><Link href={c.href}>{c.label}</Link></BreadcrumbLink> : <span>{c.label}</span>}
              </BreadcrumbItem>
              {!last && <BreadcrumbSeparator />}
            </span>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
