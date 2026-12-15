import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Social Studio · AMA", template: "%s · Social Studio" },
  description: "Multi-brand social media management and marketing platform for AMA (prototype with demo data).",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#F8F9FC" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Remember whether the sidebar was collapsed (shadcn sidebar writes this cookie).
  const sidebarCookie = (await cookies()).get("sidebar_state")?.value;
  return (
    <html lang="en" className={jakarta.variable}>
      <body>
        <TooltipProvider delayDuration={200}>
          <SidebarProvider defaultOpen={sidebarCookie !== "false"}>
            <AppSidebar />
            <SidebarInset className="min-w-0 bg-background">
              <TopBar />
              <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
            </SidebarInset>
          </SidebarProvider>
          <Toaster position="bottom-right" />
        </TooltipProvider>
      </body>
    </html>
  );
}
