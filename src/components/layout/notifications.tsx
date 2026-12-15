"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Bell, CheckCircle2, MessageSquare, Send, AtSign, PlugZap } from "lucide-react";
import type { NotificationType } from "@/types";
import { notifications as seed } from "@/data/notifications";
import { formatAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const icons: Record<NotificationType, typeof Bell> = { approval: CheckCircle2, comment: MessageSquare, account: PlugZap, publish: AlertTriangle, mention: AtSign, message: Send };
const tones: Record<NotificationType, string> = { approval: "bg-amber-soft text-amber-ink", comment: "bg-lavender text-violet-ink", account: "bg-coral-soft text-coral-ink", publish: "bg-red-50 text-red-700", mention: "bg-sky-soft text-sky-ink", message: "bg-mint-soft text-mint-ink" };

export function Notifications() {
  const [items, setItems] = useState(seed);
  const [open, setOpen] = useState(false);
  const unread = items.filter((n) => !n.read).length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="relative rounded-lg" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
          <Bell className="size-[18px]" aria-hidden />
          {unread > 0 && <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-coral-ink text-[10px] font-bold text-white">{unread}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[min(380px,calc(100vw-24px))] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-semibold text-ink">Notifications</p>
          <Button variant="link" size="sm" className="h-auto p-0 text-xs text-violet-ink" disabled={!unread} onClick={() => setItems((all) => all.map((n) => ({ ...n, read: true })))}>
            Mark all as read
          </Button>
        </div>
        <ul className="max-h-[420px] overflow-y-auto py-1">
          {items.map((n) => {
            const Icon = icons[n.type];
            return (
              <li key={n.id}>
                <Link
                  href={n.href}
                  onClick={() => {
                    setItems((all) => all.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                    setOpen(false);
                  }}
                  className="flex gap-3 px-4 py-2.5 hover:bg-secondary/70"
                >
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tones[n.type])}><Icon className="size-4" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-sm", n.read ? "text-ink/80" : "font-semibold text-ink")}>{n.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{n.body}</span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">{formatAgo(n.createdAt)}</span>
                  </span>
                  {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-violet" aria-label="Unread" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
