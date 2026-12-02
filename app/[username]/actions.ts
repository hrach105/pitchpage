"use server";

import { createClient } from "@/lib/supabase/server";

export type InquiryState = { ok?: boolean; error?: string };

export async function sendInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  // Honeypot: real people never fill this hidden field
  if (String(formData.get("website") ?? "")) return { ok: true };

  const get = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const profileId = get("profile_id", 36);
  const brand = get("brand_name", 120);
  const email = get("email", 200);
  const message = get("message", 3000);

  if (!brand || !email || !message) return { error: "Please fill in brand, email and message." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Please enter a valid email." };

  const supabase = await createClient();
  const { error } = await supabase.from("inquiries").insert({
    profile_id: profileId,
    brand_name: brand,
    contact_name: get("contact_name", 120) || null,
    email,
    budget: get("budget", 60) || null,
    message,
  });

  if (error) return { error: "Couldn't send right now. Please try again." };
  // Phase 2: email the creator here (e.g. with Resend).
  return { ok: true };
}
