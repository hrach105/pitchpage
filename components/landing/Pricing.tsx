"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "@/components/icons";

type Plan = { name: string; monthly: string; yearly: string; per?: string; tag: string; cta: string; items: string[]; hot?: boolean; once?: boolean };

const plans: Plan[] = [
  { name: "Free", monthly: "$0", yearly: "$0", tag: "Start pitching today.", cta: "Start free", items: ["Your page + link", "5 videos", "Collab form & inbox", "Basic analytics", "Rate calculator"] },
  { name: "Pro", monthly: "$9", yearly: "$90", tag: "For creators landing regular deals.", cta: "Go Pro", hot: true, items: ["Unlimited videos", "All templates", "Live visitor alerts", "Pro rate calculator", "Offer checker + AI replies", "Custom domain"] },
  { name: "Business", monthly: "$19", yearly: "$190", tag: "Run the whole business here.", cta: "Go Business", items: ["Everything in Pro", "Deals board", "Contracts & e-sign", "Invoices", "Link-in-bio shop", "Top of brand search"] },
  { name: "Lifetime", monthly: "$79", yearly: "$79", tag: "Business, forever. Early-bird only.", cta: "Get Lifetime", once: true, items: ["Everything in Business", "All future tools", "No renewals", "Founder badge"] },
];

export default function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="mx-auto max-w-[1240px] px-8 pb-[110px]">
      <div className="mb-12 flex flex-col items-center gap-5 text-center">
        <h2 className="font-display text-4xl leading-none font-extrabold tracking-[-0.04em] sm:text-[56px]">
          One deal pays for a year.
        </h2>
        <div role="group" aria-label="Billing period" className="flex rounded-full bg-white p-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
          {[false, true].map((y) => (
            <button
              key={String(y)}
              type="button"
              onClick={() => setYearly(y)}
              aria-pressed={yearly === y}
              className={`rounded-full px-5 py-2.5 text-[15px] font-semibold transition ${yearly === y ? "bg-ink text-white" : "text-muted"}`}
            >
              {y ? "Yearly · 2 months free" : "Monthly"}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => {
          const price = yearly ? p.yearly : p.monthly;
          const per = p.once ? "once" : p.name === "Free" ? "forever" : yearly ? "/ year" : "/ month";
          return (
            <div
              key={p.name}
              className={`lift flex flex-col gap-4 rounded-3xl p-7 ${p.hot ? "bg-lavender-soft ring-2 ring-lavender" : "bg-white shadow-[0_2px_10px_rgba(0,0,0,0.04)]"}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xl font-bold">{p.name}</span>
                {p.hot && <span className="rounded-full bg-mint px-2.5 py-1 text-xs font-semibold">POPULAR</span>}
              </div>
              <div>
                <span className="font-display text-[44px] font-extrabold tracking-[-0.03em]">{price}</span>
                <span className="text-subtle"> {per}</span>
              </div>
              <p className="min-h-[42px] text-sm leading-normal text-muted">{p.tag}</p>
              <Link
                href={p.name === "Free" ? "/login" : "/login?next=billing"}
                className={`rounded-xl py-3 text-center font-semibold transition ${p.hot ? "bg-brand text-white hover:bg-brand-dark" : "bg-paper hover:bg-line"}`}
              >
                {p.cta}
              </Link>
              <ul className="flex flex-col gap-2.5 text-sm">
                {p.items.map((it) => (
                  <li key={it} className="flex gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 flex-none text-brand" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
