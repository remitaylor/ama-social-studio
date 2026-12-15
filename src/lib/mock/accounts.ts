import type { PlatformId } from "./platforms";
import type { WorkspaceId } from "./workspaces";

export type ConnectionStatus = "connected" | "expiring" | "disconnected";

export type SocialAccount = {
  id: string;
  workspace: Exclude<WorkspaceId, "all">;
  platform: PlatformId;
  handle: string;
  followers: number;
  status: ConnectionStatus;
};

export const accounts: SocialAccount[] = [
  { id: "ama-li", workspace: "ama", platform: "linkedin", handle: "AMA Health", followers: 18400, status: "connected" },
  { id: "ama-fb", workspace: "ama", platform: "facebook", handle: "AMA Health", followers: 9600, status: "connected" },
  { id: "ama-ig", workspace: "ama", platform: "instagram", handle: "@amahealth", followers: 7200, status: "connected" },
  { id: "ama-x", workspace: "ama", platform: "x", handle: "@AMAHealth", followers: 3100, status: "expiring" },
  { id: "ama-yt", workspace: "ama", platform: "youtube", handle: "AMA Health", followers: 1900, status: "connected" },
  { id: "spc-fb", workspace: "southern", platform: "facebook", handle: "Southern Primary Care", followers: 12800, status: "connected" },
  { id: "spc-ig", workspace: "southern", platform: "instagram", handle: "@southernprimarycare", followers: 5400, status: "connected" },
  { id: "stl-fb", workspace: "st-louis", platform: "facebook", handle: "AM Missouri – St. Louis", followers: 6300, status: "connected" },
  { id: "semo-fb", workspace: "semo", platform: "facebook", handle: "AM Missouri – SEMO", followers: 4700, status: "connected" },
  { id: "mv-fb", workspace: "missouri-valley", platform: "facebook", handle: "Missouri Valley Regional", followers: 8900, status: "connected" },
  { id: "mv-tt", workspace: "missouri-valley", platform: "tiktok", handle: "@movalleyhealth", followers: 2300, status: "disconnected" },
  { id: "oh-fb", workspace: "ohio", platform: "facebook", handle: "AM Ohio – Willard", followers: 2100, status: "connected" },
];
