import type { User } from "@/types";

/** Fictional team members. Remi is the signed-in demo user. */
export const users: User[] = [
  { id: "u-remi", name: "Remi Taylor", initials: "RT", title: "Marketing Lead", role: "admin", brandIds: [], avatarColor: "#7864D8" },
  { id: "u-jordan", name: "Jordan Ellis", initials: "JE", title: "Content Manager", role: "approver", brandIds: [], avatarColor: "#4F9BD9" },
  { id: "u-priya", name: "Priya Nair", initials: "PN", title: "Social Media Specialist", role: "editor", brandIds: ["ama-practices", "southern-primary-care", "st-louis-area", "southeast-missouri", "missouri-valley", "ama-ohio"], avatarColor: "#E3B45C" },
  { id: "u-marcus", name: "Marcus Hall", initials: "MH", title: "Compliance Reviewer", role: "approver", brandIds: [], avatarColor: "#2E7D68" },
  { id: "u-dana", name: "Dana Brooks", initials: "DB", title: "Brand Manager, LTC & Post-Acute", role: "editor", brandIds: ["ama-ltc", "post-acute-medical"], avatarColor: "#E98A8A" },
  { id: "u-chris", name: "Chris Vega", initials: "CV", title: "Designer", role: "editor", brandIds: [], avatarColor: "#5DBFB8" },
];

export const currentUser = users[0];
export const userById = Object.fromEntries(users.map((u) => [u.id, u])) as Record<string, User>;
