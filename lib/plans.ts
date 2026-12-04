import type { Plan } from "./types";

// Lemon Squeezy checkout links (Store → Products → Share → copy link). Set in Vercel env.
const LINKS = {
  pro: process.env.NEXT_PUBLIC_LS_CHECKOUT_PRO,
  pro_yearly: process.env.NEXT_PUBLIC_LS_CHECKOUT_PRO_YEARLY,
  business: process.env.NEXT_PUBLIC_LS_CHECKOUT_BUSINESS,
  business_yearly: process.env.NEXT_PUBLIC_LS_CHECKOUT_BUSINESS_YEARLY,
  lifetime: process.env.NEXT_PUBLIC_LS_CHECKOUT_LIFETIME,
} as const;

export type CheckoutKey = keyof typeof LINKS;

export function checkoutUrl(key: CheckoutKey, user: { id: string; email?: string | null }) {
  const base = LINKS[key];
  if (!base) return null;
  const u = new URL(base);
  u.searchParams.set("checkout[custom][user_id]", user.id);
  if (user.email) u.searchParams.set("checkout[email]", user.email);
  return u.toString();
}

// Maps a Lemon Squeezy variant id to our plan. Variant ids come from env (comma-separated allowed).
export function planForVariant(variantId: string | number): Plan | null {
  const id = String(variantId);
  const has = (name: string) => (process.env[name] ?? "").split(",").map((s) => s.trim()).filter(Boolean).includes(id);
  if (has("LS_VARIANT_LIFETIME")) return "lifetime";
  if (has("LS_VARIANT_BUSINESS")) return "business";
  if (has("LS_VARIANT_PRO")) return "pro";
  return null;
}

export const PLAN_LABEL: Record<Plan, string> = { free: "Free", pro: "Pro", business: "Business", lifetime: "Lifetime" };
