const tools = [
  { title: "AI page builder", body: "Paste your TikTok, Instagram or YouTube links. AI picks your best videos and writes your bio.", isNew: true, tone: "bg-lavender-soft" },
  { title: "Live visitor alerts", body: "Know the moment a brand opens your page — where they are and how long they stay.", tone: "bg-mint-soft" },
  { title: "Rate calculator", body: "A fair price for every Reel, TikTok, Short or story, based on your real numbers.", isNew: true, tone: "bg-sky-soft" },
  { title: "Self-updating media kit", body: "Stats stay fresh. Export a clean PDF in one click.", isNew: true, tone: "bg-sky-soft" },
  { title: "Brand deals feed", body: "Paid briefs from across the web, matched to your niche.", tone: "bg-lavender-soft" },
  { title: "AI pitch writer", body: "A personal pitch for any brief, written with your stats and best work.", tone: "bg-mint-soft" },
  { title: "Deals board", body: "Every collab from first message to paid, with deadlines and reminders.", isNew: true, tone: "bg-mint-soft" },
  { title: "Contracts & invoices", body: "Creator-ready contracts, e-signature and invoices you can track.", isNew: true, tone: "bg-sky-soft" },
  { title: "Link-in-bio shop", body: "Affiliate links and products with click tracking.", tone: "bg-lavender-soft" },
];

export default function Tools() {
  return (
    <section id="tools" className="mx-auto max-w-[1240px] px-8 py-[110px]">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-[640px] font-display text-4xl leading-none font-extrabold tracking-[-0.04em] sm:text-[56px]">
          Nine tools. One tab open.
        </h2>
        <p className="max-w-[400px] text-lg leading-relaxed text-muted">
          Stop juggling Canva, Linktree, Notion and spreadsheets.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((t, i) => (
          <div key={t.title} className="lift card flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl font-display font-bold ${t.tone}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              {t.isNew && <span className="rounded-full bg-mint px-2.5 py-1 text-xs font-semibold">NEW</span>}
            </div>
            <h3 className="font-display text-[22px] font-bold">{t.title}</h3>
            <p className="text-[15px] leading-relaxed text-muted">{t.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
