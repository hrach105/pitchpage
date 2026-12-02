"use client";

import { useActionState } from "react";
import { sendInquiry, type InquiryState } from "./actions";

export default function CollabForm({ profileId, name }: { profileId: string; name: string }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(sendInquiry, {});

  if (state.ok) {
    return (
      <div className="rounded-2xl bg-mint-soft p-6 text-center">
        <p className="font-display text-xl font-bold">Sent! 🎉</p>
        <p className="mt-1 text-muted">{name} will reply to your email soon.</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="profile_id" value={profileId} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Brand
        <input name="brand_name" required className="input font-normal" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Your name
        <input name="contact_name" className="input font-normal" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Email
        <input name="email" type="email" required className="input font-normal" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Budget (optional)
        <input name="budget" placeholder="e.g. $300–500" className="input font-normal" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold sm:col-span-2">
        What do you have in mind?
        <textarea name="message" required rows={4} className="input resize-y font-normal" />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-700 sm:col-span-2">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary sm:col-span-2">
        {pending ? "Sending…" : `Send to ${name}`}
      </button>
    </form>
  );
}
