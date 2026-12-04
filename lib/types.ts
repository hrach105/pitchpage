export type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  niches: string[];
  location: string | null;
  languages: string[];
  tiktok_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  followers: number | null;
  avg_views: number | null;
  engagement: number | null;
  past_brands: string[];
  template: string;
  plan: Plan;
  country: string | null;
  verified: boolean;
  alerts_enabled: boolean;
  created_at: string;
};

export type Plan = "free" | "pro" | "business" | "lifetime";
export const isPaid = (plan: Plan | null | undefined) => !!plan && plan !== "free";

export type Video = { id: string; profile_id: string; url: string; title: string | null; position: number };
export type Service = { id: string; profile_id: string; title: string; price: string | null; description: string | null; position: number };
export type Inquiry = {
  id: string;
  profile_id: string;
  brand_name: string;
  contact_name: string | null;
  email: string;
  budget: string | null;
  message: string;
  status: "new" | "read" | "archived";
  created_at: string;
};

export const NICHES = [
  "Beauty", "Fashion", "Fitness", "Food", "Travel", "Tech", "Gaming",
  "Lifestyle", "Parenting", "Home", "Finance", "Education", "Pets", "Music",
];

// Paths a username can never take
export const RESERVED_USERNAMES = new Set([
  "login", "logout", "signup", "dashboard", "onboarding", "auth", "api", "admin", "settings",
  "pricing", "privacy", "terms", "refunds", "cookies", "contact", "tools", "creators", "billing", "analytics", "about", "blog", "help", "support", "jobs", "brands", "app", "www",
]);

export function validateUsername(raw: string): { ok: true; value: string } | { ok: false; error: string } {
  const value = raw.trim().toLowerCase();
  if (!/^[a-z0-9._]{3,30}$/.test(value))
    return { ok: false, error: "Use 3–30 characters: letters, numbers, dots or underscores." };
  if (RESERVED_USERNAMES.has(value)) return { ok: false, error: "That name is reserved. Try another." };
  return { ok: true, value };
}
