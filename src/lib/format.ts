const tz = { timeZone: "UTC" } as const;

export const fmtDay = (iso: string) => new Date(iso).toLocaleDateString("en-US", { ...tz, weekday: "short", month: "short", day: "numeric" });
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { ...tz, hour: "numeric", minute: "2-digit" });
export const fmtCompact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
