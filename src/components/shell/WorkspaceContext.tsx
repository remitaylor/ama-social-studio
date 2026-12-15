"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { WorkspaceId } from "@/lib/mock";

type Ctx = { workspace: WorkspaceId; setWorkspace: (id: WorkspaceId) => void };
const WorkspaceCtx = createContext<Ctx>({ workspace: "all", setWorkspace: () => {} });

/** Which AMA brand the user is looking at. "all" shows every brand together. */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useState<WorkspaceId>("all");
  return <WorkspaceCtx.Provider value={{ workspace, setWorkspace }}>{children}</WorkspaceCtx.Provider>;
}

export const useWorkspace = () => useContext(WorkspaceCtx);

/** Filter any mock list that has a `workspace` field by the current selection. */
export function useInWorkspace<T extends { workspace: string }>(items: T[]) {
  const { workspace } = useWorkspace();
  return workspace === "all" ? items : items.filter((i) => i.workspace === workspace);
}
