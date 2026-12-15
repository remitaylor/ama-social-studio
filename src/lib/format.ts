import { DEMO_TIME_ZONE, DEMO_TODAY } from "@/data/demo-clock";

const tz = { timeZone: DEMO_TIME_ZONE } as const;

export const formatNumber = (n: number) => new Intl.NumberFormat("en-US").format(Math.round(n));
export const formatCompact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
export const formatPercent = (n: number, digits = 1) => `${(n * 100).toFixed(digits)}%`;

export const formatDate = (iso: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
  new Date(iso).toLocaleDateString("en-US", { ...tz, ...opts });

export const formatTime = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { ...tz, hour: "numeric", minute: "2-digit" });

/** Day key (YYYY-MM-DD) in AMA's time zone. */
const localDay = (d: Date) => d.toLocaleDateString("en-CA", tz);

/** "Today, 12:00 PM" / "Tomorrow, 9:00 AM" / "Fri, Dec 18, 11:00 AM" relative to the demo clock. */
export function formatWhen(iso: string) {
  const d = new Date(iso);
  const today = localDay(DEMO_TODAY);
  const tomorrow = localDay(new Date(DEMO_TODAY.getTime() + 864e5));
  const yesterday = localDay(new Date(DEMO_TODAY.getTime() - 864e5));
  const day = localDay(d);
  const prefix = day === today ? "Today" : day === tomorrow ? "Tomorrow" : day === yesterday ? "Yesterday" : formatDate(iso, { weekday: "short", month: "short", day: "numeric" });
  return `${prefix}, ${formatTime(iso)}`;
}

/** "2h ago" style, relative to the demo clock. */
export function formatAgo(iso: string) {
  const mins = Math.max(0, Math.round((DEMO_TODAY.getTime() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d}d ago`;
}

export const formatBytes = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1e3)} KB`);
