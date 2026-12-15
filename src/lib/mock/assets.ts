import type { WorkspaceId } from "./workspaces";

export type Asset = {
  id: string;
  name: string;
  kind: "image" | "video" | "logo" | "template";
  workspace: Exclude<WorkspaceId, "all">;
  tags: string[];
  /** Placeholder tint until real files are wired up. */
  tint: string;
  size: string;
  usedIn: number;
  approved: boolean;
};

export const assets: Asset[] = [
  { id: "a1", name: "flu-clinic-hero.jpg", kind: "image", workspace: "ama", tags: ["flu season", "clinic"], tint: "#D6EEF7", size: "2.4 MB", usedIn: 3, approved: true },
  { id: "a2", name: "ama-logo-primary.png", kind: "logo", workspace: "ama", tags: ["brand"], tint: "#EDF2F8", size: "180 KB", usedIn: 24, approved: true },
  { id: "a3", name: "year-in-review.mp4", kind: "video", workspace: "ama", tags: ["year in review"], tint: "#0B4675", size: "148 MB", usedIn: 1, approved: true },
  { id: "a4", name: "dr-alvarez-portrait.jpg", kind: "image", workspace: "southern", tags: ["provider spotlight"], tint: "#DDF2E7", size: "3.1 MB", usedIn: 2, approved: true },
  { id: "a5", name: "quote-card-template", kind: "template", workspace: "ama", tags: ["template", "patient stories"], tint: "#FEF1EE", size: "—", usedIn: 9, approved: true },
  { id: "a6", name: "surgery-center-tour.mp4", kind: "video", workspace: "missouri-valley", tags: ["facility"], tint: "#2B3A4F", size: "86 MB", usedIn: 1, approved: false },
  { id: "a7", name: "winter-wellness-1.jpg", kind: "image", workspace: "st-louis", tags: ["flu season", "tips"], tint: "#E8F1FB", size: "1.8 MB", usedIn: 1, approved: true },
  { id: "a8", name: "health-fair-flyer.png", kind: "image", workspace: "ohio", tags: ["community events"], tint: "#FFF4DE", size: "1.2 MB", usedIn: 0, approved: false },
  { id: "a9", name: "hiring-banner-template", kind: "template", workspace: "ama", tags: ["template", "recruiting"], tint: "#E6EEF7", size: "—", usedIn: 6, approved: true },
  { id: "a10", name: "living-center-party-3.jpg", kind: "image", workspace: "missouri-valley", tags: ["events"], tint: "#F4ECFB", size: "2.7 MB", usedIn: 1, approved: true },
  { id: "a11", name: "semo-clinic-exterior.jpg", kind: "image", workspace: "semo", tags: ["clinic"], tint: "#EEF3E6", size: "2.2 MB", usedIn: 2, approved: true },
  { id: "a12", name: "telehealth-steps.mp4", kind: "video", workspace: "ama", tags: ["telehealth"], tint: "#163F63", size: "41 MB", usedIn: 0, approved: false },
];
