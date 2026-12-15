import {
  BarChart3, CalendarDays, CheckCircle2, FileText, FolderOpen, Inbox, LayoutGrid, LifeBuoy,
  Megaphone, Palette, Radar, Settings, Sparkles, type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  group: "Workspace" | "Resources" | "Account";
  /** Short line shown on the module's placeholder page and in search. */
  summary: string;
  badge?: "approvals";
};

/** Sidebar navigation (ChatGPT sitemap, 2026-12-15). Publishing lives inside Content. */
export const navItems: NavItem[] = [
  { href: "/", label: "Overview", icon: LayoutGrid, group: "Workspace", summary: "Daily marketing command center." },
  { href: "/calendar", label: "Calendar", icon: CalendarDays, group: "Workspace", summary: "Plan and schedule content across brands and channels." },
  { href: "/content", label: "Content", icon: FileText, group: "Workspace", summary: "Drafts, publishing queue and post history." },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone, group: "Workspace", summary: "Plan marketing initiatives and track their results." },
  { href: "/approvals", label: "Approvals", icon: CheckCircle2, group: "Workspace", summary: "Review queues, comments and sign-off.", badge: "approvals" },
  { href: "/inbox", label: "Inbox", icon: Inbox, group: "Workspace", summary: "Comments and messages from every account in one place." },
  { href: "/analytics", label: "Analytics", icon: BarChart3, group: "Workspace", summary: "Enterprise, brand, channel and post performance." },
  { href: "/competitors", label: "Competitors", icon: Radar, group: "Workspace", summary: "Benchmark engagement against peer organizations and see what they post about." },
  { href: "/assets", label: "Asset Library", icon: FolderOpen, group: "Resources", summary: "Approved photos, videos, templates and brand files." },
  { href: "/brands", label: "Brands & Accounts", icon: Palette, group: "Resources", summary: "Brand profiles, brand kits and connected social accounts." },
  { href: "/ai-studio", label: "AI Studio", icon: Sparkles, group: "Resources", summary: "Brand-aware writing help and campaign ideas." },
  { href: "/settings", label: "Settings", icon: Settings, group: "Account", summary: "Users, roles, permissions and workspace preferences." },
  { href: "/help", label: "Help & Support", icon: LifeBuoy, group: "Account", summary: "Guides, shortcuts and how to get help." },
];

/** Extra routes that aren't in the sidebar but need breadcrumbs. */
export const extraRoutes: Record<string, { label: string; parent?: string }> = {
  "/create": { label: "Content Studio", parent: "/content" },
};

export const isActivePath = (href: string, pathname: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
