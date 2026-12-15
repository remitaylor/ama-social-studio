import type { Brand } from "@/types";

const seeded = "2026-01-05T15:00:00.000Z";
const CT = "America/Chicago";

/**
 * Seed brand records, following AMA's public corporate site (ama-corp-site.vercel.app):
 * AMA Corporate; AMA Practices with its regional practice networks and hospital; AMA LTC;
 * and Post-Acute Medical Services. A few public practice locations show the deeper levels.
 * Legal entities come from the site's corporate-structure page and are informational only.
 *
 * These are only the starting point. The live list (with edits and brands created in the app)
 * comes from the org store: see src/lib/org.
 */
export const seedBrands: Brand[] = [
  { id: "ama-enterprise", name: "AMA Enterprise", shortName: "All brands", kind: "enterprise", color: "#202438", initials: "AMA", description: "American Medical Administrators and every brand in its portfolio.", legalEntity: "American Medical Administrators, Inc.", timeZone: CT, status: "active", createdAt: seeded, website: "https://ama-corp-site.vercel.app" },
  { id: "ama-corporate", name: "AMA Corporate", shortName: "AMA", parentId: "ama-enterprise", kind: "organization", color: "#7864D8", secondaryColor: "#202438", initials: "AM", description: "American Medical Administrators: corporate brand, careers and leadership news.", website: "https://ama-corp-site.vercel.app", legalEntity: "American Medical Administrators, Inc.", primaryContactId: "u-remi", timeZone: CT, status: "active", createdAt: seeded },
  { id: "ama-practices", name: "AMA Practices", shortName: "Practices", parentId: "ama-enterprise", kind: "organization", color: "#80B4E8", initials: "AP", description: "Outpatient physician practices, laboratory services and wound care programs.", website: "https://ama-corp-site.vercel.app/portfolio/ama-practices", legalEntity: "AMA Practice Management Company", primaryContactId: "u-priya", timeZone: CT, status: "active", createdAt: seeded },
  { id: "southern-primary-care", name: "Southern Primary Care", shortName: "SPC", parentId: "ama-practices", kind: "network", color: "#4F9BD9", initials: "SP", description: "Practice network in Georgia and Alabama.", website: "https://southernprimarycare.com/", legalEntity: "AMGA", primaryContactId: "u-jordan", timeZone: "America/New_York", status: "active", createdAt: seeded },
  { id: "spc-macon", name: "Southern Primary Care Macon", shortName: "SPC Macon", parentId: "southern-primary-care", kind: "practice", color: "#6FAEE0", initials: "SM", description: "Primary care practice on Bass Road in Macon, Georgia.", legalEntity: "AMGA", timeZone: "America/New_York", status: "active", createdAt: seeded },
  { id: "st-louis-area", name: "St. Louis Area", shortName: "STL", parentId: "ama-practices", kind: "network", color: "#A391EC", initials: "SL", description: "Practice network in St. Louis and North Missouri.", website: "https://ammostl.com/", legalEntity: "AMMO", primaryContactId: "u-priya", timeZone: CT, status: "active", createdAt: seeded },
  { id: "southeast-missouri", name: "Southeast Missouri", shortName: "SEMO", parentId: "ama-practices", kind: "network", color: "#E3B45C", initials: "SE", description: "Practice network in Kennett, Malden, Hayti and nearby towns.", website: "https://ammosemo.com/", legalEntity: "AMMO", primaryContactId: "u-priya", timeZone: CT, status: "active", createdAt: seeded },
  { id: "semo-mcpherson", name: "McPherson Medical and Diagnostic", shortName: "McPherson", parentId: "southeast-missouri", kind: "practice", color: "#ECC57E", initials: "MM", description: "Primary care and diagnostics in Kennett, Missouri.", legalEntity: "AMMO", timeZone: CT, status: "active", createdAt: seeded },
  { id: "missouri-valley", name: "Missouri Valley Regional Medical Center", shortName: "MVRMC", parentId: "ama-practices", kind: "hospital", color: "#E98A8A", initials: "MV", description: "Regional hospital and clinics in Marshall, Slater and Pilot Grove, managed by AMA.", website: "https://missourivalley.com/", legalEntity: "Missouri Valley Regional Medical Center", primaryContactId: "u-marcus", timeZone: CT, status: "active", createdAt: seeded },
  { id: "ama-ohio", name: "AMA Ohio", shortName: "Ohio", parentId: "ama-practices", kind: "network", color: "#5DBFB8", initials: "OH", description: "Practice network in Willard, Ohio.", website: "https://amoh.clinic/", legalEntity: "AMOH", timeZone: "America/New_York", status: "active", createdAt: seeded },
  { id: "ohio-willard", name: "Willard Medical & Diagnostic", shortName: "Willard", parentId: "ama-ohio", kind: "practice", color: "#7FCFC9", initials: "WM", description: "Medical and diagnostic practice in Willard, Ohio.", legalEntity: "AMOH", timeZone: "America/New_York", status: "active", createdAt: seeded },
  { id: "ama-ltc", name: "AMA LTC", shortName: "LTC", parentId: "ama-enterprise", kind: "organization", color: "#83CBB6", initials: "LT", description: "Long-term care and assisted living facilities across nine states.", website: "https://ama-corp-site.vercel.app/portfolio/ama-ltc", legalEntity: "AMA LTC Management Company", primaryContactId: "u-dana", timeZone: CT, status: "active", createdAt: seeded },
  { id: "post-acute-medical", name: "Post-Acute Medical Services", shortName: "PAMS", parentId: "ama-enterprise", kind: "organization", color: "#F2A58D", initials: "PA", description: "Provider services for skilled nursing facilities.", website: "https://snf-provider-site.vercel.app", primaryContactId: "u-dana", timeZone: CT, status: "active", createdAt: seeded },
];

export const ROOT_BRAND_ID = "ama-enterprise";
