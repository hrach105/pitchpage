import Link from "next/link";

export default function Logo({ className = "text-[26px]" }: { className?: string }) {
  return (
    <Link href="/" className={`font-display font-extrabold tracking-[-0.03em] ${className}`}>
      pitchpage<span className="text-brand">.</span>
    </Link>
  );
}
