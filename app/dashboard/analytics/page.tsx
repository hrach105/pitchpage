import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { countryName, flag } from "@/lib/countries";
import { isPaid, type Plan } from "@/lib/types";
import AlertsToggle from "./AlertsToggle";

export const metadata = { title: "Analytics — Pitchpage" };

type View = { created_at: string; country: string | null; device: string | null; referrer: string | null; duration_ms: number | null };

const fmtDuration = (ms: number) => {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
};

function top<T extends string>(rows: View[], key: (v: View) => T | null, n = 5) {
  const m = new Map<T, number>();
  rows.forEach((r) => {
    const k = key(r);
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  });
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const [{ data: profile }, { data }] = await Promise.all([
    supabase.from("profiles").select("plan, alerts_enabled").eq("id", user!.id).single(),
    supabase
      .from("page_views")
      .select("created_at, country, device, referrer, duration_ms")
      .eq("profile_id", user!.id)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(5000),
  ]);
  const views = (data ?? []) as View[];
  const pro = isPaid(profile?.plan as Plan);

  const timed = views.filter((v) => v.duration_ms != null && v.duration_ms > 0);
  const avg = timed.length ? timed.reduce((a, v) => a + (v.duration_ms ?? 0), 0) / timed.length : 0;

  // Daily bars (last 30 days)
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(Date.now() - (29 - i) * 864e5);
    return d.toISOString().slice(0, 10);
  });
  const perDay = new Map(days.map((d) => [d, 0]));
  views.forEach((v) => {
    const d = v.created_at.slice(0, 10);
    if (perDay.has(d)) perDay.set(d, (perDay.get(d) ?? 0) + 1);
  });
  const max = Math.max(1, ...perDay.values());

  const countries = top(views, (v) => v.country);
  const devices = top(views, (v) => v.device);
  const sources = top(views, (v) => v.referrer ?? "Direct");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">Analytics</h1>
          <p className="mt-1 text-muted">Who looks at your page — last 30 days.</p>
        </div>
        {pro && <AlertsToggle enabled={!!profile?.alerts_enabled} />}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-lavender-soft p-6">
          <div className="text-sm text-muted">Views</div>
          <div className="font-display text-4xl font-extrabold">{views.length.toLocaleString("en-US")}</div>
        </div>
        <div className="rounded-3xl bg-sky-soft p-6">
          <div className="text-sm text-muted">Avg. time on page</div>
          <div className="font-display text-4xl font-extrabold">{pro ? fmtDuration(avg) : "—"}</div>
        </div>
        <div className="rounded-3xl bg-mint-soft p-6">
          <div className="text-sm text-muted">Countries</div>
          <div className="font-display text-4xl font-extrabold">{pro ? new Set(views.map((v) => v.country).filter(Boolean)).size : "—"}</div>
        </div>
      </div>

      <section className="card">
        <h2 className="mb-4 font-display text-xl font-bold">Views per day</h2>
        <div className="flex h-40 items-end gap-1" role="img" aria-label="Daily views for the last 30 days">
          {days.map((d) => {
            const n = perDay.get(d) ?? 0;
            return (
              <div key={d} className="group relative flex-1">
                <div className="rounded-t-md bg-brand/80 transition group-hover:bg-brand" style={{ height: `${Math.max(2, (n / max) * 150)}px` }} />
                <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded bg-ink px-1.5 py-0.5 text-xs whitespace-nowrap text-white group-hover:block">
                  {d.slice(5)}: {n}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="relative">
        <div className={`grid gap-4 md:grid-cols-3 ${pro ? "" : "pointer-events-none blur-sm select-none"}`} aria-hidden={!pro}>
          <TopList title="Top countries" rows={countries.map(([c, n]) => [`${flag(c)} ${countryName(c)}`, n] as [string, number])} />
          <TopList title="Devices" rows={devices.map(([d, n]) => [d.charAt(0).toUpperCase() + d.slice(1), n] as [string, number])} />
          <TopList title="Sources" rows={sources} />
        </div>
        {!pro && <Upsell />}
      </div>

      <section className="card relative">
        <h2 className="mb-4 font-display text-xl font-bold">Recent visitors</h2>
        {views.length === 0 ? (
          <p className="text-muted">No visits yet. Share your link to see who's looking.</p>
        ) : (
          <div className={`overflow-x-auto ${pro ? "" : "pointer-events-none blur-sm select-none"}`} aria-hidden={!pro}>
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-subtle">
                <tr>
                  <th className="py-2 font-medium">When</th>
                  <th className="py-2 font-medium">Country</th>
                  <th className="py-2 font-medium">Device</th>
                  <th className="py-2 font-medium">Source</th>
                  <th className="py-2 font-medium">Time on page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {views.slice(0, 25).map((v, i) => (
                  <tr key={i}>
                    <td className="py-2.5">{new Date(v.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</td>
                    <td className="py-2.5">{v.country ? `${flag(v.country)} ${countryName(v.country)}` : "—"}</td>
                    <td className="py-2.5 capitalize">{v.device ?? "—"}</td>
                    <td className="py-2.5">{v.referrer ?? "Direct"}</td>
                    <td className="py-2.5">{v.duration_ms ? fmtDuration(v.duration_ms) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!pro && views.length > 0 && <Upsell />}
      </section>
    </div>
  );
}

function TopList({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <section className="card">
      <h2 className="mb-3 font-display text-lg font-bold">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">No data yet.</p>
      ) : (
        <ul className="flex flex-col gap-2 text-sm">
          {rows.map(([k, n]) => (
            <li key={k} className="flex justify-between gap-3">
              <span className="truncate">{k}</span>
              <b>{n}</b>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Upsell() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="rounded-2xl bg-white p-5 text-center shadow-float">
        <p className="font-display text-lg font-bold">See who's looking</p>
        <p className="mt-1 text-sm text-muted">Countries, devices, sources, time on page and live alerts are on Pro.</p>
        <Link href="/dashboard/billing" className="btn-primary mt-3 py-2 text-sm">
          Upgrade to Pro
        </Link>
      </div>
    </div>
  );
}
