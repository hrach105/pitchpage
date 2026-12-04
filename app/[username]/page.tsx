import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { toEmbed } from "@/lib/embed";
import { formatCount } from "@/lib/pricing-core";
import { countryName, flag } from "@/lib/countries";
import { themeFor } from "@/lib/themes";
import { BadgeCheck } from "@/components/icons";
import type { Profile, Service, Video } from "@/lib/types";
import CollabForm from "./CollabForm";
import TrackView from "./TrackView";

type Params = { params: Promise<{ username: string }> };

async function getProfile(username: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("username", username.toLowerCase()).maybeSingle();
  return data as Profile | null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  const p = await getProfile(username);
  if (!p) return { title: "Not found — Pitchpage" };
  const name = p.display_name ?? p.username;
  return {
    title: `${name} — Creator portfolio`,
    description: p.bio ?? `${name}'s portfolio, rates and collab info on Pitchpage.`,
    openGraph: { images: p.avatar_url ? [p.avatar_url] : [] },
  };
}

export default async function CreatorPage({ params }: Params) {
  const { username } = await params;
  const profile = await getProfile(username);
  if (!profile) notFound();

  const supabase = await createClient();
  const [{ data: videos }, { data: services }] = await Promise.all([
    supabase.from("videos").select("*").eq("profile_id", profile.id).order("position"),
    supabase.from("services").select("*").eq("profile_id", profile.id).order("position"),
  ]);

  const t = themeFor(profile.template);
  const name = profile.display_name ?? profile.username!;
  const place = [profile.location, profile.country ? `${flag(profile.country)} ${countryName(profile.country)}` : null]
    .filter(Boolean)
    .join(" · ");
  const stats = [
    profile.followers != null && { label: "followers", value: formatCount(profile.followers) },
    profile.avg_views != null && { label: "avg views", value: formatCount(profile.avg_views) },
    profile.engagement != null && { label: "engagement", value: `${profile.engagement}%` },
  ].filter(Boolean) as { label: string; value: string }[];
  const socials = [
    profile.tiktok_url && { label: "TikTok", href: profile.tiktok_url },
    profile.instagram_url && { label: "Instagram", href: profile.instagram_url },
    profile.youtube_url && { label: "YouTube", href: profile.youtube_url },
  ].filter(Boolean) as { label: string; href: string }[];
  const vids = (videos ?? []) as Video[];
  const svcs = (services ?? []) as Service[];

  return (
    <main className={`min-h-screen ${t.page}`}>
      <TrackView profileId={profile.id} />
      <div className={`h-48 sm:h-60 ${t.banner}`} />

      <div className="mx-auto -mt-20 flex max-w-[1080px] flex-col gap-8 px-5 pb-16 lg:flex-row">
        <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:w-[320px] lg:self-start">
          <div className={`flex flex-col gap-4 rounded-3xl p-7 ${t.card}`}>
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatar_url} alt={name} className="h-24 w-24 rounded-full object-cover ring-4 ring-white/80" />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-lavender font-display text-4xl font-extrabold text-ink ring-4 ring-white/80">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="flex items-center gap-2 font-display text-3xl font-extrabold tracking-[-0.03em]">
                {name}
                {profile.verified && (
                  <span title="Verified creator" className="text-brand">
                    <BadgeCheck className="h-6 w-6" />
                    <span className="sr-only">Verified</span>
                  </span>
                )}
              </h1>
              <p className={`text-sm ${t.muted}`}>
                @{profile.username}
                {place ? ` · ${place}` : ""}
              </p>
            </div>
            {profile.niches.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {profile.niches.map((n) => (
                  <span key={n} className={`rounded-full px-3 py-1 text-xs font-semibold ${t.chip}`}>
                    {n}
                  </span>
                ))}
              </div>
            )}
            {profile.bio && <p className={`leading-relaxed ${t.muted}`}>{profile.bio}</p>}
            {stats.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {stats.map((s) => (
                  <div key={s.label} className={`rounded-xl p-3 text-center ${t.stat}`}>
                    <div className="font-bold">{s.value}</div>
                    <div className={`text-[11px] ${t.muted}`}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}
            {profile.languages.length > 0 && <p className={`text-sm ${t.muted}`}>Speaks {profile.languages.join(", ")}</p>}
            <a href="#collab" className={`rounded-xl px-5 py-3 text-center font-semibold transition ${t.button}`}>
              Book a collab
            </a>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-3 text-sm font-medium">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={`hover:underline ${t.accent}`}>
                    {s.label} ↗
                  </a>
                ))}
              </div>
            )}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-8 lg:pt-24">
          {vids.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-2xl font-bold">My work</h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {vids.map((v) => {
                  const e = toEmbed(v.url);
                  return e ? (
                    <div key={v.id} className={`overflow-hidden rounded-2xl bg-black ${e.vertical ? "aspect-[9/16]" : "col-span-2 aspect-video md:col-span-3"}`}>
                      <iframe src={e.src} title={v.title ?? `${name} video`} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen className="h-full w-full border-0" />
                    </div>
                  ) : (
                    <a key={v.id} href={v.url} target="_blank" rel="noopener noreferrer" className={`flex aspect-[9/16] items-center justify-center rounded-2xl p-4 text-center text-sm font-semibold ${t.card}`}>
                      {v.title ?? "Watch video ↗"}
                    </a>
                  );
                })}
              </div>
            </section>
          )}

          {svcs.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-2xl font-bold">Rates</h2>
              <div className="flex flex-col gap-3">
                {svcs.map((s) => (
                  <div key={s.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5 ${t.card}`}>
                    <div>
                      <div className="font-semibold">{s.title}</div>
                      {s.description && <div className={`text-sm ${t.muted}`}>{s.description}</div>}
                    </div>
                    <div className={`font-display text-xl font-bold ${t.accent}`}>{s.price ?? "On request"}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {profile.past_brands.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-2xl font-bold">Brands I&apos;ve worked with</h2>
              <div className="flex flex-wrap gap-2">
                {profile.past_brands.map((b) => (
                  <span key={b} className={`rounded-xl px-4 py-2 font-semibold ${t.card}`}>
                    {b}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section id="collab" className={`scroll-mt-6 rounded-3xl p-7 ${t.card}`}>
            <h2 className="font-display text-2xl font-bold">Work with {name}</h2>
            <p className={`mb-5 mt-1 ${t.muted}`}>Tell me about your brand and the content you need.</p>
            <CollabForm profileId={profile.id} name={name} />
          </section>

          {profile.plan === "free" && (
            <Link href="/" className={`self-center text-sm hover:underline ${t.muted}`}>
              Made with <b>pitchpage.</b> — get yours free
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
