const faq = [
  ["Is it really free?", "Yes. The Free plan has no time limit. Upgrade only when you want more tools."],
  ["Do you take a cut of my deals?", "No. Brands pay you directly and we take 0% commission."],
  ["Do I need a big following?", "No. Brands increasingly hire small creators for UGC — quality and engagement matter more than size."],
  ["Can I use my own domain?", "Yes, on Pro and above you can connect a domain you own."],
  ["Where do the brand deals come from?", "From public posts on X and LinkedIn, plus brands who post briefs on Pitchpage directly."],
];

export default function Faq() {
  return (
    <section className="mx-auto max-w-[860px] px-8 pb-[110px]">
      <h2 className="mb-8 text-center font-display text-4xl font-extrabold tracking-[-0.04em] sm:text-[52px]">Questions</h2>
      <div className="flex flex-col gap-3">
        {faq.map(([q, a], i) => (
          <details key={q} open={i === 0} className="group rounded-2xl bg-white px-6 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 font-display text-xl font-bold">
              {q}
              <span className="text-2xl text-brand transition group-open:rotate-45">+</span>
            </summary>
            <p className="pb-5 leading-relaxed text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
