import type { Asset } from "@/types";
import { at } from "./demo-clock";

/** Media library records. Photos are AI-generated placeholders from AMA's prototype sites. */
const img = (id: string, name: string, file: string, alt: string, brandId: Asset["brandId"], tags: string[], daysAgo: number, uploadedBy = "u-chris"): Asset => ({
  id, name, type: "image", src: `/media/${file}.jpg`, alt, brandId, tags, approved: true, uploadedBy, uploadedAt: at(-daysAgo, 10), width: 800, height: 600, size: 180_000 + (daysAgo * 9137) % 120_000,
});

export const assets: Asset[] = [
  img("as-care-team", "Care team huddle", "care-team", "A care team reviewing a plan together", "ama-corporate", ["team", "careers"], 30),
  img("as-wound-care", "Wound care visit", "wound-care", "A nurse checking a dressing on a resident's forearm", "post-acute-medical", ["wound care"], 5, "u-dana"),
  img("as-primary-care", "Primary care consult", "primary-care", "A physician talking with a patient", "ama-practices", ["primary care"], 40),
  img("as-lab", "Lab services", "lab", "Laboratory staff processing samples", "ama-practices", ["lab"], 52),
  img("as-behavioral", "Behavioral health session", "behavioral", "A clinician in a calm counseling session", "post-acute-medical", ["behavioral health"], 22, "u-dana"),
  img("as-clinician-resident", "Clinician and resident", "clinician-resident", "A clinician smiling with an older resident", "ama-ltc", ["residents"], 18, "u-dana"),
  img("as-therapy", "Rehab therapy", "therapy", "A therapist helping a patient with exercises", "ama-ltc", ["therapy"], 26, "u-dana"),
  img("as-facility", "Facility exterior", "facility", "A skilled nursing facility entrance", "ama-ltc", ["facility"], 60, "u-dana"),
  img("as-care-plan", "Care plan review", "care-plan", "Clinicians reviewing a care plan on a tablet", "post-acute-medical", ["care plan"], 14, "u-dana"),
  img("as-hospital", "Hospital campus", "hospital", "Missouri Valley Regional Medical Center building", "missouri-valley", ["facility"], 45, "u-priya"),
  img("as-hospital-hero", "Hospital at dusk", "hospital-hero", "Hospital entrance at dusk", "missouri-valley", ["facility"], 45, "u-priya"),
  img("as-emergency", "Emergency department", "emergency", "Emergency department entrance sign", "missouri-valley", ["emergency"], 33, "u-priya"),
  img("as-clinic-visit", "Clinic visit", "clinic-visit", "A provider greeting a patient in an exam room", "southern-primary-care", ["primary care"], 12, "u-priya"),
  img("as-womens-health", "Women's health", "womens-health", "A provider smiling in a clinic room", "st-louis-area", ["womens health"], 9, "u-priya"),
  img("as-community", "Community member", "community", "A smiling older man outdoors", "southeast-missouri", ["community"], 16, "u-priya"),
];

export const assetById = Object.fromEntries(assets.map((a) => [a.id, a])) as Record<string, Asset>;
