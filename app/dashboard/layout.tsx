import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import { ExternalLink } from "@/components/icons";
import { createClient, getUser } from "@/lib/supabase/server";
import { PLAN_LABEL } from "@/lib/plans";
import type { Plan } from "@/lib/types";
import { signOut } from "./actions";
import NavLinks from "./NavLinks";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const [{ data: profile }, { count: newCount }] = await Promise.all([
    supabase.from("profiles").select("username, display_name, avatar_url, plan").eq("id", user.id).single(),
    supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("profile_id", user.id).eq("status", "new"),
  ]);
  if (!profile?.username) redirect("/onboarding");

  const name = profile.display_name ?? profile.username;
  const plan = (profile.plan ?? "free") as Plan;

  return (
    <div className="mx-auto flex min-h-screen max-w-[1320px] flex-col gap-6 px-4 py-4 md:flex-row md:gap-8 md:px-6 md:py-6">
      <aside className="md:sticky md:top-6 md:h-[calc(100vh-3rem)] md:w-[248px] md:flex-none">
        <div className="flex h-full flex-col gap-5 rounded-3xl bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)] md:p-5">
          <div className="flex items-center justify-between px-1">
            <Logo className="text-2xl" />
            <a
              href={`/${profile.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-paper px-3 py-1.5 text-sm font-semibold text-brand md:hidden"
            >
              View page ↗
            </a>
          </div>

          <nav aria-label="Dashboard" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 md:mx-0 md:flex-col md:overflow-visible md:px-0 md:pb-0">
            <NavLinks newCount={newCount ?? 0} />
          </nav>

          <div className="mt-auto hidden flex-col gap-3 md:flex">
            {plan === "free" && (
              <Link href="/dashboard/billing" className="rounded-2xl bg-linear-to-br from-lavender-soft to-sky-soft p-4 text-sm transition hover:opacity-90">
                <p className="font-semibold">Go Pro</p>
                <p className="mt-1 text-muted">All templates, detailed analytics and live visit alerts.</p>
                <span className="mt-2 inline-block font-semibold text-brand">See plans →</span>
              </Link>
            )}
            <a
              href={`/${profile.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              View my page <ExternalLink className="h-4 w-4" />
            </a>
            <div className="flex items-center gap-3 border-t border-line pt-3">
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.avatar_url} alt="" className="h-9 w-9 rounded-full object-cover" />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender font-display font-bold">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{name}</div>
                <div className="text-xs text-subtle">{PLAN_LABEL[plan]} plan</div>
              </div>
              <form action={signOut}>
                <button type="submit" className="rounded-lg px-2 py-1 text-xs text-subtle hover:bg-paper hover:text-ink">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 pb-10">{children}</main>
    </div>
  );
}
