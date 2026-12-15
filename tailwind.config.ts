import type { Config } from "tailwindcss";
import { colors, radii, shadows } from "./src/lib/tokens";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: colors.navy,
        ama: colors.blue,
        coral: colors.coral,
        canvas: colors.canvas,
        ink: colors.ink,
        line: colors.line,
        status: colors.status,
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      borderRadius: { card: radii.card, control: radii.control },
      boxShadow: { card: shadows.card, raised: shadows.raised, float: shadows.float },
      screens: { "3xl": "1800px" },
    },
  },
  plugins: [],
};

export default config;
