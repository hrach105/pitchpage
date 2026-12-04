import Link from "next/link";
import Header from "@/components/landing/Header";
import { createClient } from "@/lib/supabase/server";
import { COUNTRIES, countryName, flag } from "@/lib/countries";
import { formatCount } from "@/lib/pricing-core";
import { NICHES, type Plan } from "@/lib/types";
import { BadgeCheck } from "@/components/icons";

export const metadata = {
  title: "Find creators — Pitchpage",
  description: "Browse UGC creators and influencers by niche, country, language and audience size. Contact them directly, 0% fees.",
};

type Search = { q?: string; niche?: string; country?: string; lang?: string; min?: string; page?: string };
type Row = {
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  niches: string[];
  country: string | null;
  languages: string[];
  followers: number | null;
  engagement: number | null;
  plan: Plan;
  verified: boolean;
};

const PER_PAGE = 24;
const MIN_OPTIONS = [
  ["", "Any audience"],
  ["1000", "1K+"],
  ["10000", "10K+"],
  ["50000", "50K+"],
  ["100000", "100K+"],
  ["500000", "500K+"],
] as const;
const RANK: Record<Plan, number> = { business: 0, lifetime: 0, pro: 1, free: 2 };

export default async function CreatorsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const supabase = await createClient();

  let q = supabase
    .from("profiles")
    .select("username, display_name, avatar_url, niches, country, languages, followers, engagement, plan, verified")
    .not("username", "is", null)
    .order("followers", { ascending: false, nullsFirst: false })
    .limit(500);
  if (sp.niche && NICHES.includes(sp.niche)) q = q.contains("niches", [sp.niche]);
  if (sp.country && /^[A-Z]{2}$/.test(sp.country)) q = q.eq("country", sp.country);
  if (sp.lang) q = q.contains("languages", [sp.lang.trim().slice(0, 30)]);
  if (Number(sp.min) > 0) q = q.gte("followers", Number(sp.min));
  if (sp.q) {
    const term = sp.q.replace(/[%,()]/g, " ").trim().slice(0, 50);
    if (term) q = q.or(`display_name.ilike.%${term}%,username.ilike.%${term}%`);
  }
  const { data } = await q;

  // Paid plans first (search priority), then by audience size
  const rows = ((data ?? []) as Row[]).sort((a, b) => RANK[a.plan] - RANK[b.plan] || (b.followers ?? 0) - (a.followers ?? 0));
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const shown = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const pageHref = (n: number) => {
    const u = new URLSearchParams(Object.entries(sp).filter(([k, v]) => k !== "page" && v) as [string, string][]);
    if (n > 1) u.set("page", String(n));
    const qs = u.toString();
    return `/creators${qs ? `?${qs}` : ""}`;
  };

  return (
    <main>
      <Header />
      <section className="mx-auto max-w-[1240px] px-8 pt-10 pb-24">
        <h1 className="font-display text-5xl font-extrabold tracking-[-0.04em] sm:text-6xl">Find creators</h1>
        <p className="mt-3 max-w-[620px] text-lg text-muted">
          UGC creators and influencers from around the world. Filter, open their page and send a brief directly — no agency fees.
        </p>

        <form method="get" className="mt-8 grid gap-3 rounded-3xl bg-white p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-6">
          <label className="lg:col-span-2">
            <span className="sr-only">Search by name</span>
            <input name="q" defaultValue={sp.q} placeholder="Search by name" className="input" />
          </label>
          <label>
            <span className="sr-only">Niche</span>
            <select name="niche" defaultValue={sp.niche ?? ""} className="input">
              <option value="">Any niche</option>
              {NICHES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Country</span>
            <select name="country" defaultValue={sp.country ?? ""} className="input">
              <option value="">Any country</option>
              {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Minimum followers</span>
            <select name="min" defaultValue={sp.min ?? ""} className="input">
              {MIN_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <div className="flex gap-2">
            <label className="flex-1">
              <span className="sr-only">Language</span>
              <input name="lang" defaultValue={sp.lang} placeholder="Language" className="input" />
            </label>
            <button type="submit" className="btn-primary">Search</button>
          </div>
        </form>

        <p className="mt-6 text-sm text-subtle">
          {rows.length} creator{rows.length === 1 ? "" : "s"} found
        </p>

        {shown.length === 0 ? (
          <div className="card mt-4 text-center">
            <p className="font-display text-xl font-bold">No creators match these filters yet.</p>
            <p className="mt-1 text-muted">Try fewer filters — or <Link href="/login" className="font-semibold text-brand">create your own page</Link>.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((c) => {
              const name = c.display_name ?? c.username;
              return (
                <Link key={c.username} href={`/${c.username}`} className="lift card flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    {c.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.avatar_url} alt="" className="h-14 w-14 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-lavender font-display text-xl font-extrabold">
                        {name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 truncate font-display text-lg font-bold">
                        {name}
                        {c.verified && <BadgeCheck className="h-4 w-4 flex-none text-brand" />}
                      </div>
                      <div className="truncate text-sm text-subtle">
                        @{c.username}
                        {c.country ? ` · ${flag(c.country)} ${countryName(c.country)}` : ""}
                      </div>
                    </div>
                  </div>
                  {c.niches.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {c.niches.map((n) => (
                        <span key={n} className="rounded-full bg-lavender-soft px-2.5 py-0.5 text-xs font-semibold">{n}</span>
                      ))}
                    </div>
                  )}
                  <div className="mt-auto flex gap-4 text-sm">
                    <span><b>{c.followers != null ? formatCount(c.followers) : "—"}</b> <span className="text-subtle">followers</span></span>
                    {c.engagement != null && <span><b>{c.engagement}%</b> <span className="text-subtle">eng.</span></span>}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Pages" className="mt-8 flex justify-center gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={pageHref(n)} aria-current={n === page ? "page" : undefined} className={`rounded-xl px-4 py-2 font-semibold ${n === page ? "bg-ink text-white" : "bg-white"}`}>
                {n}
              </Link>
            ))}
          </nav>
        )}
      </section>
    </main>
  );
}
