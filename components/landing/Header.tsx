import Link from "next/link";
import Logo from "@/components/Logo";

const links = [
  { href: "/creators", label: "Find creators" },
  { href: "/#tools", label: "Tools" },
  { href: "/#rates", label: "Rates" },
  { href: "/#pricing", label: "Pricing" },
];

export default function Header() {
  return (
    <header className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-5 px-8 py-[22px]">
      <Logo />
      <nav
        aria-label="Main"
        className="hidden flex-wrap gap-1.5 rounded-full bg-white p-1.5 text-[15px] font-medium shadow-[0_2px_10px_rgba(0,0,0,0.05)] md:flex"
      >
        {links.map((l) => (
          <a key={l.href} href={l.href} className="rounded-full px-4 py-2 transition hover:bg-paper hover:text-brand">
            {l.label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <Link href="/login" className="px-3 py-3 font-medium hover:text-brand">
          Log in
        </Link>
        <Link href="/login" className="btn-dark">
          Get my page
        </Link>
      </div>
    </header>
  );
}
