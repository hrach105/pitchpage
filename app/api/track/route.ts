import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function deviceFrom(ua: string): "mobile" | "tablet" | "desktop" {
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "desktop";
}

export async function POST(request: Request) {
  let profileId: unknown;
  try {
    ({ profileId } = await request.json());
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (typeof profileId !== "string" || !/^[0-9a-f-]{36}$/i.test(profileId)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const ua = request.headers.get("user-agent") ?? "";
  if (/bot|crawl|spider|preview/i.test(ua)) return NextResponse.json({ ok: true });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user?.id === profileId) return NextResponse.json({ ok: true }); // don't count your own visits

  const referrer = request.headers.get("referer");
  await supabase.from("page_views").insert({
    profile_id: profileId,
    country: request.headers.get("x-vercel-ip-country"), // filled automatically on Vercel
    device: deviceFrom(ua),
    referrer: referrer ? referrer.slice(0, 300) : null,
  });

  return NextResponse.json({ ok: true });
}
