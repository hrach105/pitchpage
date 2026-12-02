"use client";

import { useState } from "react";
import { CONTENT_TYPES, PLATFORMS, type ContentType, type Platform, calculatePrice, formatCount, money } from "@/lib/pricing-core";

export default function RateCalculator() {
  const [platform, setPlatform] = useState<Platform>("Instagram");
  const [type, setType] = useState<ContentType>("video");
  const [slider, setSlider] = useState(30);
  const [engagement, setEngagement] = useState(4);
  const followers = Math.round(Math.pow(10, 3 + (slider / 100) * 3)); // 1K → 1M
  const r = calculatePrice({ followers, engagementRate: engagement, platform, contentType: type });
  const typeLabel = CONTENT_TYPES.find((c) => c.id === type)?.label.toLowerCase();

  const pill = (on: boolean) => `rounded-full px-4 py-2.5 text-[15px] font-semibold transition ${on ? "bg-ink text-white" : "bg-white hover:bg-white/70"}`;

  return (
    <section id="rates" className="mx-auto max-w-[1240px] px-8 pb-[110px]">
      <div className="flex flex-wrap gap-12 rounded-[36px] bg-sky-soft p-8 sm:p-12">
        <div className="flex flex-[1_1_420px] flex-col gap-6">
          <span className="text-sm font-bold tracking-widest text-[#2457C5]">FREE TOOL</span>
          <h2 className="font-display text-4xl leading-none font-extrabold tracking-[-0.04em] sm:text-[52px]">What should you charge?</h2>
          <div role="group" aria-label="Platform" className="flex flex-wrap gap-2">
            {PLATFORMS.map((p) => (
              <button key={p} type="button" onClick={() => setPlatform(p)} aria-pressed={platform === p} className={pill(platform === p)}>
                {p}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Content type" className="flex flex-wrap gap-2">
            {CONTENT_TYPES.map((c) => (
              <button key={c.id} type="button" onClick={() => setType(c.id)} aria-pressed={type === c.id} className={pill(type === c.id)}>
                {c.label}
              </button>
            ))}
          </div>
          <label className="flex flex-col gap-3 font-semibold">
            <span className="flex justify-between">
              Followers <span>{formatCount(followers)}</span>
            </span>
            <input type="range" min={1} max={100} value={slider} onChange={(e) => setSlider(Number(e.target.value))} className="w-full accent-brand" />
          </label>
          <label className="flex flex-col gap-3 font-semibold">
            <span className="flex justify-between">
              Engagement rate <span>{engagement}%</span>
            </span>
            <input type="range" min={0.5} max={12} step={0.5} value={engagement} onChange={(e) => setEngagement(Number(e.target.value))} className="w-full accent-brand" />
          </label>
        </div>
        <div className="flex flex-[1_1_340px] flex-col justify-center gap-2.5 rounded-3xl bg-white p-8 shadow-soft">
          <div className="text-[15px] text-muted">
            Fair price for one {platform} {typeLabel}
          </div>
          <div className="font-display text-5xl leading-none font-extrabold tracking-[-0.04em] text-brand sm:text-[60px]">
            {money(r.min)}–{money(r.max)}
          </div>
          <div className="text-sm text-muted">≈ {formatCount(r.views)} expected views</div>
          <div className="mt-2 text-[13px] leading-normal text-subtle">
            Estimate. Pro adds niche, usage rights, exclusivity and rush fees — plus an offer checker and AI replies.
          </div>
        </div>
      </div>
    </section>
  );
}
