"use client";

import { useState } from "react";
import { Save, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Local editing copy of a saved record. Re-syncs when the saved value changes
 * (after saving, or a demo-data reset) using React's "adjust state during render" pattern.
 */
export function useDraft<T>(saved: T) {
  const savedJson = JSON.stringify(saved);
  const [base, setBase] = useState(savedJson);
  const [draft, setDraft] = useState<T>(saved);
  if (savedJson !== base) {
    setBase(savedJson);
    setDraft(saved);
  }
  const dirty = JSON.stringify(draft) !== savedJson;
  return {
    draft,
    set: (p: Partial<T>) => setDraft((d) => ({ ...d, ...p })),
    replace: setDraft,
    dirty,
    reset: () => setDraft(JSON.parse(savedJson) as T),
  };
}

export function SaveBar({ dirty, onSave, onDiscard, label = "Unsaved changes" }: { dirty: boolean; onSave: () => void; onDiscard: () => void; label?: string }) {
  if (!dirty) return null;
  return (
    <div className="pointer-events-auto sticky bottom-4 z-20 mx-auto flex w-full max-w-xl items-center gap-3 rounded-xl border bg-ink px-4 py-2.5 text-white shadow-[var(--shadow-pop)]" role="status">
      <span className="flex-1 text-sm font-medium">{label}</span>
      <Button variant="ghost" size="sm" onClick={onDiscard} className="text-white hover:bg-white/10 hover:text-white"><Undo2 /> Discard</Button>
      <Button size="sm" onClick={onSave} className="bg-white text-ink hover:bg-white/90"><Save /> Save</Button>
    </div>
  );
}
