import type { Campaign } from "@/types";
import { at } from "./demo-clock";

export const campaigns: Campaign[] = [
  { id: "cmp-flu", name: "Flu Season 2026", brandIds: ["ama-corporate", "southern-primary-care", "st-louis-area", "southeast-missouri", "missouri-valley", "ama-ohio"], objective: "Drive walk-in flu shots at AMA practices.", startDate: at(-45), endDate: at(45), status: "active", ownerId: "u-priya", color: "#80B4E8" },
  { id: "cmp-careers", name: "Join Our Team", brandIds: ["ama-corporate", "ama-ltc", "post-acute-medical"], objective: "Recruit nurses, CNAs and nurse practitioners.", startDate: at(-60), endDate: at(60), status: "active", ownerId: "u-jordan", color: "#7864D8" },
  { id: "cmp-yir", name: "2026 Year in Review", brandIds: ["ama-corporate", "ama-practices"], objective: "Celebrate the year's growth across AMA.", startDate: at(-7), endDate: at(14), status: "active", ownerId: "u-remi", color: "#F1CC80" },
  { id: "cmp-holiday", name: "Holidays at Our Facilities", brandIds: ["ama-ltc", "missouri-valley"], objective: "Share resident and staff holiday moments (with consent).", startDate: at(-10), endDate: at(12), status: "active", ownerId: "u-dana", color: "#83CBB6" },
  { id: "cmp-postacute", name: "Post-Acute Care Explained", brandIds: ["post-acute-medical"], objective: "Educate SNF partners on integrated provider services.", startDate: at(-20), endDate: at(40), status: "active", ownerId: "u-dana", color: "#F2A58D" },
  { id: "cmp-heart", name: "Heart Month 2027", brandIds: ["ama-practices", "southern-primary-care", "st-louis-area", "southeast-missouri", "missouri-valley", "ama-ohio"], objective: "Promote heart screenings in February.", startDate: at(48), endDate: at(75), status: "planning", ownerId: "u-priya", color: "#E98A8A" },
];

export const campaignById = Object.fromEntries(campaigns.map((c) => [c.id, c])) as Record<string, Campaign>;
