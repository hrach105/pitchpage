"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailLayout, esc, sendEmail } from "@/lib/email";

export type InquiryState = { ok?: boolean; error?: string };

export async function sendInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  // Honeypot: real people never fill this hidden field
  if (String(formData.get("website") ?? "")) return { ok: true };

  const get = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const profileId = get("profile_id", 36);
  const brand = get("brand_name", 120);
  const email = get("email", 200);
  const message = get("message", 3000);
  const contact = get("contact_name", 120);
  const budget = get("budget", 60);

  if (!brand || !email || !message) return { error: "Please fill in brand, email and message." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Please enter a valid email." };

  const supabase = await createClient();
  const { error } = await supabase.from("inquiries").insert({
    profile_id: profileId,
    brand_name: brand,
    contact_name: contact || null,
    email,
    budget: budget || null,
    message,
  });
  if (error) return { error: "Couldn't send right now. Please try again." };

  // Notify the creator by email
  const admin = createAdminClient();
  if (admin) {
    const { data: u } = await admin.auth.admin.getUserById(profileId);
    if (u?.user?.email) {
      const h = await headers();
      const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host") ?? ""}`;
      await sendEmail(
        u.user.email,
        `💌 New collab request from ${brand}`,
        emailLayout(
          `${brand} wants to work with you`,
          `<p><b>From:</b> ${esc(contact || brand)} &lt;${esc(email)}&gt;${budget ? `<br><b>Budget:</b> ${esc(budget)}` : ""}</p>
           <p style="white-space:pre-line;background:#F5F4F0;border-radius:12px;padding:14px">${esc(message)}</p>
           <p>Reply to this email to answer ${esc(brand)} directly.</p>`,
          { href: `${origin}/dashboard/inquiries`, label: "Open inbox" }
        ),
        email
      );
    }
  }
  return { ok: true };
}
