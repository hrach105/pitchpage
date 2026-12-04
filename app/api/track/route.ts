import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { countryName } from "@/lib/countries";
import { emailLayout, sendEmail } from "@/lib/email";

const UUID = /^[0-9a-f-]{36}$/i;
const ALERT_EVERY_MS = 30 * 60 * 1000; // at most one "someone is viewing" email per 30 minutes

function deviceFrom(ua: string): "mobile" | "tablet" | "desktop" {
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "desktop";
}

function refHost(ref: unknown) {
  if (typeof ref !== "string" || !ref) return null;
  try {
    return new URL(ref).hostname.replace(/^www\./, "").slice(0, 120);
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  let body: { type?: string; profileId?: string; key?: string; ms?: number; referrer?: string | null };
  try {
    body = JSON.parse(await request.text());
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const { type, profileId, key } = body;
  if (!profileId || !UUID.test(profileId) || !key || !UUID.test(key)) return NextResponse.json({ ok: false }, { status: 400 });

  const ua = request.headers.get("user-agent") ?? "";
  if (/bot|crawl|spider|preview|facebookexternalhit|slurp/i.test(ua)) return NextResponse.json({ ok: true });

  const admin = createAdminClient();

  if (type === "end") {
    const ms = Math.max(0, Math.min(30 * 60 * 1000, Math.round(Number(body.ms) || 0)));
    if (admin) await admin.from("page_views").update({ duration_ms: ms }).eq("view_key", key).eq("profile_id", profileId);
    return NextResponse.json({ ok: true });
  }

  // type === "start"
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user?.id === profileId) return NextResponse.json({ ok: true }); // don't count your own visits

  const country = request.headers.get("x-vercel-ip-country");
  const row = {
    profile_id: profileId,
    view_key: key,
    country,
    device: deviceFrom(ua),
    referrer: refHost(body.referrer),
  };
  if (admin) await admin.from("page_views").insert(row);
  else await supabase.from("page_views").insert(row);

  // Live visit alert for paid plans
  if (admin) {
    const { data: p } = await admin
      .from("profiles")
      .select("username, display_name, plan, alerts_enabled")
      .eq("id", profileId)
      .single();
    const { data: priv } = await admin.from("private_profiles").select("last_alert_at").eq("id", profileId).maybeSingle();
    const due = !priv?.last_alert_at || Date.now() - new Date(priv.last_alert_at).getTime() > ALERT_EVERY_MS;
    if (p && p.plan !== "free" && p.alerts_enabled && due) {
      await admin.from("private_profiles").upsert({ id: profileId, last_alert_at: new Date().toISOString() });
      const { data: u } = await admin.auth.admin.getUserById(profileId);
      const origin = new URL(request.url).origin;
      const where = country ? ` from ${countryName(country)}` : "";
      const from = row.referrer ? ` (came from ${row.referrer})` : "";
      if (u?.user?.email) {
        await sendEmail(
          u.user.email,
          `👀 Someone${where} is viewing your Pitchpage`,
          emailLayout(
            `Someone${where} is on your page right now`,
            `A visitor on ${row.device}${from} just opened <b>${origin.replace(/^https?:\/\//, "")}/${p.username}</b>. If it's a brand, a great time to follow up is today.`,
            { href: `${origin}/dashboard/analytics`, label: "Open analytics" }
          )
        );
      }
    }
  }

  return NextResponse.json({ ok: true });
}
