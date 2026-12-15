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

function build(): DailyStat[] {
  const out: DailyStat[] = [];
  for (const acc of accounts) {
    if (acc.status === "not_connected" || acc.followers === 0) continue;
    const rnd = mulberry32(hashString(acc.id));
    // Grow ~18–40% over the period, with a gentle curve.
    const growth = 0.18 + rnd() * 0.22;
    const start = acc.followers / (1 + growth);
    for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
      const t = (HISTORY_DAYS - 1 - i) / (HISTORY_DAYS - 1);
      const followers = Math.round(start + (acc.followers - start) * Math.pow(t, 1.15));
      const date = new Date(`${dayKey(-i)}T00:00:00Z`);
      const weekday = date.getUTCDay();
      const weekendDip = acc.channel === "linkedin" && (weekday === 0 || weekday === 6) ? 0.45 : weekday === 0 || weekday === 6 ? 0.8 : 1;
      const posts = rnd() < (acc.channel === "linkedin" ? 0.28 : 0.42) * weekendDip ? 1 : 0;
      const spike = posts ? 1.6 + rnd() * 0.9 : 1;
      const reach = Math.round(followers * REACH_SHARE[acc.channel] * weekendDip * spike * (0.75 + rnd() * 0.5));
      const engagements = Math.round(reach * ENGAGEMENT[acc.channel] * (0.7 + rnd() * 0.6));
      out.push({ date: dayKey(-i), brandId: acc.brandId, channel: acc.channel, followers, reach, impressions: Math.round(reach * (1.35 + rnd() * 0.4)), engagements, posts });
    }
  }
  return out;
}

export const dailyStats: DailyStat[] = build();

export const statsFor = (brandIds: BrandId[]) => dailyStats.filter((s) => brandIds.includes(s.brandId));
