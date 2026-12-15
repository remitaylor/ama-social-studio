/**
 * Design tokens: the single source of truth for colour, radius and shadow.
 * tailwind.config.ts reads from this file, so a change here updates the whole app.
 *
 * Navy and blue are the AMA logo colours (same values as the AMA corporate site).
 * Swap in official hex codes here if AMA sends a brand guide.
 */
export const colors = {
  navy: { DEFAULT: "#07345C", 900: "#05233F", 800: "#062B4C", 700: "#0B4675" },
  blue: { DEFAULT: "#2CA6D2", 600: "#1E8DB8", ink: "#167BA3", 50: "#EDF7FB", 100: "#D6EEF7" },
  // Warm accent for highlights that must stand apart from the blues (due dates, needs-attention).
  coral: { DEFAULT: "#F2735B", 50: "#FEF1EE", ink: "#C2482F" },
  canvas: "#F3F6FA", // app background behind cards
  ink: { DEFAULT: "#132233", muted: "#5A6A7E", faint: "#8A98AA" },
  line: { DEFAULT: "#E1E8F0", strong: "#CBD6E2" },
  status: {
    draft: "#8A98AA",
    review: "#E9A23B",
    approved: "#2E9E6B",
    scheduled: "#2CA6D2",
    published: "#07345C",
    rejected: "#D9534F",
  },
} as const;

export const radii = { card: "16px", control: "10px", pill: "999px" } as const;

export const shadows = {
  card: "0 1px 2px rgba(7,52,92,0.04), 0 6px 20px rgba(7,52,92,0.06)",
  raised: "0 2px 6px rgba(7,52,92,0.06), 0 16px 36px rgba(7,52,92,0.12)",
  float: "0 24px 60px rgba(5,35,63,0.22)",
} as const;
