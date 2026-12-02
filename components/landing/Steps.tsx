export default function Steps() {
  return (
    <section className="mt-0 bg-white px-8 py-[110px]">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="mx-auto mb-14 max-w-[760px] text-center font-display text-4xl leading-none font-extrabold tracking-[-0.04em] sm:text-[56px]">
          From “love your content” to “payment received”.
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="lift flex flex-col gap-3.5 rounded-[28px] bg-lavender-soft p-8">
            <span className="font-bold text-brand">01 · Build</span>
            <h3 className="font-display text-[30px] font-bold tracking-[-0.02em]">Your page in 60 seconds</h3>
            <p className="leading-relaxed text-muted">
              Paste your links. AI picks your best videos, writes your bio and keeps your stats fresh.
            </p>
            <div className="mt-2.5 flex flex-col gap-2 rounded-2xl bg-white p-3.5">
              <div className="h-2.5 w-[70%] rounded-md bg-[#E4DCFF]" />
              <div className="h-2.5 w-[45%] rounded-md bg-[#EEEAFB]" />
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                <div className="h-14 rounded-lg bg-[#E4DCFF]" />
                <div className="h-14 rounded-lg bg-[#EEEAFB]" />
                <div className="h-14 rounded-lg bg-[#E4DCFF]" />
              </div>
            </div>
          </div>

          <div className="lift flex flex-col gap-3.5 rounded-[28px] bg-mint-soft p-8">
            <span className="font-bold text-[#17804F]">02 · Pitch</span>
            <h3 className="font-display text-[30px] font-bold tracking-[-0.02em]">Find deals, pitch in a click</h3>
            <p className="leading-relaxed text-muted">
              Paid briefs matched to your niche. AI writes a personal pitch with your numbers.
            </p>
            <div className="mt-2.5 flex flex-col gap-2 text-sm">
              <div className="flex justify-between rounded-xl bg-white px-3.5 py-3">
                <span>Skincare · 2 TikToks</span>
                <b>$600</b>
              </div>
              <div className="flex justify-between rounded-xl bg-white px-3.5 py-3">
                <span>Earbuds · 1 Short</span>
                <b>$350</b>
              </div>
            </div>
          </div>

          <div className="lift flex flex-col gap-3.5 rounded-[28px] bg-sky-soft p-8">
            <span className="font-bold text-[#2457C5]">03 · Get paid</span>
            <h3 className="font-display text-[30px] font-bold tracking-[-0.02em]">Contracts &amp; invoices built in</h3>
            <p className="leading-relaxed text-muted">
              Send a contract, get it signed, invoice the brand — and see the moment it&apos;s paid.
            </p>
            <div className="mt-2.5 flex items-center justify-between rounded-2xl bg-white px-4 py-3.5">
              <div>
                <div className="text-[13px] text-subtle">Invoice #0042</div>
                <div className="font-bold">$600.00</div>
              </div>
              <span className="rounded-full bg-mint px-3 py-1 text-[13px] font-semibold">Paid</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
