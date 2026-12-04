import { createClient } from "@/lib/supabase/server";
import type { Profile, Service, Video } from "@/lib/types";
import { Trash } from "@/components/icons";
import { deleteService, deleteVideo, setTemplate } from "../actions";
import { THEMES, TEMPLATES, themeFor } from "@/lib/themes";
import { isPaid } from "@/lib/types";
import { AddServiceForm, AddVideoForm, AvatarForm, ProfileForm } from "./forms";

export default async function EditPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const uid = user!.id;

  const [{ data: profile }, { data: videos }, { data: services }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", uid).single(),
    supabase.from("videos").select("*").eq("profile_id", uid).order("position"),
    supabase.from("services").select("*").eq("profile_id", uid).order("position"),
  ]);
  const p = profile as Profile;
  const vids = (videos ?? []) as Video[];
  const svcs = (services ?? []) as Service[];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">My page</h1>
        <a href={`/${p.username}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
          Preview ↗
        </a>
      </div>

      <section className="card">
        <h2 className="mb-1 font-display text-xl font-bold">Template</h2>
        <p className="mb-4 text-sm text-muted">How your public page looks. Midnight and Clean are on Pro.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {TEMPLATES.map((id) => {
            const t = THEMES[id];
            const active = themeFor(p.template) === t;
            const locked = t.premium && !isPaid(p.plan);
            return (
              <form key={id} action={setTemplate}>
                <input type="hidden" name="template" value={id} />
                <button
                  type="submit"
                  aria-pressed={active}
                  className={`flex w-full flex-col gap-2 rounded-2xl p-3 text-left transition ${active ? "ring-2 ring-brand" : "ring-1 ring-line hover:ring-lavender"}`}
                >
                  <span className={`h-20 w-full rounded-xl ${t.swatch}`} />
                  <span className="flex items-center justify-between font-semibold">
                    {t.name}
                    {active ? (
                      <span className="text-xs text-brand">Current</span>
                    ) : locked ? (
                      <span className="rounded-full bg-lavender-soft px-2 py-0.5 text-xs">Pro</span>
                    ) : null}
                  </span>
                  <span className="text-xs text-subtle">{t.desc}</span>
                </button>
              </form>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2 className="mb-4 font-display text-xl font-bold">Photo</h2>
        <AvatarForm current={p.avatar_url} name={p.display_name ?? p.username ?? ""} />
      </section>

      <section className="card">
        <h2 className="mb-4 font-display text-xl font-bold">About &amp; stats</h2>
        <ProfileForm profile={p} />
      </section>

      <section className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Videos</h2>
          {p.plan === "free" && <span className="text-sm text-subtle">{vids.length}/5 on Free</span>}
        </div>
        {vids.length > 0 && (
          <ul className="mb-5 flex flex-col divide-y divide-line">
            {vids.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="font-medium">{v.title ?? "Untitled video"}</div>
                  <div className="truncate text-sm text-subtle">{v.url}</div>
                </div>
                <form action={deleteVideo}>
                  <input type="hidden" name="id" value={v.id} />
                  <button type="submit" aria-label="Remove video" className="rounded-lg p-2 text-subtle hover:bg-paper hover:text-red-700">
                    <Trash />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <AddVideoForm />
      </section>

      <section className="card">
        <h2 className="mb-1 font-display text-xl font-bold">Rates</h2>
        <p className="mb-4 text-sm text-muted">What you offer and for how much. Leave the price empty to show “on request”.</p>
        {svcs.length > 0 && (
          <ul className="mb-5 flex flex-col divide-y divide-line">
            {svcs.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="font-medium">{s.title}</div>
                  {s.description && <div className="text-sm text-subtle">{s.description}</div>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-brand">{s.price ?? "On request"}</span>
                  <form action={deleteService}>
                    <input type="hidden" name="id" value={s.id} />
                    <button type="submit" aria-label="Remove service" className="rounded-lg p-2 text-subtle hover:bg-paper hover:text-red-700">
                      <Trash />
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
        <AddServiceForm />
      </section>
    </div>
  );
}
