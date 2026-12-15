"use client";

import { useState } from "react";
import { BadgeCheck, FileImage, Film, LayoutTemplate, Shapes, Upload } from "lucide-react";
import { assets, workspaceById, type Asset } from "@/lib/mock";
import { cn } from "@/lib/format";
import { useInWorkspace } from "@/components/shell/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { SpecNotes } from "@/components/ui/SpecNotes";

const kinds: { id: Asset["kind"] | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "image", label: "Images" },
  { id: "video", label: "Videos" },
  { id: "template", label: "Templates" },
  { id: "logo", label: "Logos" },
];
const kindIcon = { image: FileImage, video: Film, template: LayoutTemplate, logo: Shapes };

export function AssetsView() {
  const [kind, setKind] = useState<(typeof kinds)[number]["id"]>("all");
  const list = useInWorkspace(assets).filter((a) => kind === "all" || a.kind === kind);

  return (
    <>
      <PageHeader title="Asset library" description="Approved photos, videos, logos and templates for every AMA brand." actions={<button type="button" className="btn-primary"><Upload className="size-4" aria-hidden /> Upload</button>} />

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Asset type">
        {kinds.map((k) => (
          <button key={k.id} type="button" onClick={() => setKind(k.id)} aria-pressed={kind === k.id} className={cn("chip", kind === k.id && "chip-active")}>{k.label}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="card p-10 text-center text-sm text-ink-muted">No assets of this type for this brand yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6">
          {list.map((a) => {
            const Icon = kindIcon[a.kind];
            const dark = a.kind === "video";
            return (
              <li key={a.id} className="card group overflow-hidden">
                <div className="relative grid aspect-[4/3] place-items-center" style={{ background: a.tint }}>
                  <Icon className={cn("size-9", dark ? "text-white/80" : "text-navy/40")} aria-hidden />
                  {a.kind === "video" && <span className="absolute bottom-2 right-2 rounded bg-black/55 px-1.5 text-[10px] font-semibold text-white">0:45</span>}
                  <span className={cn("absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", a.approved ? "bg-white/90 text-status-approved" : "bg-white/90 text-[#9A6512]")}>
                    {a.approved ? <><BadgeCheck className="size-3" aria-hidden /> Approved</> : "Pending review"}
                  </span>
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-semibold text-ink" title={a.name}>{a.name}</p>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">{workspaceById(a.workspace).name}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-ink-faint">
                    <span>{a.size}</span>
                    <span>Used in {a.usedIn} {a.usedIn === 1 ? "post" : "posts"}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <SpecNotes
        items={[
          "Upload images, video, logos and templates; store in object storage with thumbnails.",
          "Tag by brand, campaign and topic; full-text search on name and tags.",
          "Assets need approval before they can be used in a post (patient photo consent on file).",
          "Show where each asset is used and block deleting assets in scheduled posts.",
          "Pick from the library inside the composer.",
          "Optional: Canva integration to import designs.",
          "Expiry dates for licensed stock photos.",
        ]}
      />
    </>
  );
}
