import Link from "next/link";
import { BadgeCheck } from "@/components/icons";
import { countryName } from "@/lib/countries";
import { formatCount } from "@/lib/pricing-core";

export type CreatorCardData = {
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  niches: string[];
  country: string | null;
  location: string | null;
  followers: number | null;
  avg_views: number | null;
  engagement: number | null;
  verified: boolean;
  plan: string;
  services?: { price: string | null }[];
};

// Lowest numeric price among the creator's services, e.g. "$120"
function fromPrice(services: { price: string | null }[] = []) {
  const nums = services
    .map((s) => Number((s.price ?? "").replace(/[^0-9.]/g, "")))
    .filter((n) => Number.isFinite(n) && n > 0);
  return nums.length ? `$${Math.min(...nums).toLocaleString("en-US")}` : null;
}

// Soft pastel cover for creators without a photo, picked from the username so it stays stable
const COVERS = [
  "from-lavender via-sky to-mint",
  "from-mint via-sky to-lavender",
  "from-sky via-lavender to-[#FFD9EC]",
  "from-[#FFE7C7] via-lavender to-sky",
];

export default function CreatorCard({ c }: { c: CreatorCardData }) {
  const name = c.display_name ?? c.username;
  const place = [c.location, c.country ? countryName(c.country) : null].filter(Boolean).join(", ");
  const price = fromPrice(c.services);
  const cover = COVERS[[...c.username].reduce((a, ch) => a + ch.charCodeAt(0), 0) % COVERS.length];
  const featured = c.plan === "business" || c.plan === "lifetime";

  return (
    <Link
      href={`/${c.username}`}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.03] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_rgba(60,40,140,0.16)]"
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        {c.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={c.avatar_url}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className={`flex h-full w-full items-center justify-center bg-linear-to-br ${cover} transition duration-700 group-hover:scale-105`}>
            <span className="font-display text-[120px] leading-none font-extrabold text-white/80 drop-shadow-sm">
              {name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        <div className={`absolute inset-x-0 bottom-0 bg-linear-to-t to-transparent ${c.avatar_url ? "h-2/3 from-black/75 via-black/25" : "h-1/2 from-[#2A1F66]/70"}`} />

        <div className="absolute top-3 right-3 left-3 flex justify-between gap-2">
          {featured ? (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-brand backdrop-blur">★ Top creator</span>
          ) : (
            <span />
          )}
          {c.engagement != null && (
            <span className="rounded-full bg-black/40 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
              {c.engagement}% eng.
            </span>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <div className="flex items-center gap-1.5 font-display text-2xl leading-tight font-bold">
            <span className="truncate">{name}</span>
            {c.verified && <BadgeCheck className="h-5 w-5 flex-none text-[#3B82F6] drop-shadow" />}
          </div>
          <div className="truncate text-sm text-white/80">
            @{c.username}
            {place ? ` · ${place}` : ""}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        {c.niches.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {c.niches.map((n) => (
              <span key={n} className="rounded-full bg-lavender-soft px-2.5 py-0.5 text-xs font-semibold text-brand-dark">
                {n}
              </span>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-paper px-3 py-2">
            <div className="font-bold">{c.followers != null ? formatCount(c.followers) : "—"}</div>
            <div className="text-xs text-subtle">followers</div>
          </div>
          <div className="rounded-xl bg-paper px-3 py-2">
            <div className="font-bold">{c.avg_views != null ? formatCount(c.avg_views) : "—"}</div>
            <div className="text-xs text-subtle">avg views</div>
          </div>
        </div>
        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="text-sm text-muted">{price ? <>From <b className="text-ink">{price}</b></> : "Rates on request"}</span>
          <span className="text-sm font-semibold text-brand transition group-hover:translate-x-0.5">View →</span>
        </div>
      </div>
    </Link>
  );
}
