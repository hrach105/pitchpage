import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { planForVariant } from "@/lib/plans";

// Lemon Squeezy → Settings → Webhooks: URL https://YOUR-SITE/api/webhooks/lemonsqueezy
// Events: order_created, subscription_created, subscription_updated, subscription_cancelled,
// subscription_resumed, subscription_expired, subscription_payment_failed. Signing secret → LEMON_SQUEEZY_WEBHOOK_SECRET.
export const runtime = "nodejs";

const ACTIVE = new Set(["active", "on_trial", "past_due", "cancelled"]); // "cancelled" keeps access until ends_at

export async function POST(request: Request) {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
  const admin = createAdminClient();
  if (!secret || !admin) return NextResponse.json({ error: "Not configured" }, { status: 500 });

  const raw = await request.text();
  const signature = request.headers.get("x-signature") ?? "";
  const digest = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  const valid =
    signature.length === digest.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
  if (!valid) return NextResponse.json({ error: "Bad signature" }, { status: 401 });

  const payload = JSON.parse(raw);
  const event: string = payload?.meta?.event_name ?? "";
  const userId: string | undefined = payload?.meta?.custom_data?.user_id;
  const attrs = payload?.data?.attributes ?? {};
  if (!userId || !/^[0-9a-f-]{36}$/i.test(userId)) return NextResponse.json({ ok: true, skipped: "no user" });

  if (event === "order_created") {
    // One-time purchases (Lifetime). Subscriptions are handled by subscription_* events.
    const variant = attrs?.first_order_item?.variant_id;
    if (attrs?.status === "paid" && variant && planForVariant(variant) === "lifetime") {
      await admin.from("profiles").update({ plan: "lifetime" }).eq("id", userId);
      await admin
        .from("private_profiles")
        .upsert({ id: userId, ls_customer_id: String(attrs.customer_id ?? ""), plan_renews_at: null, updated_at: new Date().toISOString() });
    }
    return NextResponse.json({ ok: true });
  }

  if (event.startsWith("subscription_")) {
    // Never downgrade a lifetime member because of an old subscription
    const { data: current } = await admin.from("profiles").select("plan").eq("id", userId).single();
    if (current?.plan === "lifetime") return NextResponse.json({ ok: true });

    const plan = planForVariant(attrs?.variant_id);
    const active = ACTIVE.has(attrs?.status);
    await admin.from("profiles").update({ plan: active && plan ? plan : "free" }).eq("id", userId);
    await admin.from("private_profiles").upsert({
      id: userId,
      ls_customer_id: String(attrs?.customer_id ?? ""),
      ls_subscription_id: String(payload?.data?.id ?? ""),
      ls_portal_url: attrs?.urls?.customer_portal ?? null,
      plan_renews_at: attrs?.renews_at ?? attrs?.ends_at ?? null,
      updated_at: new Date().toISOString(),
    });
  }

  return NextResponse.json({ ok: true });
}
