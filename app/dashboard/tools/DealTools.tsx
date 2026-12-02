"use client";

import { useMemo, useState } from "react";
import {
  CONTENT_TYPES,
  PLATFORMS,
  type ContentType,
  type Platform,
  analyzeOffer,
  calculatePrice,
  formatCount,
  money,
} from "@/lib/pricing-core";

type Props = { name: string; followers: number; avgViews: number; engagement: number; isPro: boolean };

const OPTIONS = {
  niche: [["lifestyle", "Lifestyle"], ["beauty", "Beauty"], ["fashion", "Fashion"], ["tech", "Tech"], ["finance", "Finance"], ["gaming", "Gaming"]],
  geo: [["local", "Local market"], ["regional", "Regional"], ["western", "Western Europe"], ["usuk", "US / UK"], ["global", "Global"]],
  creatorTier: [["emerging", "Emerging"], ["steady", "Steady"], ["established", "Established"], ["premium", "Premium"]],
  productionLevel: [["light", "Light (phone, quick)"], ["standard", "Standard"], ["polished", "Polished"], ["premium", "Premium production"]],
  usageRights: [["organic", "Organic only"], ["paidAds30", "Paid ads · 30 days"], ["whitelisting30", "Whitelisting · 30 days"], ["buyout", "Full buyout"]],
  exclusivityDays: [["0", "No exclusivity"], ["30", "30 days"], ["60", "60 days"], ["90", "90 days"]],
  turnaround: [["standard", "Standard"], ["fast72h", "Fast · 72h"], ["rush24h", "Rush · 24h"]],
} as const;

type ProKey = keyof typeof OPTIONS;

const STATUS_STYLE = {
  Underpaid: "bg-red-50 text-red-800",
  Fair: "bg-sky-soft text-[#1F4A9E]",
  "Good deal": "bg-mint-soft text-[#17643F]",
} as const;

export default function DealTools(p: Props) {
  const [platform, setPlatform] = useState<Platform>("Instagram");
  const [type, setType] = useState<ContentType>("video");
  const [followers, setFollowers] = useState(String(p.followers));
  const [engagement, setEngagement] = useState(String(p.engagement));
  const [avgViews, setAvgViews] = useState(p.avgViews ? String(p.avgViews) : "");
  const [deliverables, setDeliverables] = useState("1");
  const [revisions, setRevisions] = useState("1");
  const [pro, setPro] = useState<Record<ProKey, string>>({
    niche: "lifestyle", geo: "global", creatorTier: "steady", productionLevel: "standard",
    usageRights: "organic", exclusivityDays: "0", turnaround: "standard",
  });
  const [offer, setOffer] = useState("");
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("professional");
  const [reply, setReply] = useState("");
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const range = useMemo(
    () =>
      calculatePrice({
        followers: Number(followers.replace(/[, ]/g, "")) || 0,
        engagementRate: Number(engagement) || 0,
        avgViews: Number(avgViews.replace(/[, ]/g, "")) || 0,
        platform,
        contentType: type,
        mode: p.isPro ? "pro" : "basic",
        deliverables: Number(deliverables) || 1,
        revisions: Number(revisions) || 1,
        ...pro,
      }),
    [followers, engagement, avgViews, platform, type, deliverables, revisions, pro, p.isPro]
  );
  const verdict = offer ? analyzeOffer(Number(offer.replace(/[$, ]/g, "")), range) : null;

  async function generate() {
    if (!message.trim()) return;
    setLoading(true);
    setCopied(false);
    try {
      const res = await fetch("/api/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerText: message, tone, counter: verdict?.counter ?? range.target, name: p.name }),
      });
      const data = await res.json();
      setReply(data.reply ?? data.error ?? "");
      setSource(data.source ?? "");
    } catch {
      setReply("Couldn't generate a reply right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const pill = (on: boolean) => `rounded-full px-3.5 py-2 text-sm font-semibold transition ${on ? "bg-ink text-white" : "bg-paper hover:bg-line"}`;

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Rate */}
      <section className="card flex flex-wrap gap-8">
        <div className="flex flex-[1_1_380px] flex-col gap-4">
          <h2 className="font-display text-xl font-bold">1 · Your rate</h2>
          <div role="group" aria-label="Platform" className="flex flex-wrap gap-2">
            {PLATFORMS.map((x) => (
              <button key={x} type="button" aria-pressed={platform === x} onClick={() => setPlatform(x)} className={pill(platform === x)}>{x}</button>
            ))}
          </div>
          <div role="group" aria-label="Content type" className="flex flex-wrap gap-2">
            {CONTENT_TYPES.map((c) => (
              <button key={c.id} type="button" aria-pressed={type === c.id} onClick={() => setType(c.id)} className={pill(type === c.id)}>{c.label}</button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5 text-sm font-semibold">Followers
              <input value={followers} onChange={(e) => setFollowers(e.target.value)} inputMode="numeric" className="input font-normal" />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">Engagement %
              <input value={engagement} onChange={(e) => setEngagement(e.target.value)} inputMode="decimal" className="input font-normal" />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">Avg views
              <input value={avgViews} onChange={(e) => setAvgViews(e.target.value)} inputMode="numeric" placeholder="optional" className="input font-normal" />
            </label>
          </div>

          {p.isPro ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {(Object.keys(OPTIONS) as ProKey[]).map((k) => (
                <label key={k} className="flex flex-col gap-1.5 text-sm font-semibold capitalize">
                  {k.replace(/([A-Z])/g, " $1").replace("Days", "").toLowerCase()}
                  <select value={pro[k]} onChange={(e) => setPro((s) => ({ ...s, [k]: e.target.value }))} className="input font-normal">
                    {OPTIONS[k].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </label>
              ))}
              <label className="flex flex-col gap-1.5 text-sm font-semibold">Deliverables
                <input type="number" min={1} max={20} value={deliverables} onChange={(e) => setDeliverables(e.target.value)} className="input font-normal" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">Revisions included
                <input type="number" min={1} max={10} value={revisions} onChange={(e) => setRevisions(e.target.value)} className="input font-normal" />
              </label>
            </div>
          ) : (
            <p className="rounded-2xl bg-lavender-soft p-4 text-sm">
              <b>Pro pricing</b> adds niche, market, usage rights, exclusivity, rush and revision fees for an exact quote.
            </p>
          )}
        </div>

        <div className="flex flex-[1_1_280px] flex-col justify-center gap-2 rounded-3xl bg-sky-soft p-7">
          <div className="text-sm text-muted">{range.mode === "pro" ? "Your quote" : "Fair range"}</div>
          <div className="font-display text-5xl font-extrabold tracking-[-0.03em] text-brand">
            {money(range.min)}–{money(range.max)}
          </div>
          {range.mode === "pro" && <div className="text-sm">Target quote: <b>{money(range.target)}</b> · minimum to accept: <b>{money(range.min)}</b></div>}
          <div className="text-sm text-muted">≈ {formatCount(range.views)} expected views</div>
          {range.fees && (
            <ul className="mt-2 text-sm text-muted">
              {range.fees.usage > 0 && <li>Usage rights: +{money(range.fees.usage)}</li>}
              {range.fees.exclusivity > 0 && <li>Exclusivity: +{money(range.fees.exclusivity)}</li>}
              {range.fees.rush > 0 && <li>Rush: +{money(range.fees.rush)}</li>}
              {range.fees.revisions > 0 && <li>Extra revisions: +{money(range.fees.revisions)}</li>}
            </ul>
          )}
          <p className="mt-2 text-xs text-subtle">{range.explanation}</p>
        </div>
      </section>

      {/* 2. Offer check */}
      <section className="card flex flex-wrap items-center gap-6">
        <div className="flex flex-[1_1_320px] flex-col gap-3">
          <h2 className="font-display text-xl font-bold">2 · Check the brand&apos;s offer</h2>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">What did they offer? (USD)
            <input value={offer} onChange={(e) => setOffer(e.target.value)} inputMode="numeric" placeholder="$250" className="input font-normal" />
          </label>
        </div>
        {verdict && (
          <div className={`flex flex-[1_1_280px] flex-col gap-1 rounded-3xl p-6 ${STATUS_STYLE[verdict.status]}`}>
            <div className="font-display text-3xl font-extrabold">{verdict.status}</div>
            <div className="text-sm">
              {verdict.status === "Underpaid" && <>Counter with <b>{money(verdict.counter)}</b>.</>}
              {verdict.status === "Fair" && <>It&apos;s in range. You can still ask for <b>{money(verdict.counter)}</b>.</>}
              {verdict.status === "Good deal" && <>Above your range — take it.</>}
            </div>
          </div>
        )}
      </section>

      {/* 3. Reply */}
      <section className="card flex flex-col gap-4">
        <h2 className="font-display text-xl font-bold">3 · Reply to the brand</h2>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Paste their message
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={5} className="input resize-y font-normal" placeholder="Hi! We love your content and would like to offer $200 for one Reel…" />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {[["professional", "Professional"], ["warm", "Warm"], ["firm", "Firm"]].map(([v, l]) => (
            <button key={v} type="button" aria-pressed={tone === v} onClick={() => setTone(v)} className={pill(tone === v)}>{l}</button>
          ))}
          <button type="button" onClick={generate} disabled={loading || !message.trim()} className="btn-primary ml-auto">
            {loading ? "Writing…" : "Write my reply"}
          </button>
        </div>
        {reply && (
          <div className="flex flex-col gap-3 rounded-2xl bg-paper p-5">
            <p className="whitespace-pre-line leading-relaxed">{reply}</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={async () => {
                  try { await navigator.clipboard.writeText(reply); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
                }}
                className="btn-dark py-2 text-sm"
              >
                {copied ? "Copied ✓" : "Copy reply"}
              </button>
              {source === "template" && (
                <span className="text-xs text-subtle">{p.isPro ? "Template reply (AI unavailable right now)" : "Template reply · AI-written replies are on Pro"}</span>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
