import type { SocialAccount } from "@/types";
import { at } from "./demo-clock";

/** Illustrative Facebook, Instagram and LinkedIn accounts. None are real connections. */
export const accounts: SocialAccount[] = [
  { id: "acc-corp-li", brandId: "ama-corporate", channel: "linkedin", handle: "american-medical-administrators", displayName: "American Medical Administrators", followers: 9840, status: "connected", accountType: "company_page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-corp-fb", brandId: "ama-corporate", channel: "facebook", handle: "AMAHealthcare", displayName: "American Medical Administrators", followers: 4120, status: "connected", accountType: "page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-corp-li-careers", brandId: "ama-corporate", channel: "linkedin", handle: "ama-careers", displayName: "AMA Careers", followers: 1460, status: "connected", accountType: "company_page", lastSyncAt: at(0, 7, 55), statusNote: undefined, isDemo: true },
  { id: "acc-corp-ig", brandId: "ama-corporate", channel: "instagram", handle: "@ama.healthcare", displayName: "AMA", followers: 2310, status: "connected", accountType: "business_profile", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-prac-li", brandId: "ama-practices", channel: "linkedin", handle: "ama-practices", displayName: "AMA Practices", followers: 1980, status: "connected", accountType: "company_page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-spc-fb", brandId: "southern-primary-care", channel: "facebook", handle: "SouthernPrimaryCareGA", displayName: "Southern Primary Care", followers: 6420, status: "connected", accountType: "page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-spc-ig", brandId: "southern-primary-care", channel: "instagram", handle: "@southernprimarycare", displayName: "Southern Primary Care", followers: 2890, status: "connected", accountType: "business_profile", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-stl-fb", brandId: "st-louis-area", channel: "facebook", handle: "AMMOStLouis", displayName: "AM Missouri – St. Louis", followers: 3180, status: "connected", accountType: "page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-stl-ig", brandId: "st-louis-area", channel: "instagram", handle: "@ammo.stlouis", displayName: "AM Missouri – St. Louis", followers: 1240, status: "connected", accountType: "business_profile", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-semo-fb", brandId: "southeast-missouri", channel: "facebook", handle: "AMMOSEMO", displayName: "AM Missouri – Southeast", followers: 2760, status: "connected", accountType: "page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-mv-fb", brandId: "missouri-valley", channel: "facebook", handle: "MissouriValleyRMC", displayName: "Missouri Valley Regional Medical Center", followers: 5240, status: "connected", accountType: "page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-mv-ig", brandId: "missouri-valley", channel: "instagram", handle: "@missourivalleyrmc", displayName: "Missouri Valley RMC", followers: 1460, status: "needs_reconnect", accountType: "business_profile", lastSyncAt: at(-6, 9, 10), statusNote: "Access token expired. Reconnect the account to resume syncing.", isDemo: true },
  { id: "acc-mv-li", brandId: "missouri-valley", channel: "linkedin", handle: "missouri-valley-rmc", displayName: "Missouri Valley Regional Medical Center", followers: 1120, status: "connected", accountType: "company_page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-oh-fb", brandId: "ama-ohio", channel: "facebook", handle: "AMOhioWillard", displayName: "AM Ohio – Willard", followers: 1380, status: "connected", accountType: "page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-oh-li", brandId: "ama-ohio", channel: "linkedin", handle: "am-ohio", displayName: "AM Ohio", followers: 0, status: "not_connected", accountType: "company_page", isDemo: true },
  { id: "acc-ltc-fb", brandId: "ama-ltc", channel: "facebook", handle: "AMALongTermCare", displayName: "AMA LTC", followers: 3560, status: "connected", accountType: "page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-ltc-li", brandId: "ama-ltc", channel: "linkedin", handle: "ama-ltc", displayName: "AMA LTC", followers: 1730, status: "connected", accountType: "company_page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-pams-li", brandId: "post-acute-medical", channel: "linkedin", handle: "post-acute-medical-services", displayName: "Post-Acute Medical Services", followers: 1440, status: "connected", accountType: "company_page", lastSyncAt: at(0, 7, 55), isDemo: true },
  { id: "acc-pams-fb", brandId: "post-acute-medical", channel: "facebook", handle: "PostAcuteMedical", displayName: "Post-Acute Medical Services", followers: 860, status: "connected", accountType: "page", lastSyncAt: at(0, 7, 55), isDemo: true },
  // Additional states for designing account health (no analytics history).
  { id: "acc-semo-ig", brandId: "southeast-missouri", channel: "instagram", accountType: "business_profile", handle: "@ammo.semo", displayName: "AM Missouri – Southeast", followers: 940, status: "error", lastSyncAt: at(-2, 6, 0), statusNote: "Sync failed: the platform returned a permissions error (simulated).", isDemo: true },
  { id: "acc-ltc-ig", brandId: "ama-ltc", channel: "instagram", accountType: "business_profile", handle: "@amaltc", displayName: "AMA LTC", followers: 1210, status: "disconnected", lastSyncAt: at(-21, 12, 0), statusNote: "Disconnected by an administrator.", isDemo: true },
  { id: "acc-mv-gbp", brandId: "missouri-valley", channel: "google_business", accountType: "location_profile", handle: "Missouri Valley RMC – Marshall", displayName: "Missouri Valley Regional Medical Center", followers: 0, status: "not_connected", isDemo: true },
];

/** Seed records only; the live list comes from the org store (src/lib/org). */
export const seedAccounts = accounts;

export const accountById = Object.fromEntries(accounts.map((a) => [a.id, a])) as Record<string, SocialAccount>;
