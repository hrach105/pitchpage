// Pricing engine ported from Creator Deal Assistant (server/pricing-core.js).
// Basic mode: audience-based fair range. Pro mode: adds niche, market, usage rights, exclusivity, rush, revisions.

export type Platform = "TikTok" | "Instagram" | "YouTube";
export type ContentType = "post" | "story" | "video" | "UGC";

export const PLATFORMS: Platform[] = ["TikTok", "Instagram", "YouTube"];
export const CONTENT_TYPES: { id: ContentType; label: string }[] = [
  { id: "video", label: "Video / Reel" },
  { id: "post", label: "Post" },
  { id: "story", label: "Story" },
  { id: "UGC", label: "UGC (no posting)" },
];

export const NICHE_MULTIPLIER: Record<string, number> = { lifestyle: 1, beauty: 1.14, fashion: 1.12, tech: 1.26, finance: 1.34, gaming: 1.2 };
export const GEO_MULTIPLIER: Record<string, number> = { local: 0.88, regional: 1, western: 1.16, usuk: 1.3, global: 1.22 };
export const TIER_MULTIPLIER: Record<string, number> = { emerging: 0.92, steady: 1, established: 1.16, premium: 1.34 };
export const PRODUCTION_MULTIPLIER: Record<string, number> = { light: 0.92, standard: 1, polished: 1.16, premium: 1.32 };
export const USAGE_FEE: Record<string, number> = { organic: 0, paidAds30: 0.35, whitelisting30: 0.55, buyout: 1.1 };
export const RUSH_FEE: Record<string, number> = { standard: 0, fast72h: 0.18, rush24h: 0.35 };
export const EXCLUSIVITY_FEE: Record<string, number> = { "0": 0, "30": 0.22, "60": 0.38, "90": 0.55 };

const contentFloor: Record<ContentType, number> = { post: 90, story: 65, video: 180, UGC: 160 };
const contentCpm: Record<Platform, Record<ContentType, number>> = {
  TikTok: { post: 14, story: 8, video: 20, UGC: 22 },
  Instagram: { post: 16, story: 9, video: 22, UGC: 20 },
  YouTube: { post: 18, story: 8, video: 28, UGC: 24 },
};
const followerFloorPer1k: Record<Platform, Record<ContentType, number>> = {
  TikTok: { post: 4, story: 2, video: 5, UGC: 5 },
  Instagram: { post: 5, story: 3, video: 6, UGC: 5 },
  YouTube: { post: 5, story: 2, video: 8, UGC: 6 },
};
const viewRatio: Record<Platform, Record<ContentType, number>> = {
  TikTok: { post: 0.18, story: 0.08, video: 0.32, UGC: 0.24 },
  Instagram: { post: 0.14, story: 0.08, video: 0.22, UGC: 0.18 },
  YouTube: { post: 0.1, story: 0.04, video: 0.1, UGC: 0.08 },
};

const round = (v: number) => Math.round(v);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function engagementMultiplier(rate: number) {
  if (rate >= 8) return 1.18;
  if (rate >= 5) return 1.1;
  if (rate >= 3) return 1;
  if (rate >= 1.5) return 0.93;
  return 0.86;
}

function platformRate(followers: number, engagement: number, avgViews: number, platform: Platform, type: ContentType) {
  const estimated = followers * (viewRatio[platform]?.[type] ?? 0.12) * (1 + clamp(engagement / 12, 0, 0.9));
  const views = avgViews > 0 ? Math.max(avgViews, estimated * 0.85) : estimated;
  const viewBased = (views / 1000) * (contentCpm[platform]?.[type] ?? 14);
  const floor = (followers / 1000) * (followerFloorPer1k[platform]?.[type] ?? 4);
  return { views: round(views), rate: Math.max(viewBased, floor) * engagementMultiplier(engagement) };
}

export type PriceInput = {
  followers: number;
  engagementRate: number;
  platform: Platform;
  contentType: ContentType;
  avgViews?: number;
  mode?: "basic" | "pro";
  niche?: string;
  geo?: string;
  creatorTier?: string;
  productionLevel?: string;
  usageRights?: string;
  exclusivityDays?: string;
  turnaround?: string;
  deliverables?: number;
  revisions?: number;
};

export type PriceResult = {
  min: number;
  max: number;
  target: number;
  views: number;
  mode: "basic" | "pro";
  explanation: string;
  fees?: { usage: number; exclusivity: number; rush: number; revisions: number };
};

export function calculatePrice(i: PriceInput): PriceResult {
  const followers = Math.max(0, Number(i.followers) || 0);
  const engagement = Math.max(0, Number(i.engagementRate) || 0);
  const base = platformRate(followers, engagement, Number(i.avgViews) || 0, i.platform, i.contentType);

  if (i.mode !== "pro") {
    const min = Math.max(25, round(base.rate * 0.8));
    const max = Math.max(min + 20, round(base.rate * 1.3));
    return {
      min,
      max,
      target: round((min + max) / 2),
      views: base.views,
      mode: "basic",
      explanation: `Based on your audience size, engagement, ${i.platform} demand and the deliverable type.`,
    };
  }

  const deliverables = Math.max(1, Number(i.deliverables) || 1);
  const revisions = Math.max(1, Number(i.revisions) || 1);
  const geo = GEO_MULTIPLIER[i.geo ?? "global"] ?? 1;
  const market =
    base.rate *
    (NICHE_MULTIPLIER[i.niche ?? "lifestyle"] ?? 1) *
    geo *
    (TIER_MULTIPLIER[i.creatorTier ?? "steady"] ?? 1) *
    (PRODUCTION_MULTIPLIER[i.productionLevel ?? "standard"] ?? 1);
  const adjusted = market * (1 + (deliverables - 1) * 0.7);
  const usage = adjusted * (USAGE_FEE[i.usageRights ?? "organic"] ?? 0);
  const exclusivity = adjusted * (EXCLUSIVITY_FEE[i.exclusivityDays ?? "0"] ?? 0);
  const rush = adjusted * (RUSH_FEE[i.turnaround ?? "standard"] ?? 0);
  const revisionFee = (revisions - 1) * 25;
  const total = Math.max((contentFloor[i.contentType] ?? 80) * deliverables * geo, adjusted + usage + exclusivity + rush + revisionFee);

  const min = Math.max(40, round(total * 0.88));
  const target = round(total);
  const max = Math.max(target + 30, round(total * 1.16));
  return {
    min,
    max,
    target,
    views: base.views,
    mode: "pro",
    explanation: "Includes niche, market, creator tier, production level, usage rights, exclusivity, turnaround and revisions.",
    fees: { usage: round(usage), exclusivity: round(exclusivity), rush: round(rush), revisions: revisionFee },
  };
}

export type OfferVerdict = { status: "Underpaid" | "Fair" | "Good deal"; counter: number };

export function analyzeOffer(offer: number, range: PriceResult): OfferVerdict {
  const o = Number(offer) || 0;
  if (o < range.min) return { status: "Underpaid", counter: range.target };
  if (o <= range.max) return { status: "Fair", counter: Math.max(o, range.target) };
  return { status: "Good deal", counter: o };
}

export function formatCount(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
