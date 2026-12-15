import type { Activity, InboxThread, Notification } from "@/types";
import { at } from "./demo-clock";

export const notifications: Notification[] = [
  { id: "n1", type: "approval", title: "5 posts are waiting for approval", body: "Including \"Inside our renovated surgery center\" (MVRMC).", createdAt: at(0, 8, 40), read: false, href: "/approvals" },
  { id: "n2", type: "account", title: "Instagram needs reconnecting", body: "Missouri Valley RMC's Instagram login expired (demo).", createdAt: at(0, 7, 55), read: false, href: "/brands", brandId: "missouri-valley" },
  { id: "n3", type: "publish", title: "A post failed to publish", body: "\"Flu clinic this week in Willard\" was rejected by Facebook (simulated).", createdAt: at(0, 8, 2), read: false, href: "/content", brandId: "ama-ohio" },
  { id: "n4", type: "comment", title: "Marcus Hall requested changes", body: "On \"Provider spotlight: family medicine\".", createdAt: at(-1, 16, 20), read: true, href: "/approvals", brandId: "st-louis-area" },
  { id: "n5", type: "message", title: "3 unread messages in the inbox", body: "New comments on Southern Primary Care and AMA LTC.", createdAt: at(-1, 14, 5), read: true, href: "/inbox" },
  { id: "n6", type: "mention", title: "Jordan Ellis mentioned you", body: "\"@Remi can you sign off on the year-in-review copy?\"", createdAt: at(-2, 11, 30), read: true, href: "/content" },
];

export const activity: Activity[] = [
  { id: "a1", userId: "u-jordan", action: "approved", target: "Celebrating our care teams", href: "/content", brandId: "ama-corporate", createdAt: at(0, 8, 30) },
  { id: "a2", userId: "u-priya", action: "submitted for review", target: "Inside our renovated surgery center", href: "/approvals", brandId: "missouri-valley", createdAt: at(0, 8, 12) },
  { id: "a3", userId: "u-dana", action: "scheduled", target: "The future of post-acute care", href: "/calendar", brandId: "post-acute-medical", createdAt: at(-1, 17, 5) },
  { id: "a4", userId: "u-marcus", action: "requested changes on", target: "Provider spotlight: family medicine", href: "/approvals", brandId: "st-louis-area", createdAt: at(-1, 16, 20) },
  { id: "a5", userId: "u-chris", action: "uploaded 4 photos to", target: "Holidays at Our Facilities", href: "/assets", brandId: "ama-ltc", createdAt: at(-1, 13, 45) },
  { id: "a6", userId: "u-priya", action: "published", target: "New Saturday hours in Kennett", href: "/content", brandId: "southeast-missouri", createdAt: at(-2, 14, 0) },
  { id: "a7", userId: "u-remi", action: "created the campaign", target: "Heart Month 2027", href: "/campaigns", brandId: "ama-practices", createdAt: at(-3, 10, 15) },
];

export const inboxThreads: InboxThread[] = [
  { id: "t1", brandId: "southern-primary-care", channel: "facebook", author: "Facebook user", preview: "Are you taking new patients at the Macon clinic?", receivedAt: at(0, 7, 42), unread: true },
  { id: "t2", brandId: "ama-ltc", channel: "facebook", author: "Facebook user", preview: "What are visiting hours over Christmas?", receivedAt: at(0, 6, 15), unread: true },
  { id: "t3", brandId: "ama-corporate", channel: "linkedin", author: "LinkedIn member", preview: "Is the NP role in Ohio still open?", receivedAt: at(-1, 18, 2), unread: true },
  { id: "t4", brandId: "missouri-valley", channel: "facebook", author: "Facebook user", preview: "Thank you to the ER team last night!", receivedAt: at(-1, 9, 30), unread: false },
  { id: "t5", brandId: "st-louis-area", channel: "instagram", author: "Instagram user", preview: "Do you offer flu shots for kids?", receivedAt: at(-2, 12, 10), unread: false },
];
