import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const requested = searchParams.get("next") ?? "/dashboard";
  // Only allow relative redirects inside this site
  const next = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/dashboard";

  if (!code) return NextResponse.redirect(`${origin}/login?error=1`);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(`${origin}/login?error=1`);

  // New users without a username go to onboarding first
  const { data: profile } = await supabase.from("profiles").select("username").eq("id", data.user.id).single();
  if (!profile?.username && !next.startsWith("/onboarding")) {
    return NextResponse.redirect(`${origin}/onboarding`);
  }
  if (profile?.username && next.startsWith("/onboarding")) {
    return NextResponse.redirect(`${origin}/dashboard`);
  }
  return NextResponse.redirect(`${origin}${next}`);
}
