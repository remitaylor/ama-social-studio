import type { BrandId, Channel, ChannelVariant, Post, PostStatus } from "@/types";
import { accounts } from "./accounts";
import { at } from "./demo-clock";
import { hashString, mulberry32 } from "@/lib/random";

/** Build one variant per channel using the brand's account for that channel. */
function variants(brandId: BrandId, channels: Channel[], caption: string, mediaIds: string[], withMetrics: boolean): ChannelVariant[] {
  return channels.map((channel) => {
    const account = accounts.find((a) => a.brandId === brandId && a.channel === channel);
    if (!account) throw new Error(`No ${channel} account for ${brandId}`);
    let metrics;
    if (withMetrics) {
      const rnd = mulberry32(hashString(`${caption}-${channel}`));
      const reach = Math.round(account.followers * (0.35 + rnd() * 0.9));
      const rate = channel === "instagram" ? 0.055 : channel === "linkedin" ? 0.042 : 0.031;
      const engagements = Math.round(reach * rate * (0.6 + rnd() * 1.1));
      metrics = { reach, impressions: Math.round(reach * (1.3 + rnd() * 0.5)), engagements, clicks: Math.round(engagements * (0.2 + rnd() * 0.3)) };
    }
    return { channel, accountId: account.id, caption, mediaIds, metrics };
  });
}

type Seed = {
  id: string; brandId: BrandId; title: string; status: PostStatus; channels: Channel[]; caption: string;
  media?: string[]; campaignId?: string; authorId: string; when?: [number, number, number?]; tags?: string[]; error?: string;
};

const seeds: Seed[] = [
  // Published (last 30 days)
  { id: "p-flu-walkin", brandId: "ama-corporate", title: "Walk-in flu shots at every AMA practice", status: "published", channels: ["facebook", "instagram", "linkedin"], caption: "Walk-in flu shots are available at AMA practices this week. No appointment needed, and most plans cover them at no cost.", media: ["as-primary-care"], campaignId: "cmp-flu", authorId: "u-priya", when: [-12, 11] },
  { id: "p-spc-provider", brandId: "southern-primary-care", title: "Meet our newest family physician in Macon", status: "published", channels: ["facebook", "instagram"], caption: "Please welcome the newest family physician at our Macon clinic, now accepting new patients of all ages.", media: ["as-clinic-visit"], authorId: "u-priya", when: [-9, 12] },
  { id: "p-ltc-cna", brandId: "ama-ltc", title: "CNA open house: hiring on the spot", status: "published", channels: ["facebook", "linkedin"], caption: "Join us for a CNA open house this Saturday. Meet our team, tour the facility and interview on the spot.", media: ["as-therapy"], campaignId: "cmp-careers", authorId: "u-dana", when: [-8, 10] },
  { id: "p-mv-er", brandId: "missouri-valley", title: "Our emergency department is here 24/7", status: "published", channels: ["facebook", "linkedin"], caption: "Holidays or not, the Missouri Valley emergency department is staffed around the clock by board-certified physicians.", media: ["as-emergency"], authorId: "u-priya", when: [-6, 15] },
  { id: "p-corp-np", brandId: "ama-corporate", title: "We're hiring nurse practitioners", status: "published", channels: ["linkedin"], caption: "Nurse practitioners: grow your career with a physician-led team. Openings in Missouri, Ohio and Georgia.", media: ["as-care-team"], campaignId: "cmp-careers", authorId: "u-jordan", when: [-5, 13] },
  { id: "p-pams-wound", brandId: "post-acute-medical", title: "How on-site wound care speeds healing", status: "published", channels: ["linkedin", "facebook"], caption: "On-site wound care means faster assessment, fewer hospital transfers and better outcomes for SNF residents.", media: ["as-wound-care"], campaignId: "cmp-postacute", authorId: "u-dana", when: [-4, 9] },
  { id: "p-stl-wellness", brandId: "st-louis-area", title: "Five ways to stay well this winter", status: "published", channels: ["facebook", "instagram"], caption: "Wash hands, get your flu shot, stay active, sleep well and check in on neighbors. Small habits add up this winter.", media: ["as-womens-health"], campaignId: "cmp-flu", authorId: "u-priya", when: [-3, 10] },
  { id: "p-semo-hours", brandId: "southeast-missouri", title: "New Saturday hours in Kennett", status: "published", channels: ["facebook"], caption: "Starting in January, our Kennett clinic is open Saturdays from 8 AM to noon for sick visits and checkups.", media: ["as-community"], authorId: "u-priya", when: [-2, 14] },
  { id: "p-ltc-holiday", brandId: "ama-ltc", title: "Holiday cheer at Four Seasons Living Center", status: "published", channels: ["facebook"], caption: "Our residents and staff kicked off the holidays with music, cocoa and a lot of laughs.", media: ["as-clinician-resident"], campaignId: "cmp-holiday", authorId: "u-dana", when: [-1, 16] },
  // Publishing now / failed
  { id: "p-oh-flu", brandId: "ama-ohio", title: "Flu clinic this week in Willard", status: "failed", channels: ["facebook"], caption: "Flu shots are available at our Willard clinic this week. Walk-ins welcome.", media: ["as-primary-care"], campaignId: "cmp-flu", authorId: "u-priya", when: [0, 8], error: "Demo: Facebook rejected the image size (simulated failure)." },
  // Scheduled
  { id: "p-yir-video", brandId: "ama-corporate", title: "Celebrating our care teams", status: "scheduled", channels: ["linkedin", "facebook", "instagram"], caption: "2026 at AMA: new practices, new partners and thousands of patients served. Thank you to every member of our care teams.", media: ["as-care-team"], campaignId: "cmp-yir", authorId: "u-remi", when: [0, 12] },
  { id: "p-stl-providers", brandId: "st-louis-area", title: "Meet our providers", status: "scheduled", channels: ["facebook", "instagram"], caption: "Get to know the providers caring for St. Louis families, from Florissant to Chesterfield.", media: ["as-womens-health"], authorId: "u-priya", when: [1, 10] },
  { id: "p-pams-future", brandId: "post-acute-medical", title: "The future of post-acute care", status: "scheduled", channels: ["linkedin"], caption: "Integrated primary care, wound care and psychiatry, delivered on site. Here's how post-acute care is changing.", media: ["as-care-plan"], campaignId: "cmp-postacute", authorId: "u-dana", when: [3, 9] },
  { id: "p-spc-closure", brandId: "southern-primary-care", title: "Holiday hours for all clinics", status: "scheduled", channels: ["facebook", "instagram"], caption: "All Southern Primary Care clinics close at noon on Dec 24 and reopen Dec 26. Urgent care stays open.", media: ["as-clinic-visit"], authorId: "u-priya", when: [4, 11] },
  { id: "p-mv-party", brandId: "missouri-valley", title: "Living Center holiday party recap", status: "scheduled", channels: ["facebook"], caption: "Photos from this year's Living Center holiday party. Thank you to the families and volunteers who joined us.", media: ["as-hospital-hero"], campaignId: "cmp-holiday", authorId: "u-priya", when: [6, 15] },
  { id: "p-corp-recruit-ma", brandId: "ama-corporate", title: "Hiring medical assistants in Georgia", status: "scheduled", channels: ["linkedin", "facebook"], caption: "We're hiring medical assistants across Georgia and Alabama. Apply in five minutes.", media: ["as-care-team"], campaignId: "cmp-careers", authorId: "u-jordan", when: [9, 13] },
  // Approved
  { id: "p-ltc-therapy", brandId: "ama-ltc", title: "Rehab therapy: getting residents home", status: "approved", channels: ["facebook", "linkedin"], caption: "Our therapy teams help residents rebuild strength after a hospital stay, one session at a time.", media: ["as-therapy"], authorId: "u-dana", when: [5, 10] },
  // In review
  { id: "p-mv-tour", brandId: "missouri-valley", title: "Inside our renovated surgery center", status: "in_review", channels: ["facebook", "linkedin"], caption: "Take a 60-second look inside our renovated surgery center in Marshall.", media: ["as-hospital"], authorId: "u-priya", when: [2, 11] },
  { id: "p-oh-fair", brandId: "ama-ohio", title: "Willard community health fair", status: "in_review", channels: ["facebook"], caption: "Free blood pressure checks, flu shots and family activities this Saturday in Willard.", media: ["as-community"], authorId: "u-priya", when: [4, 10] },
  { id: "p-corp-newyear", brandId: "ama-corporate", title: "Start 2027 with a wellness visit", status: "in_review", channels: ["facebook", "instagram", "linkedin"], caption: "Book your annual wellness visit and start the new year with a plan for your health.", media: ["as-primary-care"], authorId: "u-jordan", when: [8, 9] },
  { id: "p-pams-psych", brandId: "post-acute-medical", title: "Behavioral health in skilled nursing", status: "in_review", channels: ["linkedin"], caption: "Integrated psychiatry supports residents' well-being and reduces avoidable transfers. Here's our model.", media: ["as-behavioral"], campaignId: "cmp-postacute", authorId: "u-dana", when: [7, 9] },
  { id: "p-semo-lab", brandId: "southeast-missouri", title: "Same-day lab results in Hayti", status: "in_review", channels: ["facebook"], caption: "Most routine lab results are now ready the same day at our Hayti clinic.", media: ["as-lab"], authorId: "u-priya", when: [5, 13] },
  // Changes requested
  { id: "p-stl-spotlight", brandId: "st-louis-area", title: "Provider spotlight: family medicine", status: "changes_requested", channels: ["facebook", "instagram"], caption: "Why one of our physicians chose family medicine, in her own words.", media: ["as-womens-health"], authorId: "u-priya", when: [6, 14] },
  // Drafts
  { id: "p-heart-teaser", brandId: "ama-practices", title: "Heart Month teaser", status: "draft", channels: ["linkedin"], caption: "February is Heart Month. Here's what AMA Practices has planned for screenings and education.", media: ["as-primary-care"], campaignId: "cmp-heart", authorId: "u-priya", when: [3, 10] },
  { id: "p-ltc-family", brandId: "ama-ltc", title: "Family visiting tips for the holidays", status: "draft", channels: ["facebook"], caption: "Planning a holiday visit? Here's how to make it easy and safe for your loved one.", media: ["as-clinician-resident"], campaignId: "cmp-holiday", authorId: "u-dana", when: [2, 12] },
  { id: "p-corp-telehealth", brandId: "ama-corporate", title: "How to start a video visit", status: "draft", channels: ["instagram", "facebook"], caption: "Three steps to a video visit with your AMA provider.", media: ["as-clinic-visit"], authorId: "u-chris", when: [11, 12] },
  { id: "p-spc-diabetes", brandId: "southern-primary-care", title: "Free diabetes education class", status: "draft", channels: ["facebook"], caption: "Join our free monthly diabetes class for patients and families.", media: [], authorId: "u-priya" },
  // Archived
  { id: "p-corp-old", brandId: "ama-corporate", title: "Summer safety tips (archived)", status: "archived", channels: ["facebook"], caption: "Stay cool and hydrated this summer.", media: [], authorId: "u-priya", when: [-150, 10] },
];

export const posts: Post[] = seeds.map((s) => {
  const published = s.status === "published";
  const when = s.when ? at(s.when[0], s.when[1], s.when[2] ?? 0) : undefined;
  const v = variants(s.brandId, s.channels, s.caption, s.media ?? [], published);
  if (s.error) v.forEach((x) => (x.error = s.error));
  return {
    id: s.id,
    brandId: s.brandId,
    title: s.title,
    status: s.status,
    campaignId: s.campaignId,
    authorId: s.authorId,
    createdAt: at((s.when?.[0] ?? 0) - 6, 10),
    updatedAt: at(Math.min(0, (s.when?.[0] ?? 0) - 1), 15),
    scheduledAt: when,
    publishedAt: published ? when : undefined,
    mediaIds: s.media ?? [],
    variants: v,
    tags: s.tags ?? [],
  };
});

export const postById = Object.fromEntries(posts.map((p) => [p.id, p])) as Record<string, Post>;
