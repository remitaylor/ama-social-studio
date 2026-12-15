import type { PlatformId } from "./platforms";
import type { WorkspaceId } from "./workspaces";
import { daysFromToday } from "./today";

/** The approvals workflow, in order. "rejected" sends a post back to its author as changes requested. */
export type PostStatus = "draft" | "review" | "approved" | "scheduled" | "published" | "rejected";

export type Post = {
  id: string;
  workspace: Exclude<WorkspaceId, "all">;
  title: string;
  caption: string;
  platforms: PlatformId[];
  status: PostStatus;
  /** ISO time the post goes (or went) out. Drafts may have none. */
  scheduledAt?: string;
  author: string;
  reviewer?: string;
  media?: "image" | "video" | "carousel";
  campaign?: string;
};

export const posts: Post[] = [
  { id: "p1", workspace: "ama", title: "Flu shot clinics open", caption: "Walk-in flu shots are available at every AMA clinic this week. No appointment needed.", platforms: ["facebook", "instagram", "linkedin"], status: "published", scheduledAt: daysFromToday(-12, 14), author: "Jordan Lee", reviewer: "Sam Patel", media: "image", campaign: "Flu season" },
  { id: "p2", workspace: "southern", title: "Meet Dr. Alvarez", caption: "Say hello to the newest physician at our Columbus clinic.", platforms: ["facebook", "instagram"], status: "published", scheduledAt: daysFromToday(-9, 15), author: "Priya Shah", reviewer: "Jordan Lee", media: "carousel", campaign: "Provider spotlights" },
  { id: "p3", workspace: "missouri-valley", title: "Holiday visiting hours", caption: "Updated visiting hours for the Living Center over the holidays.", platforms: ["facebook"], status: "published", scheduledAt: daysFromToday(-6, 11), author: "Chris Moore", reviewer: "Jordan Lee", media: "image" },
  { id: "p4", workspace: "ama", title: "We're hiring: NPs", caption: "Nurse practitioners: join a team that puts patients first. Openings in Missouri and Ohio.", platforms: ["linkedin"], status: "published", scheduledAt: daysFromToday(-4, 13), author: "Jordan Lee", reviewer: "Sam Patel", campaign: "Recruiting" },
  { id: "p5", workspace: "st-louis", title: "Winter wellness tips", caption: "Five simple ways to stay healthy this winter.", platforms: ["facebook", "instagram"], status: "published", scheduledAt: daysFromToday(-2, 10), author: "Priya Shah", reviewer: "Jordan Lee", media: "carousel", campaign: "Flu season" },
  { id: "p6", workspace: "ama", title: "Year in review video", caption: "2026 at AMA: new clinics, new faces and thousands of patients served.", platforms: ["youtube", "linkedin", "facebook"], status: "scheduled", scheduledAt: daysFromToday(1, 16), author: "Jordan Lee", reviewer: "Sam Patel", media: "video", campaign: "Year in review" },
  { id: "p7", workspace: "semo", title: "Kennett clinic hours", caption: "Our Kennett clinic has new Saturday hours starting in January.", platforms: ["facebook"], status: "scheduled", scheduledAt: daysFromToday(2, 9), author: "Chris Moore", reviewer: "Jordan Lee", media: "image" },
  { id: "p8", workspace: "southern", title: "Holiday closure notice", caption: "All Southern Primary Care clinics close early on Dec 24.", platforms: ["facebook", "instagram"], status: "scheduled", scheduledAt: daysFromToday(3, 12), author: "Priya Shah", reviewer: "Jordan Lee", media: "image" },
  { id: "p9", workspace: "ama", title: "Patient story: Maria", caption: "Maria's care team helped her get back to the job she loves.", platforms: ["facebook", "instagram", "linkedin"], status: "approved", scheduledAt: daysFromToday(4, 15), author: "Jordan Lee", reviewer: "Sam Patel", media: "video", campaign: "Patient stories" },
  { id: "p10", workspace: "missouri-valley", title: "Surgery center tour", caption: "Take a 60-second look inside our renovated surgery center.", platforms: ["facebook", "tiktok"], status: "review", scheduledAt: daysFromToday(5, 11), author: "Chris Moore", media: "video" },
  { id: "p11", workspace: "ohio", title: "Willard community health fair", caption: "Join us Saturday for free screenings and family activities.", platforms: ["facebook"], status: "review", scheduledAt: daysFromToday(6, 10), author: "Priya Shah", media: "image", campaign: "Community events" },
  { id: "p12", workspace: "ama", title: "New year, new you", caption: "Book your annual wellness visit and start 2027 strong.", platforms: ["facebook", "instagram", "x"], status: "review", scheduledAt: daysFromToday(8, 9), author: "Jordan Lee", media: "image", campaign: "Wellness visits" },
  { id: "p13", workspace: "st-louis", title: "Provider spotlight: Dr. Kim", caption: "Dr. Kim on why she chose family medicine.", platforms: ["facebook", "instagram"], status: "rejected", scheduledAt: daysFromToday(9, 14), author: "Priya Shah", reviewer: "Sam Patel", media: "carousel", campaign: "Provider spotlights" },
  { id: "p14", workspace: "ama", title: "Telehealth explainer", caption: "Draft: how to start a video visit in three steps.", platforms: ["instagram", "tiktok"], status: "draft", scheduledAt: daysFromToday(11, 12), author: "Jordan Lee", media: "video" },
  { id: "p15", workspace: "southern", title: "Diabetes education class", caption: "Draft: free monthly class for patients and families.", platforms: ["facebook"], status: "draft", author: "Priya Shah", campaign: "Community events" },
  { id: "p16", workspace: "semo", title: "Heart health month teaser", caption: "Draft: February is Heart Month. Here's what we're planning.", platforms: ["facebook", "instagram"], status: "draft", author: "Chris Moore" },
  { id: "p17", workspace: "ama", title: "Recruiting: medical assistants", caption: "We're hiring MAs across Georgia and Alabama.", platforms: ["linkedin", "facebook"], status: "scheduled", scheduledAt: daysFromToday(10, 13), author: "Jordan Lee", reviewer: "Sam Patel", campaign: "Recruiting" },
  { id: "p18", workspace: "missouri-valley", title: "Living Center holiday party", caption: "Photos from this year's resident holiday party.", platforms: ["facebook", "instagram"], status: "scheduled", scheduledAt: daysFromToday(7, 15), author: "Chris Moore", reviewer: "Jordan Lee", media: "carousel" },
];
