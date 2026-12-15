import type { Brand, BrandId } from "@/types";

/**
 * AMA's brand structure, following the AMA corporate site (ama-corp-site.vercel.app):
 * AMA Corporate; AMA Practices with its five regional practice networks; AMA LTC;
 * and Post-Acute Medical Services (formerly the SNF Provider Program / Integrated Health Partners).
 * Records are illustrative: social accounts below are not verified connections.
 */
export const brands: Brand[] = [
  { id: "ama-enterprise", name: "AMA Enterprise", shortName: "All brands", kind: "enterprise", color: "#202438", initials: "AMA", description: "American Medical Administrators and every brand in its portfolio." },
  { id: "ama-corporate", name: "AMA Corporate", shortName: "AMA", parentId: "ama-enterprise", kind: "organization", color: "#7864D8", initials: "AM", description: "American Medical Administrators: corporate brand, careers and leadership news.", website: "https://ama-corp-site.vercel.app" },
  { id: "ama-practices", name: "AMA Practices", shortName: "Practices", parentId: "ama-enterprise", kind: "organization", color: "#80B4E8", initials: "AP", description: "Outpatient physician practices, laboratory services and wound care programs." },
  { id: "southern-primary-care", name: "Southern Primary Care", shortName: "SPC", parentId: "ama-practices", kind: "network", color: "#4F9BD9", initials: "SP", description: "Practice network in Georgia and Alabama (AMGA).", website: "https://southernprimarycare.com/" },
  { id: "st-louis-area", name: "St. Louis Area", shortName: "STL", parentId: "ama-practices", kind: "network", color: "#A391EC", initials: "SL", description: "Practice network in St. Louis and North Missouri.", website: "https://ammostl.com/" },
  { id: "southeast-missouri", name: "Southeast Missouri", shortName: "SEMO", parentId: "ama-practices", kind: "network", color: "#E3B45C", initials: "SE", description: "Practice network in Kennett, Malden, Hayti and nearby towns.", website: "https://ammosemo.com/" },
  { id: "missouri-valley", name: "Missouri Valley Regional Medical Center", shortName: "MVRMC", parentId: "ama-practices", kind: "network", color: "#E98A8A", initials: "MV", description: "Regional hospital and clinics in Marshall, Slater and Pilot Grove, managed by AMA.", website: "https://missourivalley.com/" },
  { id: "ama-ohio", name: "AMA Ohio", shortName: "Ohio", parentId: "ama-practices", kind: "network", color: "#5DBFB8", initials: "OH", description: "Practice network in Willard, Ohio.", website: "https://amoh.clinic/" },
  { id: "ama-ltc", name: "AMA LTC", shortName: "LTC", parentId: "ama-enterprise", kind: "organization", color: "#83CBB6", initials: "LT", description: "Long-term care and assisted living facilities across nine states." },
  { id: "post-acute-medical", name: "Post-Acute Medical Services", shortName: "PAMS", parentId: "ama-enterprise", kind: "organization", color: "#F2A58D", initials: "PA", description: "Provider services for skilled nursing facilities.", website: "https://snf-provider-site.vercel.app" },
];

export const brandById = Object.fromEntries(brands.map((b) => [b.id, b])) as Record<BrandId, Brand>;

export const childrenOf = (id: BrandId) => brands.filter((b) => b.parentId === id);

/** The brand plus every brand beneath it. */
export function brandScope(id: BrandId): BrandId[] {
  const out: BrandId[] = [id];
  for (const c of childrenOf(id)) out.push(...brandScope(c.id));
  return out;
}

export const isInScope = (scope: BrandId, brandId: BrandId) => brandScope(scope).includes(brandId);

/** Brands a post can belong to (everything except the enterprise umbrella). */
export const postableBrands = brands.filter((b) => b.kind !== "enterprise");
