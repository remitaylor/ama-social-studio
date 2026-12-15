"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { useBrandIndex } from "@/lib/org";
import { extraRoutes, navItems } from "./nav-config";

export function Breadcrumbs() {
  const pathname = usePathname();
  const brands = useBrandIndex();
  const brandMatch = /^\/brands\/([^/]+)$/.exec(pathname);
  const nav = navItems.find((n) => n.href === (brandMatch ? "/brands" : pathname));
  const extra = extraRoutes[pathname];
  const group = nav?.group === "Account" ? "Account" : nav?.group ?? "Workspace";
  const crumbs: { label: string; href?: string }[] = [{ label: group }];
  if (extra?.parent) {
    const parent = navItems.find((n) => n.href === extra.parent);
    if (parent) crumbs.push({ label: parent.label, href: parent.href });
  }
  if (brandMatch && nav) {
    crumbs.push({ label: nav.label, href: nav.href });
    crumbs.push({ label: brands[decodeURIComponent(brandMatch[1])]?.name ?? "Brand" });
  } else crumbs.push({ label: nav?.label ?? extra?.label ?? "Not found" });

  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <span key={c.label} className={i === 0 || (i < crumbs.length - 1 && crumbs.length > 3) ? "hidden min-w-0 items-center gap-1.5 sm:inline-flex" : "inline-flex min-w-0 items-center gap-1.5"}>
              <BreadcrumbItem>
                {last ? <BreadcrumbPage className="block max-w-[38vw] truncate font-semibold text-ink sm:max-w-xs">{c.label}</BreadcrumbPage> : c.href ? <BreadcrumbLink asChild><Link href={c.href}>{c.label}</Link></BreadcrumbLink> : <span>{c.label}</span>}
              </BreadcrumbItem>
              {!last && <BreadcrumbSeparator />}
            </span>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
