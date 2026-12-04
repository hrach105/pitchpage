import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import { Card, Chart, ExternalLink, Home, Inbox, Spark, User } from "@/components/icons";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("username, plan").eq("id", user.id).single();
  if (!profile?.username) redirect("/onboarding");

  const { count: newCount } = await supabase
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", user.id)
    .eq("status", "new");

  const nav = [
    { href: "/dashboard", label: "Overview", icon: <Home /> },
    { href: "/dashboard/profile", label: "My page", icon: <User /> },
    { href: "/dashboard/inquiries", label: "Inquiries", icon: <Inbox />, badge: newCount || 0 },
    { href: "/dashboard/analytics", label: "Analytics", icon: <Chart /> },
    { href: "/dashboard/tools", label: "Deal tools", icon: <Spark /> },
    { href: "/dashboard/billing", label: "Plan & billing", icon: <Card /> },
  ];

  return (
    <div className="mx-auto flex min-h-screen max-w-[1240px] flex-wrap gap-8 px-5 py-6">
      <aside className="flex w-full flex-col gap-6 md:w-[230px]">
        <Logo className="text-2xl" />
        <nav aria-label="Dashboard" className="flex flex-row flex-wrap gap-1 md:flex-col">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium transition hover:bg-white">
              {n.icon}
              {n.label}
              {n.badge ? <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">{n.badge}</span> : null}
            </Link>
          ))}
          <a
            href={`/${profile.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-brand transition hover:bg-white"
          >
            <ExternalLink className="h-5 w-5" />
            View my page
          </a>
        </nav>
        <div className="mt-auto hidden flex-col gap-3 md:flex">
          {profile.plan === "free" && (
            <div className="rounded-2xl bg-lavender-soft p-4 text-sm">
              <p className="font-semibold">Go Pro</p>
              <p className="mt-1 text-muted">All templates, detailed analytics, live visit alerts and more.</p>
              <Link href="/dashboard/billing" className="mt-2 inline-block text-sm font-semibold text-brand">See plans →</Link>
            </div>
          )}
          <form action={signOut}>
            <button type="submit" className="px-3 text-sm text-subtle hover:text-ink">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-[999_1_560px]">{children}</main>
    </div>
  );
}
