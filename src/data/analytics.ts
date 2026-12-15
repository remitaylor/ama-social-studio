import type { BrandId, Channel, DailyStat } from "@/types";
import { accounts } from "./accounts";
import { dayKey } from "./demo-clock";
import { hashString, mulberry32 } from "@/lib/random";

/**
 * DEMO DATA. Deterministic daily results for every connected demo account,
 * 180 days ending on DEMO_TODAY, so a 90-day range can be compared with the 90 days before it.
 * Followers at the last day equal the account's `followers` value.
 */
export const HISTORY_DAYS = 180;

const ENGAGEMENT: Record<Channel, number> = { facebook: 0.034, instagram: 0.058, linkedin: 0.046 };
const REACH_SHARE: Record<Channel, number> = { facebook: 0.16, instagram: 0.21, linkedin: 0.13 };

/** Only seeded accounts that were syncing have history; error/disconnected/new accounts start at zero. */
const HAS_HISTORY = new Set(["connected", "needs_reconnect"]);

function build(): DailyStat[] {
  const out: DailyStat[] = [];
  for (const acc of accounts) {
    if (!HAS_HISTORY.has(acc.status) || acc.followers === 0) continue;
    if (acc.channel !== "facebook" && acc.channel !== "instagram" && acc.channel !== "linkedin") continue;
    const channel: Channel = acc.channel;
    const rnd = mulberry32(hashString(acc.id));
    const growth = 0.14 + rnd() * 0.2;
    const start = acc.followers / (1 + growth);
    const wavePhase = rnd() * Math.PI * 2;
    const waveLen = 18 + rnd() * 14;

    // Pass 1: daily activity (posting, reach) and raw net follower change with realistic variation.
    const days: { date: string; posts: number; reach: number; engagements: number; impressions: number; net: number }[] = [];
    for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
      const date = dayKey(-i);
      const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
      const weekend = weekday === 0 || weekday === 6;
      const dip = weekend ? (channel === "linkedin" ? 0.45 : 0.78) : 1;
      const posts = rnd() < (channel === "linkedin" ? 0.3 : 0.45) * dip ? 1 + (rnd() < 0.15 ? 1 : 0) : 0;
      const wave = 1 + 0.22 * Math.sin((2 * Math.PI * (HISTORY_DAYS - i)) / waveLen + wavePhase);
      const spike = posts ? 1.5 + rnd() * 1.1 : 1;
      const viral = rnd() < 0.025 ? 2.2 + rnd() * 1.5 : 1;
      const t = (HISTORY_DAYS - 1 - i) / (HISTORY_DAYS - 1);
      const approxFollowers = start + (acc.followers - start) * t;
      const reach = Math.round(approxFollowers * REACH_SHARE[channel] * dip * spike * wave * viral * (0.72 + rnd() * 0.56));
      const engagements = Math.round(reach * ENGAGEMENT[channel] * (0.65 + rnd() * 0.7));
      // Net follower change: steady baseline, boosts on post/viral days, occasional unfollow dips.
      const net = (0.4 + rnd() * 1.2) * dip + (posts ? 1.5 + rnd() * 2.5 : 0) + (viral > 1 ? 6 + rnd() * 6 : 0) - (rnd() < 0.08 ? 1.5 + rnd() * 2.5 : 0);
      days.push({ date, posts, reach, engagements, impressions: Math.round(reach * (1.35 + rnd() * 0.4)), net });
    }
    // Pass 2: scale cumulative change so the series ends exactly at the account's follower count.
    let cum = 0;
    const cums = days.map((d) => (cum += d.net));
    const total = cums[cums.length - 1] || 1;
    days.forEach((d, idx) => {
      const followers = Math.round(start + (acc.followers - start) * (cums[idx] / total));
      out.push({ date: d.date, brandId: acc.brandId, channel, followers: idx === days.length - 1 ? acc.followers : followers, reach: d.reach, impressions: d.impressions, engagements: d.engagements, posts: d.posts });
    });
  }
  return out;
}

export const dailyStats: DailyStat[] = build();

export const statsFor = (brandIds: BrandId[]) => dailyStats.filter((s) => brandIds.includes(s.brandId));
