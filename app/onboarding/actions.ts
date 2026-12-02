"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NICHES, validateUsername } from "@/lib/types";

export type OnboardingState = { error?: string };

const cleanUrl = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  if (!s) return null;
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
};

export async function completeOnboarding(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const check = validateUsername(String(formData.get("username") ?? ""));
  if (!check.ok) return { error: check.error };

  const displayName = String(formData.get("display_name") ?? "").trim();
  if (!displayName) return { error: "Please add your name." };

  const niches = formData
    .getAll("niches")
    .map(String)
    .filter((n) => NICHES.includes(n))
    .slice(0, 3);

  const { error } = await supabase
    .from("profiles")
    .update({
      username: check.value,
      display_name: displayName,
      niches,
      tiktok_url: cleanUrl(formData.get("tiktok_url")),
      instagram_url: cleanUrl(formData.get("instagram_url")),
      youtube_url: cleanUrl(formData.get("youtube_url")),
    })
    .eq("id", user.id);

  if (error) {
    if (error.code === "23505") return { error: "That name is taken. Try another one." };
    return { error: "Something went wrong. Please try again." };
  }

  redirect("/dashboard?welcome=1");
}
