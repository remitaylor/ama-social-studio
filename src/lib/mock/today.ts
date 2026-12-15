/**
 * The prototype runs on a fixed "today" so screenshots, demos and the mock data always line up.
 * All mock dates are UTC; format them with timeZone "UTC" (see src/lib/format.ts).
 */
export const MOCK_TODAY = new Date(Date.UTC(2026, 11, 15)); // Tue 15 Dec 2026

export const daysFromToday = (days: number, hour = 9, minute = 0) =>
  new Date(Date.UTC(2026, 11, 15 + days, hour, minute)).toISOString();
