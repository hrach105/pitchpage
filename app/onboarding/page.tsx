import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase/server";
import OnboardingForm from "./OnboardingForm";

export const metadata = { title: "Set up your page — Pitchpage" };

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ username?: string }> }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("username, display_name").eq("id", user.id).single();
  if (profile?.username) redirect("/dashboard");

  const { username } = await searchParams;

  return (
    <main className="flex min-h-screen flex-col items-center gap-8 px-6 py-14">
      <Logo />
      <div className="card w-full max-w-[560px] p-8 shadow-soft">
        <span className="text-sm font-bold text-brand">Step 1 of 1 · 2 minutes</span>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em]">Set up your page</h1>
        <p className="mt-2 text-muted">You can change all of this later in your dashboard.</p>
        <OnboardingForm defaultUsername={username ?? ""} defaultName={profile?.display_name ?? ""} />
      </div>
    </main>
  );
}
