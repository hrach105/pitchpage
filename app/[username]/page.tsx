import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { toEmbed } from "@/lib/embed";
import { formatCount } from "@/lib/pricing-core";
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

  const name = profile.display_name ?? profile.username!;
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

  return (
    <main className="min-h-screen">
      <TrackView profileId={profile.id} />
      <div className="h-48 bg-linear-to-br from-lavender via-sky to-mint sm:h-60" />

      <div className="mx-auto -mt-20 flex max-w-[1080px] flex-col gap-8 px-5 pb-16 lg:flex-row">
        {/* Left: identity */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:w-[320px] lg:self-start">
          <div className="card flex flex-col gap-4 p-7 shadow-soft">
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatar_url} alt={name} className="h-24 w-24 rounded-full object-cover ring-4 ring-white" />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-lavender font-display text-4xl font-extrabold ring-4 ring-white">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{name}</h1>
              <p className="text-sm text-subtle">
                @{profile.username}
                {profile.location ? ` · ${profile.location}` : ""}
              </p>
            </div>
            {profile.niches.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {profile.niches.map((n) => (
                  <span key={n} className="rounded-full bg-lavender-soft px-3 py-1 text-xs font-semibold">
                    {n}
                  </span>
                ))}
              </div>
            )}
            {profile.bio && <p className="leading-relaxed text-muted">{profile.bio}</p>}
            {stats.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-xl bg-paper p-3 text-center">
                    <div className="font-bold">{s.value}</div>
                    <div className="text-[11px] text-subtle">{s.label}</div>
                  </div>
                ))}
              </div>
            )}
            <a href="#collab" className="btn-dark rounded-xl">
              Book a collab
            </a>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-3 text-sm font-medium">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                    {s.label} ↗
                  </a>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right: work, rates, contact */}
        <div className="flex min-w-0 flex-1 flex-col gap-8 lg:pt-24">
          {(videos as Video[] | null)?.length ? (
            <section>
              <h2 className="mb-4 font-display text-2xl font-bold">My work</h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {(videos as Video[]).map((v) => {
                  const e = toEmbed(v.url);
                  return e ? (
                    <div key={v.id} className={`overflow-hidden rounded-2xl bg-white ${e.vertical ? "aspect-[9/16]" : "col-span-2 aspect-video md:col-span-3"}`}>
                      <iframe
                        src={e.src}
                        title={v.title ?? `${name} video`}
                        loading="lazy"
                        allow="encrypted-media; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                  ) : (
                    <a key={v.id} href={v.url} target="_blank" rel="noopener noreferrer" className="card flex aspect-[9/16] items-center justify-center text-center text-sm font-semibold hover:text-brand">
                      {v.title ?? "Watch video ↗"}
                    </a>
                  );
                })}
              </div>
            </section>
          ) : null}

          {(services as Service[] | null)?.length ? (
            <section>
              <h2 className="mb-4 font-display text-2xl font-bold">Rates</h2>
              <div className="flex flex-col gap-3">
                {(services as Service[]).map((s) => (
                  <div key={s.id} className="card flex flex-wrap items-center justify-between gap-3 p-5">
                    <div>
                      <div className="font-semibold">{s.title}</div>
                      {s.description && <div className="text-sm text-muted">{s.description}</div>}
                    </div>
                    {s.price && <div className="font-display text-xl font-bold text-brand">{s.price}</div>}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {profile.past_brands.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-2xl font-bold">Brands I&apos;ve worked with</h2>
              <div className="flex flex-wrap gap-2">
                {profile.past_brands.map((b) => (
                  <span key={b} className="rounded-xl bg-white px-4 py-2 font-semibold shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
                    {b}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section id="collab" className="card scroll-mt-6 p-7">
            <h2 className="font-display text-2xl font-bold">Work with {name}</h2>
            <p className="mb-5 mt-1 text-muted">Tell me about your brand and the content you need.</p>
            <CollabForm profileId={profile.id} name={name} />
          </section>

          {profile.plan === "free" && (
            <Link href="/" className="self-center text-sm text-subtle hover:text-brand">
              Made with <b>pitchpage.</b> — get yours free
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
