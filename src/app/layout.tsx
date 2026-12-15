import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { AppShell } from "@/components/shell/AppShell";

export const metadata: Metadata = {
  title: { default: "AMA Social Media Manager", template: "%s · AMA Social" },
  description: "Internal tool for AMA Marketing to plan, approve, publish and measure social posts across every AMA brand.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#07345C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
