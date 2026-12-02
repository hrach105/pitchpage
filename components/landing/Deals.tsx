const deals = [
  { tag: "BEAUTY", tone: "bg-lavender-soft", title: "Skincare routine · 2 TikToks", src: "via X" },
  { tag: "TECH", tone: "bg-sky-soft", title: "Earbuds unboxing · YouTube Short", src: "via LinkedIn" },
  { tag: "FOOD", tone: "bg-mint-soft", title: "Recipe with a sauce brand · Reel", src: "Direct brief" },
  { tag: "TRAVEL", tone: "bg-lavender-soft", title: "Boutique hotel stay · 3 Reels", src: "Direct brief" },
];

export default function Deals() {
  return (
    <section id="deals" className="mx-auto flex max-w-[1240px] flex-wrap gap-12 px-8 pb-[110px]">
      <div className="flex flex-[1_1_360px] flex-col gap-5">
        <h2 className="font-display text-4xl leading-none font-extrabold tracking-[-0.04em] sm:text-[52px]">
          Paid briefs, served daily.
        </h2>
        <p className="text-[17px] leading-relaxed text-muted">
          We collect brand deals posted across X, LinkedIn and directly by brands — then match them to your niche. AI
          writes the pitch; you hit send.
        </p>
      </div>
      <div className="flex flex-[1.4_1_520px] flex-col gap-3">
        {deals.map((d) => (
          <div
            key={d.title}
            className="lift flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-2xl bg-white px-5 py-[18px] shadow-[0_2px_10px_rgba(0,0,0,0.04)]"
          >
            <div className="flex items-center gap-3.5">
              <span className={`rounded-lg px-2 py-1 text-xs font-bold ${d.tone}`}>{d.tag}</span>
              <span className="font-semibold">{d.title}</span>
            </div>
            <span className="text-sm text-subtle">{d.src}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
