"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm({ username, next: after }: { username?: string; next?: string }) {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  // Built on click (window exists only in the browser)
  function redirectTo() {
    const site = window.location.origin;
    const next = username ? `/onboarding?username=${encodeURIComponent(username)}` : after ?? "/dashboard";
    return `${site}/auth/callback?next=${encodeURIComponent(next)}`;
  }

  async function withGoogle() {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo() } });
  }

  async function withEmail(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } });
    if (error) {
      setState("error");
      setMessage(error.message);
    } else {
      setState("sent");
    }
  }

  if (state === "sent") {
    return (
      <div className="mt-6 rounded-2xl bg-mint-soft p-5">
        <p className="font-semibold">Check your inbox ✉</p>
        <p className="mt-1 text-sm text-muted">
          We sent a sign-in link to <b>{email}</b>. Open it on this device.
        </p>
      </div>
    );
  }

  // Google sign-in shows only after it is enabled in Supabase (set NEXT_PUBLIC_GOOGLE_LOGIN=on in Vercel)
  const googleOn = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "on";

  return (
    <div className="mt-6 flex flex-col gap-4">
      {googleOn && (
      <>
      <button
        type="button"
        onClick={withGoogle}
        className="flex items-center justify-center gap-3 rounded-xl border border-line bg-white px-5 py-3 font-semibold transition hover:bg-paper"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 01-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0012 24z" />
          <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 010-4.6V6.6H1.3a12 12 0 000 10.8z" />
          <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 001.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
        </svg>
        Continue with Google
      </button>

      <div className="flex items-center gap-3 text-xs text-subtle">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>
      </>
      )}

      <form onSubmit={withEmail} className="flex flex-col gap-3">
        <label htmlFor="email" className="text-sm font-semibold">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="input"
        />
        <button type="submit" disabled={state === "sending"} className="btn-primary">
          {state === "sending" ? "Sending…" : "Email me a sign-in link"}
        </button>
        {state === "error" && (
          <p role="alert" className="text-sm text-red-700">
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
