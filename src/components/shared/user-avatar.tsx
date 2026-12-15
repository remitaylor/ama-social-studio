import type { User } from "@/types";
import { cn } from "@/lib/utils";

export function UserAvatar({ user, className }: { user: User; className?: string }) {
  return (
    <span className={cn("inline-grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold text-white", className)} style={{ background: user.avatarColor }} aria-hidden>
      {user.initials}
    </span>
  );
}
