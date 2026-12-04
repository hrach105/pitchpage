import Logo from "@/components/Logo";
import LoginForm from "./LoginForm";

export const metadata = { title: "Log in — Pitchpage" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ username?: string; error?: string; next?: string }>;
}) {
  const { username, error, next } = await searchParams;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <Logo />
      <div className="card w-full max-w-[420px] p-8 shadow-soft">
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">
          {username ? `Claim pitchpage.co/${username}` : "Welcome to Pitchpage"}
        </h1>
        <p className="mt-2 text-muted">Sign in or create your free account. No password needed.</p>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            Sign-in link expired or failed. Please try again.
          </p>
        )}
        <LoginForm username={username} next={next === "billing" ? "/dashboard/billing" : undefined} />
      </div>
      <p className="max-w-[420px] text-center text-xs text-subtle">
        By continuing you agree to our <a href="/terms" className="underline">Terms</a> and{" "}
        <a href="/privacy" className="underline">Privacy Policy</a>.
      </p>
    </main>
  );
}
