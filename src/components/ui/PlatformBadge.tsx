import { platforms, type PlatformId } from "@/lib/mock";
import { cn } from "@/lib/format";

/** Coloured platform chip. Uses a text glyph instead of third-party logos until brand assets are licensed. */
export function PlatformBadge({ id, size = "md", className }: { id: PlatformId; size?: "sm" | "md" | "lg"; className?: string }) {
  const p = platforms[id];
  const s = size === "sm" ? "size-5 text-[9px] rounded-md" : size === "lg" ? "size-9 text-xs rounded-xl" : "size-6 text-[10px] rounded-lg";
  return (
    <span
      title={p.name}
      className={cn("relative inline-grid shrink-0 place-items-center font-bold leading-none text-white", s, className)}
      style={{ background: id === "instagram" ? "linear-gradient(135deg,#FEDA75 0%,#FA7E1E 25%,#D62976 55%,#962FBF 80%,#4F5BD5 100%)" : p.color }}
    >
      <span aria-hidden>{p.glyph}</span>
      <span className="sr-only">{p.name}</span>
    </span>
  );
}

export function PlatformStack({ ids, size = "sm" }: { ids: PlatformId[]; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex shrink-0 gap-0.5">
      {ids.map((id) => (
        <PlatformBadge key={id} id={id} size={size} />
      ))}
    </span>
  );
}
