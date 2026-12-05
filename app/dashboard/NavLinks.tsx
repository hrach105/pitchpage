"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, Chart, Home, Inbox, Spark, User } from "@/components/icons";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: Home },
  { href: "/dashboard/profile", label: "My page", icon: User },
  { href: "/dashboard/inquiries", label: "Inquiries", icon: Inbox, badge: true },
  { href: "/dashboard/analytics", label: "Analytics", icon: Chart },
  { href: "/dashboard/tools", label: "Deal tools", icon: Spark },
  { href: "/dashboard/billing", label: "Plan & billing", icon: Card },
];

const isActive = (path: string, href: string) => (href === "/dashboard" ? path === href : path === href || path.startsWith(`${href}/`));

export default function NavLinks({ newCount }: { newCount: number }) {
  const path = usePathname();
  // Highlight the tab the moment it is clicked, before the page finishes loading
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => setPending(null), [path]);
  const current = pending ?? path;

  return (
    <>
      {NAV.map(({ href, label, icon: Icon, badge }) => {
        const active = isActive(current, href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setPending(href)}
            aria-current={active ? "page" : undefined}
            className={`relative flex flex-none items-center gap-3 rounded-xl px-3 py-2.5 font-medium transition-colors ${
              active ? "bg-lavender-soft text-brand" : "text-muted hover:bg-paper hover:text-ink"
            }`}
          >
            {active && <span className="absolute top-2 bottom-2 left-0 hidden w-1 rounded-full bg-brand md:block" aria-hidden />}
            <Icon className="h-5 w-5" />
            <span className="whitespace-nowrap">{label}</span>
            {badge && newCount > 0 ? (
              <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">{newCount}</span>
            ) : null}
          </Link>
        );
      })}
    </>
  );
}
