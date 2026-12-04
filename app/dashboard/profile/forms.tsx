"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Plus } from "@/components/icons";
import { NICHES, type Profile } from "@/lib/types";
import { COUNTRIES } from "@/lib/countries";
import { addService, addVideo, updateProfile, uploadAvatar, type FormState } from "../actions";

function Status({ state }: { state: FormState }) {
  if (state.error)
    return (
      <p role="alert" className="text-sm text-red-700">
        {state.error}
      </p>
    );
  if (state.ok) return <p className="text-sm text-[#17804F]">Saved ✓</p>;
  return null;
}

// Clears a form after a successful submit
function useResetOnOk(state: FormState) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return ref;
}

const Field = ({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) => (
  <label className={`flex flex-col gap-1.5 text-sm font-semibold ${wide ? "sm:col-span-2" : ""}`}>
    {label}
    {children}
  </label>
);

export function ProfileForm({ profile: p }: { profile: Profile }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  const [niches, setNiches] = useState<string[]>(p.niches);
  const toggle = (n: string) =>
    setNiches((x) => (x.includes(n) ? x.filter((y) => y !== n) : x.length < 3 ? [...x, n] : x));

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="Name">
        <input name="display_name" defaultValue={p.display_name ?? ""} className="input font-normal" />
      </Field>
      <Field label="City">
        <input name="location" defaultValue={p.location ?? ""} placeholder="Yerevan" className="input font-normal" />
      </Field>
      <Field label="Country (brands filter by this)">
        <select name="country" defaultValue={p.country ?? ""} className="input font-normal">
          <option value="">Select country</option>
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <div className="hidden sm:block" />
      <Field label="Bio" wide>
        <textarea name="bio" rows={3} maxLength={400} defaultValue={p.bio ?? ""} placeholder="What you create and who you create for." className="input resize-y font-normal" />
      </Field>

      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-semibold">Niche (up to 3)</legend>
        <div className="flex flex-wrap gap-2">
          {NICHES.map((n) => {
            const on = niches.includes(n);
            return (
              <label key={n} className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium ${on ? "bg-ink text-white" : "bg-paper hover:bg-line"}`}>
                <input type="checkbox" name="niches" value={n} checked={on} onChange={() => toggle(n)} className="sr-only" />
                {n}
              </label>
            );
          })}
        </div>
      </fieldset>

      <Field label="Followers (total)">
        <input name="followers" inputMode="numeric" defaultValue={p.followers ?? ""} placeholder="48000" className="input font-normal" />
      </Field>
      <Field label="Average views">
        <input name="avg_views" inputMode="numeric" defaultValue={p.avg_views ?? ""} placeholder="12000" className="input font-normal" />
      </Field>
      <Field label="Engagement rate (%)">
        <input name="engagement" inputMode="decimal" defaultValue={p.engagement ?? ""} placeholder="5.4" className="input font-normal" />
      </Field>
      <Field label="Languages (comma separated)">
        <input name="languages" defaultValue={p.languages.join(", ")} placeholder="English, Armenian, Russian" className="input font-normal" />
      </Field>

      <Field label="TikTok">
        <input name="tiktok_url" defaultValue={p.tiktok_url ?? ""} placeholder="tiktok.com/@you" className="input font-normal" />
      </Field>
      <Field label="Instagram">
        <input name="instagram_url" defaultValue={p.instagram_url ?? ""} placeholder="instagram.com/you" className="input font-normal" />
      </Field>
      <Field label="YouTube">
        <input name="youtube_url" defaultValue={p.youtube_url ?? ""} placeholder="youtube.com/@you" className="input font-normal" />
      </Field>
      <Field label="Brands you've worked with (comma separated)">
        <input name="past_brands" defaultValue={p.past_brands.join(", ")} className="input font-normal" />
      </Field>

      <div className="flex items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : "Save changes"}
        </button>
        <Status state={state} />
      </div>
    </form>
  );
}

export function AvatarForm({ current, name }: { current: string | null; name: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(uploadAvatar, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-5">
      {current ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={current} alt="" className="h-20 w-20 rounded-full object-cover" />
      ) : (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-lavender font-display text-3xl font-extrabold">
          {name.charAt(0).toUpperCase() || "?"}
        </div>
      )}
      <label className="text-sm font-semibold">
        <span className="sr-only">Profile photo</span>
        <input name="avatar" type="file" accept="image/*" required className="block text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-paper file:px-3 file:py-2 file:font-semibold" />
      </label>
      <button type="submit" disabled={pending} className="btn-dark py-2.5 text-sm">
        {pending ? "Uploading…" : "Upload"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function AddVideoForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(addVideo, {});
  const ref = useResetOnOk(state);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <input name="url" required placeholder="Paste a TikTok, Instagram Reel or YouTube link" aria-label="Video link" className="input flex-[2_1_280px]" />
        <input name="title" placeholder="Title (optional)" aria-label="Video title" className="input flex-[1_1_160px]" />
        <button type="submit" disabled={pending} className="btn-primary gap-2">
          <Plus /> Add
        </button>
      </div>
      <Status state={state} />
    </form>
  );
}

export function AddServiceForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(addService, {});
  const ref = useResetOnOk(state);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <input name="title" required placeholder="1 TikTok video" aria-label="Service" className="input flex-[2_1_200px]" />
        <input name="price" placeholder="$250" aria-label="Price" className="input flex-[1_1_100px]" />
        <input name="description" placeholder="Short note (optional)" aria-label="Description" className="input flex-[2_1_200px]" />
        <button type="submit" disabled={pending} className="btn-primary gap-2">
          <Plus /> Add
        </button>
      </div>
      <Status state={state} />
    </form>
  );
}
