import Link from "next/link";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <h1 className="font-display text-5xl font-extrabold tracking-[-0.04em]">This page is free.</h1>
      <p className="max-w-[420px] text-muted">Nobody has claimed this link yet. It could be yours.</p>
      <Link href="/login" className="btn-primary">
        Claim it now
      </Link>
    </main>
  );
}
