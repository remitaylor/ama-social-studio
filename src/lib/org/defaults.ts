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
  "post-acute-medical": ["as-care-plan", "as-wound-care", "as-behavioral"],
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

/** Illustrative positioning by audience, drawn from how the AMA corporate site describes each part of the portfolio. */
type Profile = Pick<ContentGuidelines, "audiences" | "voice" | "toneTraits" | "preferredTerms" | "avoidTerms" | "ctas" | "disclaimers" | "pillars"> & { tags: string[] };

const PATIENT_SENSITIVE = [
  "Never include patient or resident names, faces or details without documented consent.",
  "Route clinical or outcome claims to compliance review.",
  "Don't respond to individual care questions publicly. Move them to a private channel.",
];

const profiles: Record<"corporate" | "practices" | "ltc" | "postacute" | "patient" | "hospital", Profile> = {
  corporate: {
    audiences: ["Healthcare owners and physician groups exploring partnership", "Healthcare organizations and strategic partners", "Current and prospective team members"],
    voice: "Confident, physician-led and plain-spoken. Speak to healthcare owners and partners as peers, focused on stronger organizations rather than sales language.",
    toneTraits: ["Credible", "Collaborative", "Forward-looking"],
    preferredTerms: ["physician-led", "continuum of care", "healthcare organizations", "partners", "shared resources"],
    avoidTerms: ["guarantee", "best in the industry", "takeover", "cheap"],
    ctas: ["Partner with AMA", "Explore careers at AMA", "Learn more about the AMA platform"],
    disclaimers: [],
    pillars: ["The AMA model", "Partnerships", "Our people and careers", "Impact and insights"],
    tags: ["#HealthcareLeadership", "#PhysicianLed"],
  },
  practices: {
    audiences: ["Independent practices and physician owners", "Referring providers", "Prospective clinical and administrative staff"],
    voice: "Supportive and practical. Emphasize keeping clinical autonomy while gaining resources and expertise.",
    toneTraits: ["Supportive", "Practical", "Clinician-first"],
    preferredTerms: ["practice partners", "clinical programs", "care teams", "outpatient care"],
    avoidTerms: ["guarantee", "cure", "best in the state"],
    ctas: ["Talk with us about practice partnership", "Explore careers", "Find a practice near you"],
    disclaimers: [],
    pillars: ["Practice partnership", "Clinical programs", "Our care teams", "Careers"],
    tags: ["#PrimaryCare", "#PhysicianLed"],
  },
  ltc: {
    audiences: ["Skilled nursing and assisted living operators", "Facility administrators and directors of nursing", "Prospective nurses, CNAs and clinical staff", "Residents' families (secondary)"],
    voice: "Steady, respectful and operationally credible. Speak to facility leaders about quality care and operational excellence.",
    toneTraits: ["Respectful", "Dependable", "Quality-focused"],
    preferredTerms: ["residents", "facility partners", "care teams", "quality care", "operational support"],
    avoidTerms: ["guarantee", "five-star (unless verified)", "nursing home patients", "cheap"],
    ctas: ["Talk with our team about management support", "Explore careers in long-term care"],
    disclaimers: [],
    pillars: ["Quality care", "Facility partnerships", "Our people", "Careers"],
    tags: ["#LongTermCare", "#SkilledNursing"],
  },
  postacute: {
    audiences: ["Skilled nursing facility administrators and directors of nursing", "Facility operators and ownership groups", "Attending physicians and clinical partners", "Prospective physicians and nurse practitioners"],
    voice: "Clinical, collaborative and partner-focused. Describe on-site provider services in terms of continuity, responsiveness and support for facility teams.",
    toneTraits: ["Clinical", "Collaborative", "Responsive"],
    preferredTerms: ["on-site providers", "facility partners", "embedded care teams", "continuity of care", "residents"],
    avoidTerms: ["walk-in", "guaranteed outcomes", "reduce readmissions by (unverified figures)", "cure"],
    ctas: ["Request a conversation about provider services for your facility", "Join our provider team"],
    disclaimers: [],
    pillars: ["On-site provider services", "Partnering with facilities", "Clinical quality", "Careers for clinicians"],
    tags: ["#PostAcuteCare", "#SkilledNursing"],
  },
  patient: {
    audiences: ["Patients and families in the communities served", "Prospective patients", "Referring providers"],
    voice: "Warm, clear and reassuring. Plain language a patient's family would understand.",
    toneTraits: ["Caring", "Confident", "Plain-spoken"],
    preferredTerms: ["care team", "patients and families", "appointment"],
    avoidTerms: ["cure", "guarantee", "best in the state"],
    ctas: ["Call to schedule an appointment", "Learn more on our website"],
    disclaimers: ["This post is for general information and is not medical advice."],
    pillars: ["Community", "Our people", "Health tips", "Services and access"],
    tags: ["#CommunityHealth"],
  },
  hospital: {
    audiences: ["Patients and visitors", "Community members", "Prospective staff"],
    voice: "Calm, clear and community-minded. Be precise about services, hours and locations.",
    toneTraits: ["Reassuring", "Clear", "Community-minded"],
    preferredTerms: ["care team", "patients and visitors", "our community"],
    avoidTerms: ["cure", "guarantee", "best in the state"],
    ctas: ["Learn more about our services", "Explore careers at the hospital"],
    disclaimers: ["This post is for general information and is not medical advice. In an emergency, call 911."],
    pillars: ["Community", "Our people", "Services and access", "Health tips"],
    tags: ["#CommunityHealth"],
  },
};

function profileFor(brand: Brand): Profile {
  if (brand.id === "post-acute-medical") return profiles.postacute;
  if (brand.id === "ama-ltc") return profiles.ltc;
  if (brand.id === "ama-practices") return profiles.practices;
  if (brand.kind === "enterprise" || brand.id === "ama-corporate") return profiles.corporate;
  if (brand.kind === "hospital") return profiles.hospital;
  if (brand.kind === "organization" || brand.kind === "subsidiary") return profiles.corporate;
  return profiles.patient;
}

const brandTag = (b: Brand) => "#" + b.name.replace(/&/g, "and").replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");

export function defaultGuidelines(brand: Brand): ContentGuidelines {
  const p = profileFor(brand);
  return {
    brandId: brand.id,
    description: brand.description,
    mission: "",
    audiences: p.audiences,
    voice: p.voice,
    toneTraits: p.toneTraits,
    preferredTerms: p.preferredTerms,
    avoidTerms: p.avoidTerms,
    // Never invented: approved messaging only exists once marketing adds it.
    approvedMessages: [],
    ctas: p.ctas,
    hashtags: [brandTag(brand), ...p.tags],
    disclaimers: p.disclaimers,
    sensitive: PATIENT_SENSITIVE,
    pillars: p.pillars,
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
