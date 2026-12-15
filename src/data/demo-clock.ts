/**
 * The prototype runs on a fixed "today" so demos, screenshots and mock data always line up.
 * Change DEMO_TODAY to move the whole dataset. Times display in AMA's home time zone.
 */
export const DEMO_TODAY = new Date("2026-12-15T15:00:00Z"); // Tue 15 Dec 2026, 9:00 AM Central
export const DEMO_TIME_ZONE = "America/Chicago";

/** ISO timestamp `days` from DEMO_TODAY at a Central-time hour (Central = UTC-6 in winter). */
export function at(days: number, hour = 9, minute = 0): string {
  const d = new Date(Date.UTC(2026, 11, 15 + days, hour + 6, minute));
  return d.toISOString();
}

/** YYYY-MM-DD for a date `days` from DEMO_TODAY. */
export function dayKey(days: number): string {
  return new Date(Date.UTC(2026, 11, 15 + days)).toISOString().slice(0, 10);
}
