import Link from "next/link";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import CopyLink from "./CopyLink";

export default async function Overview({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const uid = user!.id;

  const since30 = new Date(Date.now() - 30 * 864e5).toISOString();
  const since7 = new Date(Date.now() - 7 * 864e5).toISOString();

  const [{ data: profile }, views30, views7, inquiries, { data: latest }, videos, services] = await Promise.all([
    supabase.from("profiles").select("username, display_name, bio, avatar_url").eq("id", uid).single(),
    supabase.from("page_views").select("id", { count: "exact", head: true }).eq("profile_id", uid).gte("created_at", since30),
    supabase.from("page_views").select("id", { count: "exact", head: true }).eq("profile_id", uid).gte("created_at", since7),
    supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("profile_id", uid),
    supabase.from("inquiries").select("id, brand_name, message, status, created_at").eq("profile_id", uid).order("created_at", { ascending: false }).limit(3),
    supabase.from("videos").select("id", { count: "exact", head: true }).eq("profile_id", uid),
    supabase.from("services").select("id", { count: "exact", head: true }).eq("profile_id", uid),
  ]);

  const h = await headers();
  const site = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host") ?? ""}`;
  const pageUrl = `${site}/${profile?.username}`;

  const checklist = [
    { done: !!profile?.avatar_url, label: "Add a profile photo" },
    { done: !!profile?.bio, label: "Write a short bio" },
    { done: (videos.count ?? 0) > 0, label: "Add your best videos" },
    { done: (services.count ?? 0) > 0, label: "Add your rates" },
  ];
  const left = checklist.filter((c) => !c.done);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">
          {welcome ? "Your page is live 🎉" : `Hi, ${profile?.display_name ?? "there"}`}
        </h1>
        <p className="mt-1 text-muted">Share your link with brands and in your bio.</p>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-sm text-subtle">Your link</div>
          <div className="truncate font-display text-xl font-bold">{pageUrl.replace(/^https?:\/\//, "")}</div>
        </div>
        <CopyLink url={pageUrl} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Views · 7 days" value={views7.count ?? 0} tone="bg-lavender-soft" />
        <Stat label="Views · 30 days" value={views30.count ?? 0} tone="bg-sky-soft" />
        <Stat label="Brand inquiries" value={inquiries.count ?? 0} tone="bg-mint-soft" />
      </div>

      {left.length > 0 && (
        <div className="card">
          <h2 className="font-display text-xl font-bold">Finish your page</h2>
          <p className="text-sm text-muted">Complete pages get far more inquiries.</p>
          <ul className="mt-4 flex flex-col gap-2">
            {checklist.map((c) => (
              <li key={c.label} className={`flex items-center gap-3 ${c.done ? "text-subtle line-through" : ""}`}>
                <span className={`h-5 w-5 rounded-full ${c.done ? "bg-mint" : "border-2 border-line"}`} />
                {c.label}
              </li>
            ))}
          </ul>
          <Link href="/dashboard/profile" className="btn-primary mt-5">
            Edit my page
          </Link>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Latest inquiries</h2>
          <Link href="/dashboard/inquiries" className="text-sm font-semibold text-brand">
            See all
          </Link>
        </div>
        {latest?.length ? (
          <ul className="mt-4 flex flex-col divide-y divide-line">
            {latest.map((i) => (
              <li key={i.id} className="flex items-center gap-3 py-3">
                {i.status === "new" && <span className="h-2 w-2 flex-none rounded-full bg-brand" aria-label="New" />}
                <div className="min-w-0">
                  <div className="font-semibold">{i.brand_name}</div>
                  <div className="truncate text-sm text-muted">{i.message}</div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted">No inquiries yet. Share your link to get your first one.</p>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className={`rounded-3xl p-6 ${tone}`}>
      <div className="text-sm text-muted">{label}</div>
      <div className="font-display text-4xl font-extrabold">{value.toLocaleString("en-US")}</div>
    </div>
  );
}
