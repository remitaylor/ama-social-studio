"use client";

import { useState } from "react";
import { Plus, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import type { Brand, ContentGuidelines } from "@/types";
import { guidelinesFor, org, useOrg } from "@/lib/org";
import { formatAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { IllustrativeNote } from "./bits";
import { SaveBar, useDraft } from "./save-bar";

type ListKey = { [K in keyof ContentGuidelines]: ContentGuidelines[K] extends string[] ? K : never }[keyof ContentGuidelines];
type TextKey = "description" | "mission" | "voice";

type Section =
  | { id: string; title: string; help: string; kind: "text"; key: TextKey; placeholder: string }
  | { id: string; title: string; help: string; kind: "chips" | "list"; key: ListKey; placeholder: string; prefix?: string };

const SECTIONS: { group: string; items: Section[] }[] = [
  {
    group: "Identity",
    items: [
      { id: "description", title: "Brand description", help: "A short summary of who the brand is.", kind: "text", key: "description", placeholder: "What the brand is and who it serves." },
      { id: "mission", title: "Mission & positioning", help: "Why the brand exists and how it's different.", kind: "text", key: "mission", placeholder: "e.g. Accessible primary care, close to home, for every family in the region." },
      { id: "audiences", title: "Target audiences", help: "Who the content speaks to.", kind: "list", key: "audiences", placeholder: "Add an audience" },
      { id: "pillars", title: "Content pillars & recurring themes", help: "The topics the brand posts about regularly.", kind: "chips", key: "pillars", placeholder: "Add a pillar" },
    ],
  },
  {
    group: "Voice",
    items: [
      { id: "voice", title: "Brand voice & tone", help: "How the brand sounds.", kind: "text", key: "voice", placeholder: "Describe the voice." },
      { id: "toneTraits", title: "Tone traits", help: "Three to five words that describe the tone.", kind: "chips", key: "toneTraits", placeholder: "Add a trait" },
      { id: "preferredTerms", title: "Preferred terminology", help: "Words and phrases to use.", kind: "chips", key: "preferredTerms", placeholder: "Add a term" },
      { id: "avoidTerms", title: "Terms & phrases to avoid", help: "Words that are off-brand or risky.", kind: "chips", key: "avoidTerms", placeholder: "Add a term" },
    ],
  },
  {
    group: "Messaging",
    items: [
      { id: "approvedMessages", title: "Approved messaging", help: "Key messages that can be reused as written.", kind: "list", key: "approvedMessages", placeholder: "Add a message" },
      { id: "ctas", title: "Standard calls to action", help: "Preferred CTAs for posts.", kind: "list", key: "ctas", placeholder: "Add a call to action" },
      { id: "hashtags", title: "Preferred hashtags", help: "Hashtags the brand uses consistently.", kind: "chips", key: "hashtags", placeholder: "Add a hashtag", prefix: "#" },
    ],
  },
  {
    group: "Healthcare & compliance",
    items: [
      { id: "disclaimers", title: "Healthcare disclaimers", help: "Standard disclaimer language.", kind: "list", key: "disclaimers", placeholder: "Add a disclaimer" },
      { id: "sensitive", title: "Sensitive content considerations", help: "Rules for patient privacy, clinical claims and sensitive topics.", kind: "list", key: "sensitive", placeholder: "Add a consideration" },
    ],
  },
];

export function GuidelinesTab({ brand }: { brand: Brand }) {
  const state = useOrg();
  const saved = guidelinesFor(state, brand);
  const { draft, set, dirty, reset } = useDraft<ContentGuidelines>(saved);
  const readOnly = brand.status === "archived";
  const filled = SECTIONS.flatMap((g) => g.items).filter((s) => (s.kind === "text" ? draft[s.key].trim() : draft[s.key].length)).length;
  const total = SECTIONS.flatMap((g) => g.items).length;

  return (
    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav className="sticky top-20 space-y-4 text-sm" aria-label="Guideline sections">
          {SECTIONS.map((g) => (
            <div key={g.group}>
              <p className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{g.group}</p>
              <ul className="space-y-0.5">
                {g.items.map((s) => (
                  <li key={s.id}><a href={`#g-${s.id}`} className="block truncate rounded-md px-2 py-1 text-ink/80 hover:bg-secondary hover:text-ink">{s.title}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className={cn("grid min-w-0 gap-5", readOnly && "pointer-events-none opacity-80")}>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_280px]">
          <IllustrativeNote>
            Illustrative guidelines, not formally approved AMA marketing or compliance policy. Replace with approved language before relying on it.
          </IllustrativeNote>
          <div className="surface flex items-start gap-3 p-3 text-xs">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden />
            <p><span className="font-semibold text-ink">Reusable brand context.</span> <span className="text-muted-foreground">Content Studio (Prompt 03) and AI Studio (Prompt 11) will read these fields. {filled} of {total} sections filled · updated {formatAgo(draft.updatedAt)}.</span></p>
          </div>
        </div>

        {SECTIONS.map((g) => (
          <section key={g.group} className="surface p-5" aria-labelledby={`gh-${g.group}`}>
            <h2 id={`gh-${g.group}`} className="font-semibold">{g.group}</h2>
            <div className="mt-4 grid gap-6 xl:grid-cols-2">
              {g.items.map((s) => (
                <div key={s.id} id={`g-${s.id}`} className={cn("scroll-mt-24", s.kind !== "chips" && "xl:col-span-2")}>
                  <label htmlFor={`f-${s.id}`} className="text-sm font-medium">{s.title}</label>
                  <p className="mb-2 text-xs text-muted-foreground">{s.help}</p>
                  {s.kind === "text" ? (
                    <Textarea id={`f-${s.id}`} value={draft[s.key]} onChange={(e) => set({ [s.key]: e.target.value } as Partial<ContentGuidelines>)} rows={3} placeholder={s.placeholder} />
                  ) : s.kind === "chips" ? (
                    <ChipEditor id={`f-${s.id}`} values={draft[s.key]} onChange={(v) => set({ [s.key]: v } as Partial<ContentGuidelines>)} placeholder={s.placeholder} prefix={s.prefix} />
                  ) : (
                    <ListEditor id={`f-${s.id}`} values={draft[s.key]} onChange={(v) => set({ [s.key]: v } as Partial<ContentGuidelines>)} placeholder={s.placeholder} />
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
        <SaveBar dirty={dirty} onSave={() => { org.setGuidelines({ ...draft, audiences: clean(draft.audiences), approvedMessages: clean(draft.approvedMessages), ctas: clean(draft.ctas), disclaimers: clean(draft.disclaimers), sensitive: clean(draft.sensitive) }); toast.success("Content guidelines saved", { description: "Saved in this browser." }); }} onDiscard={reset} />
      </div>
    </div>
  );
}

const clean = (v: string[]) => v.map((x) => x.trim()).filter(Boolean);

function ChipEditor({ id, values, onChange, placeholder, prefix }: { id: string; values: string[]; onChange: (v: string[]) => void; placeholder: string; prefix?: string }) {
  const [text, setText] = useState("");
  const add = () => {
    let t = text.trim().replace(/,$/, "");
    if (!t) return;
    if (prefix && !t.startsWith(prefix)) t = prefix + t.replace(/\s+/g, "");
    if (!values.some((v) => v.toLowerCase() === t.toLowerCase())) onChange([...values, t]);
    setText("");
  };
  return (
    <div className="rounded-lg border bg-card p-2 focus-within:ring-2 focus-within:ring-ring/40">
      <ul className="flex flex-wrap gap-1.5" aria-label="Current values">
        {values.map((v) => (
          <li key={v} className="inline-flex items-center gap-1 rounded-md bg-lavender py-0.5 pr-1 pl-2 text-xs font-medium text-violet-ink">
            {v}
            <button type="button" onClick={() => onChange(values.filter((x) => x !== v))} className="grid size-4 place-items-center rounded hover:bg-violet/15" aria-label={`Remove ${v}`}><X className="size-3" /></button>
          </li>
        ))}
        <li className="min-w-32 flex-1">
          <input
            id={id}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } else if (e.key === "Backspace" && !text && values.length) onChange(values.slice(0, -1)); }}
            onBlur={add}
            placeholder={`${placeholder}, then press Enter`}
            className="h-6 w-full bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
          />
        </li>
      </ul>
    </div>
  );
}

function ListEditor({ id, values, onChange, placeholder }: { id: string; values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  return (
    <div className="grid gap-2">
      {values.map((v, i) => (
        <div key={i} className="flex gap-2">
          <Input id={i === 0 ? id : undefined} aria-label={`${placeholder.replace("Add an ", "").replace("Add a ", "")} ${i + 1}`} value={v} onChange={(e) => onChange(values.map((x, j) => (j === i ? e.target.value : x)))} />
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove item ${i + 1}`} onClick={() => onChange(values.filter((_, j) => j !== i))}><X /></Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => onChange([...values, ""])} id={values.length === 0 ? id : undefined}><Plus /> {placeholder}</Button>
    </div>
  );
}
