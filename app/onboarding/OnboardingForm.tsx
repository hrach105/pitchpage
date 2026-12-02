"use client";

import { useActionState, useState } from "react";
import { NICHES } from "@/lib/types";
import { completeOnboarding, type OnboardingState } from "./actions";

export default function OnboardingForm({ defaultUsername, defaultName }: { defaultUsername: string; defaultName: string }) {
  const [state, action, pending] = useActionState<OnboardingState, FormData>(completeOnboarding, {});
  const [picked, setPicked] = useState<string[]>([]);

  function toggle(n: string) {
    setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : p.length < 3 ? [...p, n] : p));
  }

  return (
    <form action={action} className="mt-8 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="username" className="text-sm font-semibold">
          Your link
        </label>
        <div className="flex items-center rounded-xl border border-line bg-white px-4 focus-within:border-brand focus-within:ring-4 focus-within:ring-lavender/40">
          <span className="text-subtle">pitchpage.co/</span>
          <input
            id="username"
            name="username"
            required
            defaultValue={defaultUsername}
            pattern="[a-zA-Z0-9._]{3,30}"
            className="min-w-0 flex-1 bg-transparent py-3 outline-none"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="display_name" className="text-sm font-semibold">
          Your name
        </label>
        <input id="display_name" name="display_name" required defaultValue={defaultName} className="input" />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">Your niche (up to 3)</legend>
        <div className="flex flex-wrap gap-2">
          {NICHES.map((n) => {
            const on = picked.includes(n);
            return (
              <label
                key={n}
                className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition ${on ? "bg-ink text-white" : "bg-paper hover:bg-line"}`}
              >
                <input type="checkbox" name="niches" value={n} checked={on} onChange={() => toggle(n)} className="sr-only" />
                {n}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-semibold">Your socials (optional)</legend>
        <input name="tiktok_url" placeholder="tiktok.com/@you" aria-label="TikTok link" className="input" />
        <input name="instagram_url" placeholder="instagram.com/you" aria-label="Instagram link" className="input" />
        <input name="youtube_url" placeholder="youtube.com/@you" aria-label="YouTube link" className="input" />
      </fieldset>

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary py-3.5 text-base">
        {pending ? "Creating your page…" : "Create my page"}
      </button>
    </form>
  );
}
