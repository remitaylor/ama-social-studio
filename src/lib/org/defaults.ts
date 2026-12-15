import type { ApprovalPreferences, Brand, BrandKit, BrandTeamMember, ContentGuidelines } from "@/types";
import { DEMO_TODAY } from "@/data/demo-clock";

/**
 * ILLUSTRATIVE defaults shown until a brand's kit, guidelines, team or approval settings are edited.
 * Nothing here is an official AMA logo, guideline or compliance policy. The UI labels it as illustrative.
 */

const stamp = DEMO_TODAY.toISOString();

const imageryByKind: Record<string, string[]> = {
  "ama-corporate": ["as-care-team", "as-clinician-resident", "as-community"],
  "ama-ltc": ["as-therapy", "as-facility", "as-care-plan"],
  "post-acute-medical": ["as-wound-care", "as-care-plan", "as-therapy"],
  "missouri-valley": ["as-hospital-hero", "as-emergency", "as-hospital"],
};

export function defaultKit(brand: Brand): BrandKit {
  return {
    brandId: brand.id,
    logos: {
      primary: { label: `${brand.name} wordmark`, note: "Awaiting approved file from marketing. Initials shown as a placeholder." },
      mark: { label: `${brand.initials} monogram`, note: "Generated placeholder mark." },
    },
    colors: [
      { id: "c-primary", name: "Primary", hex: brand.color.toUpperCase(), role: "primary" },
      { id: "c-secondary", name: "Secondary", hex: (brand.secondaryColor ?? "#202438").toUpperCase(), role: "secondary" },
      { id: "c-accent", name: "Soft accent", hex: "#EEE9FC", role: "accent" },
    ],
    typography: { heading: "Plus Jakarta Sans", body: "Plus Jakarta Sans", notes: "Illustrative. Replace with the brand's approved typefaces." },
    documents: [],
    imageryAssetIds: imageryByKind[brand.id] ?? ["as-primary-care", "as-clinic-visit", "as-lab"],
    approval: "illustrative",
    updatedAt: brand.createdAt,
  };
}

const audienceByKind: Record<string, string[]> = {
  organization: ["Current and prospective employees", "Healthcare partners", "Local communities"],
  network: ["Patients and families in the network's communities", "Prospective patients", "Referring providers"],
  practice: ["Patients of the practice", "Families in the surrounding area"],
  hospital: ["Patients and visitors", "Community members", "Prospective staff"],
};

export function defaultGuidelines(brand: Brand): ContentGuidelines {
  return {
    brandId: brand.id,
    description: brand.description,
    mission: "",
    audiences: audienceByKind[brand.kind] ?? ["Patients and families", "Community members"],
    voice: "Warm, clear and reassuring. Plain language a patient's family would understand.",
    toneTraits: ["Caring", "Confident", "Plain-spoken"],
    preferredTerms: ["care team", "patients and families", "appointment"],
    avoidTerms: ["cure", "guarantee", "best in the state"],
    approvedMessages: [],
    ctas: ["Call to schedule", "Learn more on our website", "Walk-ins welcome"],
    hashtags: [],
    disclaimers: ["This post is for general information and is not medical advice."],
    sensitive: [
      "Never include patient names, faces or details without documented consent.",
      "Route clinical or outcome claims to compliance review.",
      "Don't respond to individual care questions publicly. Move them to a private channel.",
    ],
    pillars: ["Community", "Our people", "Health tips", "Services and access"],
    approval: "illustrative",
    updatedAt: stamp,
  };
}

/** Seeded assignments based on the demo users' brand responsibilities. */
export function defaultTeam(brand: Brand): BrandTeamMember[] {
  const team: BrandTeamMember[] = [
    { userId: "u-remi", role: "brand_lead", responsibilities: "Marketing oversight and final sign-off", canApprove: true, status: "active" },
    { userId: "u-jordan", role: "brand_approver", responsibilities: "Editorial review", canApprove: true, status: "active" },
  ];
  if (brand.isLocal) return team.slice(0, 1);
  const practices = ["ama-practices", "southern-primary-care", "spc-macon", "st-louis-area", "southeast-missouri", "semo-mcpherson", "missouri-valley", "ama-ohio", "ohio-willard"];
  if (practices.includes(brand.id)) team.push({ userId: "u-priya", role: "contributor", responsibilities: "Drafts and schedules network content", canApprove: false, status: "active" });
  if (brand.id === "ama-ltc" || brand.id === "post-acute-medical") team.push({ userId: "u-dana", role: "contributor", responsibilities: "Facility stories and provider updates", canApprove: false, status: "active" });
  if (brand.id === "post-acute-medical" || brand.id === "missouri-valley") team.push({ userId: "u-marcus", role: "compliance_reviewer", responsibilities: "Reviews clinical and patient-related content", canApprove: true, status: "active" });
  team.push({ userId: "u-chris", role: "contributor", responsibilities: "Graphics and photography", canApprove: false, status: "active" });
  return team;
}

export function defaultApprovalPrefs(brand: Brand): ApprovalPreferences {
  const clinical = brand.kind === "hospital" || brand.id === "post-acute-medical";
  return { requireMarketing: true, requireBrandRep: false, requireCompliance: clinical, allowBypass: false, bypassUserIds: [] };
}
