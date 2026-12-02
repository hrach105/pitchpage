import ClaimForm from "./ClaimForm";
import { Eye } from "@/components/icons";

export default function Hero() {
  return (
    <section className="mx-auto flex max-w-[1240px] flex-col items-center gap-[26px] px-8 pt-[72px] text-center">
      <span className="flex items-center gap-2 rounded-full bg-white py-[7px] pl-3.5 pr-2 text-sm shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
        AI builds your page from your TikTok
        <span className="rounded-full bg-mint px-2.5 py-[3px] text-xs font-semibold">NEW</span>
      </span>

      <h1 className="max-w-[1000px] font-display text-6xl leading-[0.92] font-extrabold tracking-[-0.05em] sm:text-8xl lg:text-[104px]">
        Get paid to <span className="text-brand">create</span>.
      </h1>

      <p className="max-w-[620px] text-lg leading-relaxed text-muted sm:text-[21px]">
        One beautiful page that pitches brands for you — your best videos, live stats and fair rates, all in one link.
      </p>

      <ClaimForm />
      <p className="text-sm text-subtle">Free forever · No card · 0% commission</p>

      {/* Browser mockup */}
      <div className="relative mt-10 w-full max-w-[1080px]">
        <div className="overflow-hidden rounded-t-3xl bg-white text-left shadow-[0_-10px_60px_rgba(60,40,140,0.12)]">
          <div className="flex items-center gap-2 border-b border-line px-[18px] py-3.5">
            <span className="h-[11px] w-[11px] rounded-full bg-[#E5E2DA]" />
            <span className="h-[11px] w-[11px] rounded-full bg-[#E5E2DA]" />
            <span className="h-[11px] w-[11px] rounded-full bg-[#E5E2DA]" />
            <span className="ml-4 rounded-lg bg-paper px-3.5 py-1.5 text-[13px] text-subtle">pitchpage.co/yourname</span>
          </div>
          <div className="flex flex-wrap gap-8 p-6 sm:p-9">
            <div className="flex flex-[0_1_260px] flex-col gap-3.5">
              <div className="h-[84px] w-[84px] rounded-full bg-linear-to-br from-lavender to-sky" />
              <div className="font-display text-[26px] font-bold">Your name</div>
              <div className="text-sm text-subtle">Beauty · Lifestyle · UGC</div>
              <div className="flex gap-2 text-[13px]">
                <span className="rounded-[10px] bg-lavender-soft px-3 py-2">
                  <b>48K</b> followers
                </span>
                <span className="rounded-[10px] bg-mint-soft px-3 py-2">
                  <b>6.2%</b> eng.
                </span>
              </div>
              <span className="rounded-xl bg-ink p-3 text-center text-sm font-semibold text-white">Book a collab</span>
            </div>
            <div className="grid flex-[1_1_520px] grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="h-[230px] rounded-2xl bg-[#EDE7FF]" />
              <div className="h-[230px] rounded-2xl bg-[#DFF6EA]" />
              <div className="h-[230px] rounded-2xl bg-sky-soft" />
              <div className="h-[230px] rounded-2xl bg-[#F3EFE6]" />
            </div>
          </div>
        </div>

        <div className="absolute top-[110px] -left-[30px] hidden animate-float items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-left shadow-float lg:flex">
          <span className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-lavender-soft text-brand">
            <Eye className="h-[18px] w-[18px]" />
          </span>
          <div>
            <div className="text-sm font-semibold">A brand is viewing</div>
            <div className="text-xs text-subtle">Berlin · just now</div>
          </div>
        </div>
        <div className="absolute top-[200px] -right-[30px] hidden animate-float-slow rounded-2xl bg-white px-[18px] py-4 text-left shadow-float lg:block">
          <div className="text-xs text-subtle">Suggested rate · 1 Reel</div>
          <div className="font-display text-[30px] font-extrabold text-brand">$420</div>
        </div>
      </div>
    </section>
  );
}
