import ClaimForm from "./ClaimForm";
import Logo from "@/components/Logo";

export default function Footer() {
  return (
    <footer className="px-8 pb-10">
      <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-6 rounded-[36px] bg-lavender px-8 py-[72px] text-center">
        <h2 className="max-w-[760px] font-display text-4xl leading-none font-extrabold tracking-[-0.04em] sm:text-[60px]">
          Your next brand deal starts with a link.
        </h2>
        <p className="max-w-[520px] text-lg text-[#2B2350]">Claim your name before someone else does.</p>
        <ClaimForm buttonLabel="Claim my link" />
      </div>
      <div className="mx-auto mt-10 flex max-w-[1240px] flex-wrap items-center justify-between gap-5 text-sm text-subtle">
        <Logo className="text-xl text-ink" />
        <nav aria-label="Footer" className="flex flex-wrap gap-6">
          <a href="#tools" className="hover:text-brand">Tools</a>
          <a href="#pricing" className="hover:text-brand">Pricing</a>
          <a href="/privacy" className="hover:text-brand">Privacy</a>
          <a href="/terms" className="hover:text-brand">Terms</a>
          <a href="/refunds" className="hover:text-brand">Refunds</a>
          <a href="/cookies" className="hover:text-brand">Cookies</a>
        </nav>
        <span>© {new Date().getFullYear()} Pitchpage</span>
      </div>
    </footer>
  );
}
