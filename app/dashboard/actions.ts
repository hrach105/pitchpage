"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NICHES, isPaid, type Plan } from "@/lib/types";
import { COUNTRY_CODES } from "@/lib/countries";
import { TEMPLATES } from "@/lib/themes";

export type FormState = { ok?: boolean; error?: string };

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

const text = (fd: FormData, k: string, max = 200) => {
  const v = String(fd.get(k) ?? "").trim().slice(0, max);
  return v || null;
};
const num = (fd: FormData, k: string) => {
  const v = String(fd.get(k) ?? "").replace(/[, ]/g, "").trim();
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
const url = (fd: FormData, k: string) => {
  const v = text(fd, k, 300);
  if (!v) return null;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
};
const list = (fd: FormData, k: string, max = 12) =>
  String(fd.get(k) ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, max);

async function refresh(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  revalidatePath("/dashboard", "layout");
  const { data } = await supabase.from("profiles").select("username").eq("id", userId).single();
  if (data?.username) revalidatePath(`/${data.username}`);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function updateProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const engagement = num(fd, "engagement");
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: text(fd, "display_name", 80),
      bio: text(fd, "bio", 400),
      location: text(fd, "location", 80),
      languages: list(fd, "languages", 6),
      niches: fd.getAll("niches").map(String).filter((n) => NICHES.includes(n)).slice(0, 3),
      tiktok_url: url(fd, "tiktok_url"),
      instagram_url: url(fd, "instagram_url"),
      youtube_url: url(fd, "youtube_url"),
      followers: num(fd, "followers"),
      avg_views: num(fd, "avg_views"),
      engagement: engagement != null ? Math.min(100, engagement) : null,
      past_brands: list(fd, "past_brands", 20),
      country: COUNTRY_CODES.includes(String(fd.get("country"))) ? String(fd.get("country")) : null,
    })
    .eq("id", user.id);
  if (error) return { error: "Couldn't save. Please check the fields and try again." };
  await refresh(supabase, user.id);
  return { ok: true };
}

export async function uploadAvatar(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const file = fd.get("avatar");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image first." };
  if (!file.type.startsWith("image/")) return { error: "Please upload an image." };
  if (file.size > 3 * 1024 * 1024) return { error: "Image must be under 3 MB." };

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${user.id}/avatar-${Date.now()}.${ext}`;
  const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type, upsert: true });
  if (upErr) return { error: "Upload failed. Try another image." };

  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  await supabase.from("profiles").update({ avatar_url: data.publicUrl }).eq("id", user.id);
  await refresh(supabase, user.id);
  return { ok: true };
}

export async function addVideo(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const link = url(fd, "url");
  if (!link) return { error: "Paste a TikTok, Instagram or YouTube link." };
  const { count } = await supabase.from("videos").select("id", { count: "exact", head: true }).eq("profile_id", user.id);
  const { error } = await supabase
    .from("videos")
    .insert({ profile_id: user.id, url: link, title: text(fd, "title", 120), position: count ?? 0 });
  if (error) return { error: error.message.includes("Free plan") ? error.message : "Couldn't add this video." };
  await refresh(supabase, user.id);
  return { ok: true };
}

export async function deleteVideo(fd: FormData) {
  const { supabase, user } = await requireUser();
  await supabase.from("videos").delete().eq("id", String(fd.get("id"))).eq("profile_id", user.id);
  await refresh(supabase, user.id);
}

export async function addService(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const title = text(fd, "title", 100);
  if (!title) return { error: "Give the service a name, e.g. “1 TikTok video”." };
  const { count } = await supabase.from("services").select("id", { count: "exact", head: true }).eq("profile_id", user.id);
  const { error } = await supabase.from("services").insert({
    profile_id: user.id,
    title,
    price: text(fd, "price", 40),
    description: text(fd, "description", 200),
    position: count ?? 0,
  });
  if (error) return { error: "Couldn't add this service." };
  await refresh(supabase, user.id);
  return { ok: true };
}

export async function deleteService(fd: FormData) {
  const { supabase, user } = await requireUser();
  await supabase.from("services").delete().eq("id", String(fd.get("id"))).eq("profile_id", user.id);
  await refresh(supabase, user.id);
}

export async function setInquiryStatus(fd: FormData) {
  const { supabase, user } = await requireUser();
  const status = String(fd.get("status"));
  if (!["new", "read", "archived"].includes(status)) return;
  await supabase.from("inquiries").update({ status }).eq("id", String(fd.get("id"))).eq("profile_id", user.id);
  revalidatePath("/dashboard", "layout");
}

export async function setAlerts(enabled: boolean) {
  const { supabase, user } = await requireUser();
  await supabase.from("profiles").update({ alerts_enabled: !!enabled }).eq("id", user.id);
  revalidatePath("/dashboard/analytics");
}

export async function setTemplate(fd: FormData) {
  const { supabase, user } = await requireUser();
  const t = String(fd.get("template"));
  if (!(TEMPLATES as readonly string[]).includes(t)) return;
  const { data } = await supabase.from("profiles").select("plan").eq("id", user.id).single();
  // Aurora is free; Midnight and Clean are premium templates
  if (t !== "aurora" && !isPaid(data?.plan as Plan)) redirect("/dashboard/billing");
  await supabase.from("profiles").update({ template: t }).eq("id", user.id);
  await refresh(supabase, user.id);
}
