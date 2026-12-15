import { hashString, mulberry32 } from "@/lib/random";

/**
 * Competitor benchmarking demo data.
 * Competitors are FICTIONAL placeholders, not real organizations. Real tracking would read public
 * page metrics through platform APIs or a social listening provider; nothing is fetched here.
 */

export type CompPlatform = "facebook" | "instagram" | "linkedin";
export const COMP_PLATFORMS: CompPlatform[] = ["facebook", "instagram", "linkedin"];

export const TOPICS = [
  { id: "careers", label: "Recruiting & careers" },
  { id: "education", label: "Health education" },
  { id: "community", label: "Community & events" },
  { id: "expertise", label: "Clinical expertise" },
  { id: "growth", label: "Partnerships & growth" },
  { id: "culture", label: "Team spotlights & culture" },
  { id: "milestones", label: "Awards & milestones" },
  { id: "postacute", label: "Senior & post-acute care" },
] as const;
export type TopicId = (typeof TOPICS)[number]["id"];

export type Org = {
  id: string;
  name: string;
  short: string;
  segment: string;
  color: string;
  self?: boolean;
  /** followers per platform at period end */
  followers: Record<CompPlatform, number>;
  /** posts per week per platform */
  cadence: Record<CompPlatform, number>;
  /** engagement rate per post (engagements / followers) per platform */
  rate: Record<CompPlatform, number>;
  /** 30-day follower growth */
  growth: number;
  /** relative share of posts by topic (normalized later) */
  mix: Partial<Record<TopicId, number>>;
  /** engagement multiplier by topic vs. the org's own average */
  lift: Partial<Record<TopicId, number>>;
};

export const ORGS: Org[] = [
  {
    id: "ama", name: "AMA (all brands)", short: "AMA", segment: "Physician-led management & post-acute", color: "var(--color-violet)", self: true,
    followers: { facebook: 41200, instagram: 14800, linkedin: 22900 },
    cadence: { facebook: 6, instagram: 4, linkedin: 3 },
    rate: { facebook: 0.018, instagram: 0.034, linkedin: 0.027 },
    growth: 0.021,
    mix: { careers: 18, education: 22, community: 16, expertise: 10, growth: 12, culture: 10, milestones: 7, postacute: 5 },
    lift: { culture: 1.5, careers: 1.2, education: 0.8, growth: 0.9, community: 1.1, milestones: 1.3, expertise: 1, postacute: 1 },
  },
  {
    id: "meridian", name: "Meridian Physician Partners", short: "Meridian", segment: "Physician practice management", color: "#0ea5e9",
    followers: { facebook: 52800, instagram: 21400, linkedin: 31800 },
    cadence: { facebook: 7, instagram: 6, linkedin: 5 },
    rate: { facebook: 0.021, instagram: 0.041, linkedin: 0.033 },
    growth: 0.034,
    mix: { careers: 26, education: 12, community: 10, expertise: 14, growth: 18, culture: 14, milestones: 6 },
    lift: { careers: 1.4, culture: 1.7, growth: 1.1, expertise: 1.2, education: 0.7, community: 0.9, milestones: 1.2 },
  },
  {
    id: "crestline", name: "Crestline Health Management", short: "Crestline", segment: "Multi-site primary care", color: "#f97316",
    followers: { facebook: 63500, instagram: 18900, linkedin: 12400 },
    cadence: { facebook: 9, instagram: 5, linkedin: 2 },
    rate: { facebook: 0.015, instagram: 0.029, linkedin: 0.019 },
    growth: 0.012,
    mix: { education: 34, community: 24, careers: 10, culture: 8, milestones: 8, expertise: 12, growth: 4 },
    lift: { community: 1.5, education: 1.1, culture: 1.3, careers: 0.9, expertise: 0.8, milestones: 1, growth: 0.7 },
  },
  {
    id: "northstar", name: "NorthStar Senior Care Partners", short: "NorthStar", segment: "Post-acute & long-term care", color: "#10b981",
    followers: { facebook: 28600, instagram: 9800, linkedin: 17300 },
    cadence: { facebook: 5, instagram: 3, linkedin: 4 },
    rate: { facebook: 0.024, instagram: 0.038, linkedin: 0.029 },
    growth: 0.026,
    mix: { postacute: 30, careers: 20, culture: 16, community: 12, expertise: 12, milestones: 6, growth: 4 },
    lift: { postacute: 1.2, culture: 1.6, careers: 1.3, community: 1.2, expertise: 0.9, milestones: 1.1, growth: 0.8 },
  },
  {
    id: "keystone", name: "Keystone Medical Group", short: "Keystone", segment: "Hospital & specialty network", color: "#e11d48",
    followers: { facebook: 47100, instagram: 12600, linkedin: 26200 },
    cadence: { facebook: 6, instagram: 3, linkedin: 4 },
    rate: { facebook: 0.016, instagram: 0.026, linkedin: 0.024 },
    growth: 0.009,
    mix: { expertise: 28, milestones: 20, growth: 16, education: 14, careers: 12, community: 6, culture: 4 },
    lift: { milestones: 1.3, expertise: 1.1, growth: 1, education: 0.8, careers: 1.1, community: 1.2, culture: 1.4 },
  },
];

export type Metrics = { followers: number; posts: number; engagements: number; perPost: number; rate: number; growth: number };

export function orgMetrics(o: Org, platforms: CompPlatform[], days: number): Metrics {
  const weeks = days / 7;
  let followers = 0, posts = 0, engagements = 0;
  for (const p of platforms) {
    const n = Math.round(o.cadence[p] * weeks);
    followers += o.followers[p];
    posts += n;
    engagements += n * o.followers[p] * o.rate[p];
  }
  return { followers, posts, engagements, perPost: posts ? engagements / posts : 0, rate: posts && followers ? engagements / posts / followers : 0, growth: o.growth * (days / 30) };
}

export function topicShare(o: Org): Record<TopicId, number> {
  const total = Object.values(o.mix).reduce((a, b) => a + (b ?? 0), 0) || 1;
  return Object.fromEntries(TOPICS.map((t) => [t.id, (o.mix[t.id] ?? 0) / total])) as Record<TopicId, number>;
}

/** Weekly engagement-rate trend (deterministic) for the chart. */
export function rateTrend(o: Org, platforms: CompPlatform[], days: number) {
  const base = orgMetrics(o, platforms, days).rate;
  const rnd = mulberry32(hashString(o.id + platforms.join()));
  const weeks = Math.round(days / 7);
  return Array.from({ length: weeks }, (_, i) => base * (0.85 + rnd() * 0.3) * (1 + (o.growth - 0.02) * i * 0.6));
}

export type CompPost = { id: string; orgId: string; platform: CompPlatform; topic: TopicId; text: string; daysAgo: number; format: "Image" | "Video" | "Carousel" | "Text" | "Link" };

export const COMPETITOR_POSTS: CompPost[] = [
  { id: "cp1", orgId: "meridian", platform: "linkedin", topic: "careers", format: "Video", daysAgo: 2, text: "“I joined for the autonomy and stayed for the team.” Three of our physician partners talk about what practice ownership looks like after joining a larger group." },
  { id: "cp2", orgId: "northstar", platform: "facebook", topic: "culture", format: "Image", daysAgo: 3, text: "Shout-out to our night-shift nurses this week. Thank you for the care you show residents and families every single night." },
  { id: "cp3", orgId: "crestline", platform: "facebook", topic: "community", format: "Carousel", daysAgo: 4, text: "Photos from Saturday's back-to-school health fair: free sports physicals, vision screenings and a lot of happy kids." },
  { id: "cp4", orgId: "keystone", platform: "linkedin", topic: "milestones", format: "Image", daysAgo: 5, text: "Proud to share that our cardiac program earned national recognition for quality outcomes for the third year in a row." },
  { id: "cp5", orgId: "meridian", platform: "instagram", topic: "culture", format: "Carousel", daysAgo: 6, text: "Meet the front desk team who greet thousands of patients every month. Swipe for their best advice on a calm, on-time visit." },
  { id: "cp6", orgId: "crestline", platform: "instagram", topic: "education", format: "Video", daysAgo: 7, text: "Flu or cold? Our family medicine team breaks down the difference in 30 seconds, and when you should come in." },
  { id: "cp7", orgId: "northstar", platform: "linkedin", topic: "postacute", format: "Link", daysAgo: 9, text: "New article: five ways hospitals and skilled nursing facilities can cut avoidable readmissions with better handoffs." },
  { id: "cp8", orgId: "meridian", platform: "linkedin", topic: "growth", format: "Image", daysAgo: 10, text: "Welcome to the newest practices joining our network this quarter. Together we're expanding access across four states." },
  { id: "cp9", orgId: "keystone", platform: "facebook", topic: "expertise", format: "Video", daysAgo: 12, text: "Ask the specialist: our orthopedic surgeons answer your most common questions about joint replacement recovery." },
  { id: "cp10", orgId: "northstar", platform: "instagram", topic: "careers", format: "Image", daysAgo: 13, text: "Now hiring CNAs and LPNs. Sign-on bonuses, flexible schedules and tuition support. Link in bio to apply." },
  { id: "cp11", orgId: "crestline", platform: "linkedin", topic: "careers", format: "Text", daysAgo: 15, text: "We're looking for a medical director for our new clinic. If you love mentoring and building teams, let's talk." },
  { id: "cp12", orgId: "keystone", platform: "instagram", topic: "community", format: "Image", daysAgo: 18, text: "Our team laced up for the annual community 5K, raising funds for local cancer support programs." },
];

export function postEngagement(p: CompPost): number {
  const o = ORGS.find((x) => x.id === p.orgId)!;
  const rnd = mulberry32(hashString(p.id));
  const fmt = p.format === "Video" ? 1.35 : p.format === "Carousel" ? 1.25 : p.format === "Text" ? 0.8 : 1;
  return Math.round(o.followers[p.platform] * o.rate[p.platform] * (o.lift[p.topic] ?? 1) * fmt * (0.8 + rnd() * 0.6));
}

/** Rule-based observations computed from the benchmark data (not AI). */
export function insights(platforms: CompPlatform[], days: number) {
  const self = ORGS.find((o) => o.self)!;
  const comps = ORGS.filter((o) => !o.self);
  const selfShare = topicShare(self);
  const out: { title: string; detail: string; tone: "opportunity" | "strength" | "watch" }[] = [];
  // Topic where competitors get the most lift and AMA posts less.
  const gaps = TOPICS.map((t) => {
    const compShare = comps.reduce((a, o) => a + topicShare(o)[t.id], 0) / comps.length;
    const compLift = comps.reduce((a, o) => a + (o.lift[t.id] ?? 1), 0) / comps.length;
    return { t, compShare, compLift, selfShare: selfShare[t.id], selfLift: self.lift[t.id] ?? 1 };
  });
  const gap = [...gaps].sort((a, b) => b.compLift * (b.compShare - b.selfShare + 0.2) - a.compLift * (a.compShare - a.selfShare + 0.2))[0];
  out.push({ tone: "opportunity", title: `Competitors lean into ${gap.t.label.toLowerCase()}`, detail: `${Math.round(gap.compShare * 100)}% of competitor posts vs. ${Math.round(gap.selfShare * 100)}% of ours, and those posts earn about ${gap.compLift.toFixed(1)}× their usual engagement.` });
  const strength = [...gaps].sort((a, b) => b.selfLift - a.selfLift)[0];
  out.push({ tone: "strength", title: `Our ${strength.t.label.toLowerCase()} posts outperform`, detail: `They earn ${strength.selfLift.toFixed(1)}× our average engagement but are only ${Math.round(strength.selfShare * 100)}% of what we post. Consider posting them more often.` });
  const m = ORGS.map((o) => ({ o, m: orgMetrics(o, platforms, days) }));
  const selfM = m.find((x) => x.o.self)!.m;
  const avgPosts = m.filter((x) => !x.o.self).reduce((a, x) => a + x.m.posts, 0) / comps.length;
  if (selfM.posts < avgPosts) out.push({ tone: "watch", title: "We post less often than the average competitor", detail: `${selfM.posts} posts vs. an average of ${Math.round(avgPosts)} in this period on the selected platforms.` });
  else out.push({ tone: "watch", title: "We post as often as competitors or more", detail: `${selfM.posts} posts vs. an average of ${Math.round(avgPosts)}. Focus on engagement per post rather than volume.` });
  return out;
}
