"use client";

import { useState } from "react";
import { ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import type { ApprovalPreferences, Brand, BrandRole, BrandTeamMember } from "@/types";
import { userById, users } from "@/data/users";
import { approvalPrefsFor, org, teamFor, useOrg } from "@/lib/org";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { IllustrativeNote } from "./bits";
import { SaveBar, useDraft } from "./save-bar";

const ROLE_LABEL: Record<BrandRole, string> = {
  brand_lead: "Brand lead",
  contributor: "Contributor",
  brand_approver: "Brand approver",
  compliance_reviewer: "Compliance reviewer",
  viewer: "Viewer",
};

const PREFS: { key: keyof Omit<ApprovalPreferences, "bypassUserIds">; title: string; body: string }[] = [
  { key: "requireMarketing", title: "Require marketing approval before publishing", body: "Every post is reviewed by the marketing team." },
  { key: "requireBrandRep", title: "Require brand representative approval", body: "A brand approver (for example a practice manager) signs off too." },
  { key: "requireCompliance", title: "Require compliance review for flagged content", body: "Posts flagged as clinical, patient-related or sensitive go to a compliance reviewer." },
  { key: "allowBypass", title: "Allow designated users to bypass marketing approval", body: "Selected users can publish without standard marketing review, where permitted." },
];

export function TeamTab({ brand }: { brand: Brand }) {
  const state = useOrg();
  const saved = { team: teamFor(state, brand), prefs: approvalPrefsFor(state, brand) };
  const { draft, set, dirty, reset } = useDraft(saved);
  const [adding, setAdding] = useState("");
  const readOnly = brand.status === "archived";
  const available = users.filter((u) => !draft.team.some((m) => m.userId === u.id));
  const approvers = draft.team.filter((m) => m.canApprove);

  const update = (userId: string, p: Partial<BrandTeamMember>) => set({ team: draft.team.map((m) => (m.userId === userId ? { ...m, ...p } : m)) });
  const remove = (userId: string) => set({ team: draft.team.filter((m) => m.userId !== userId), prefs: { ...draft.prefs, bypassUserIds: draft.prefs.bypassUserIds.filter((x) => x !== userId) } });
  const add = (userId: string) => {
    if (!userId) return;
    set({ team: [...draft.team, { userId, role: "contributor", responsibilities: "", canApprove: false, status: "active" }] });
    setAdding("");
  };

  return (
    <div className={cn("grid gap-5", readOnly && "pointer-events-none opacity-80")}>
      <IllustrativeNote>
        Configuration demo only. Team assignments and approval rules are saved in this browser and are not enforced. Production permissions and authentication come later; advanced approval workflows arrive in Prompt 06.
      </IllustrativeNote>

      <section className="surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Team</h2>
            <p className="text-xs text-muted-foreground">{draft.team.length} member{draft.team.length === 1 ? "" : "s"} · {approvers.length} with approval authority</p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={adding} onValueChange={add} disabled={!available.length}>
              <SelectTrigger className="w-56" aria-label="Assign a team member"><UserPlus className="size-4 text-muted-foreground" aria-hidden /><SelectValue placeholder={available.length ? "Assign team member" : "Everyone is assigned"} /></SelectTrigger>
              <SelectContent position="popper" align="end">{available.map((u) => <SelectItem key={u.id} value={u.id}>{u.name} · {u.title}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>

        {draft.team.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground">No one is assigned to this brand yet.</p>
        ) : (
          <ul className="mt-4 divide-y rounded-lg border">
            {draft.team.map((m) => {
              const u = userById[m.userId];
              if (!u) return null;
              return (
                <li key={m.userId} className="grid gap-3 p-3 sm:grid-cols-2 sm:items-center xl:grid-cols-[minmax(180px,1.1fr)_170px_minmax(160px,1.4fr)_auto_120px_auto]">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar user={u} />
                    <span className="min-w-0"><span className="block truncate text-sm font-medium">{u.name}</span><span className="block truncate text-xs text-muted-foreground">{u.title}</span></span>
                  </span>
                  <Select value={m.role} onValueChange={(v) => update(m.userId, { role: v as BrandRole, canApprove: v === "brand_approver" || v === "compliance_reviewer" || v === "brand_lead" ? true : m.canApprove })}>
                    <SelectTrigger className="h-8 w-full" size="sm" aria-label={`${u.name}'s role`}><SelectValue /></SelectTrigger>
                    <SelectContent position="popper">{Object.entries(ROLE_LABEL).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                  <Input className="h-8" aria-label={`${u.name}'s responsibilities`} value={m.responsibilities} onChange={(e) => update(m.userId, { responsibilities: e.target.value })} placeholder="Responsibilities" />
                  <label className="flex items-center gap-2 text-xs whitespace-nowrap">
                    <Switch checked={m.canApprove} onCheckedChange={(v) => update(m.userId, { canApprove: v })} aria-label={`${u.name} can approve`} /> Can approve
                  </label>
                  <Select value={m.status} onValueChange={(v) => update(m.userId, { status: v as BrandTeamMember["status"] })}>
                    <SelectTrigger className="h-8 w-full" size="sm" aria-label={`${u.name}'s assignment status`}><SelectValue /></SelectTrigger>
                    <SelectContent position="popper"><SelectItem value="active">Active</SelectItem><SelectItem value="invited">Invited</SelectItem><SelectItem value="paused">Paused</SelectItem></SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon-sm" className="justify-self-end" aria-label={`Remove ${u.name} from this brand`} onClick={() => remove(m.userId)}><Trash2 /></Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="surface p-5">
        <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-4 text-violet" aria-hidden /> Approval preferences</h2>
        <p className="text-xs text-muted-foreground">How content for {brand.name} should be reviewed before publishing.</p>
        <ul className="mt-4 divide-y rounded-lg border">
          {PREFS.map((p) => (
            <li key={p.key} className="flex items-start gap-4 p-4">
              <div className="min-w-0 flex-1">
                <label htmlFor={`pref-${p.key}`} className="text-sm font-medium">{p.title}</label>
                <p className="text-xs text-muted-foreground">{p.body}</p>
                {p.key === "allowBypass" && draft.prefs.allowBypass && (
                  <div className="mt-3 rounded-lg bg-secondary/50 p-3">
                    <p className="mb-2 text-xs font-medium">Users who may bypass</p>
                    {draft.team.length === 0 ? <p className="text-xs text-muted-foreground">Assign team members first.</p> : (
                      <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {draft.team.map((m) => (
                          <label key={m.userId} className="flex items-center gap-2 text-xs">
                            <Checkbox checked={draft.prefs.bypassUserIds.includes(m.userId)} onCheckedChange={(c) => set({ prefs: { ...draft.prefs, bypassUserIds: c === true ? [...draft.prefs.bypassUserIds, m.userId] : draft.prefs.bypassUserIds.filter((x) => x !== m.userId) } })} />
                            {userById[m.userId]?.name}
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <Switch id={`pref-${p.key}`} checked={draft.prefs[p.key]} onCheckedChange={(v) => set({ prefs: { ...draft.prefs, [p.key]: v } })} />
            </li>
          ))}
        </ul>
        {draft.prefs.requireBrandRep && !draft.team.some((m) => m.role === "brand_approver" && m.canApprove) && (
          <p className="mt-3 text-xs text-amber-ink">No brand approver is assigned yet. Assign someone with the Brand approver role.</p>
        )}
        {draft.prefs.requireCompliance && !draft.team.some((m) => m.role === "compliance_reviewer") && (
          <p className="mt-1.5 text-xs text-amber-ink">No compliance reviewer is assigned to this brand yet.</p>
        )}
      </section>

      <SaveBar dirty={dirty} onSave={() => { org.setTeam(brand.id, draft.team); org.setApprovalPrefs(brand.id, draft.prefs); toast.success("Team & approval settings saved", { description: "Saved in this browser. Not enforced in the prototype." }); }} onDiscard={reset} />
    </div>
  );
}
