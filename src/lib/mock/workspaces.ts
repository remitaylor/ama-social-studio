/**
 * Workspaces = the AMA brands whose social accounts the marketing team manages.
 * Practice networks match the AMA corporate site (src/content/practice-networks.ts there).
 */
export type WorkspaceId = "all" | "ama" | "southern" | "st-louis" | "semo" | "missouri-valley" | "ohio";

export type Workspace = { id: WorkspaceId; name: string; short: string; color: string };

export const workspaces: Workspace[] = [
  { id: "all", name: "All brands", short: "All", color: "#07345C" },
  { id: "ama", name: "AMA Corporate", short: "AMA", color: "#07345C" },
  { id: "southern", name: "Southern Primary Care", short: "SPC", color: "#2E9E6B" },
  { id: "st-louis", name: "St. Louis Area", short: "STL", color: "#2CA6D2" },
  { id: "semo", name: "Southeast Missouri", short: "SEMO", color: "#7C5CC4" },
  { id: "missouri-valley", name: "Missouri Valley Regional", short: "MVRMC", color: "#E9A23B" },
  { id: "ohio", name: "Ohio", short: "OH", color: "#F2735B" },
];

export const workspaceById = (id: WorkspaceId) => workspaces.find((w) => w.id === id) ?? workspaces[0];
