import {
  LayoutDashboard, CalendarDays, PenSquare, CheckCircle2, Images,
  BarChart3, FileText, Clock4, Trophy,
  Inbox, Radar, Bell,
  Plug, Settings, type LucideIcon,
} from "lucide-react";

/** Build phases from the project brief. Pages in later phases are placeholders until that phase starts. */
export type Phase = 1 | 2 | 3 | "foundation";

export type NavItem = { href: string; label: string; icon: LucideIcon; phase: Phase; badge?: "approvals" };
export type NavGroup = { label: string; items: NavItem[] };

export const nav: NavGroup[] = [
  {
    label: "Publish",
    items: [
      { href: "/", label: "Overview", icon: LayoutDashboard, phase: 1 },
      { href: "/calendar", label: "Content calendar", icon: CalendarDays, phase: 1 },
      { href: "/compose", label: "Compose", icon: PenSquare, phase: 1 },
      { href: "/approvals", label: "Approvals", icon: CheckCircle2, phase: 1, badge: "approvals" },
      { href: "/assets", label: "Asset library", icon: Images, phase: 1 },
    ],
  },
  {
    label: "Insights",
    items: [
      { href: "/analytics", label: "Analytics", icon: BarChart3, phase: 2 },
      { href: "/reports", label: "Reports", icon: FileText, phase: 2 },
      { href: "/best-times", label: "Best times", icon: Clock4, phase: 2 },
      { href: "/benchmarks", label: "Benchmarks", icon: Trophy, phase: 2 },
    ],
  },
  {
    label: "Engage",
    items: [
      { href: "/inbox", label: "Unified inbox", icon: Inbox, phase: 3 },
      { href: "/listening", label: "Listening", icon: Radar, phase: 3 },
      { href: "/alerts", label: "Alerts", icon: Bell, phase: 3 },
    ],
  },
  {
    label: "Workspace",
    items: [
      { href: "/connections", label: "Connections", icon: Plug, phase: "foundation" },
      { href: "/settings", label: "Settings", icon: Settings, phase: "foundation" },
    ],
  },
];

export const allNavItems = nav.flatMap((g) => g.items);
export const isActive = (href: string, pathname: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
