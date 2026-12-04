import { createClient } from "@/lib/supabase/server";
import { Check } from "@/components/icons";
import { PLAN_LABEL, checkoutUrl, type CheckoutKey } from "@/lib/plans";
import type { Plan } from "@/lib/types";

export const metadata = { title: "Plan & billing — Pitchpage" };

const OFFERS: { key: CheckoutKey; yearly?: CheckoutKey; plan: Plan; price: string; per: string; items: string[]; hot?: boolean }[] = [
  { key: "pro", yearly: "pro_yearly", plan: "pro", price: "$9", per: "/ month", hot: true, items: ["Unlimited videos", "All page templates", "Detailed analytics + live visit alerts", "Pro rate calculator & AI replies", "Priority in creator search", "No Pitchpage branding"] },
  { key: "business", yearly: "business_yearly", plan: "business", price: "$19", per: "/ month", items: ["Everything in Pro", "Top placement in creator search", "Early access to brand deals board", "Priority support"] },
  { key: "lifetime", plan: "lifetime", price: "$79", per: "once", items: ["Business features forever", "All future tools", "No renewals", "Founder badge"] },
];

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ success?: string }> }) {
  const { success } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [{ data: prof }, { data: priv }] = await Promise.all([
    supabase.from("profiles").select("plan").eq("id", user!.id).single(),
    supabase.from("private_profiles").select("ls_portal_url, plan_renews_at").eq("id", user!.id).maybeSingle(),
  ]);
  const plan = (prof?.plan ?? "free") as Plan;
  const p = priv;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">Plan &amp; billing</h1>
        <p className="mt-1 text-muted">Payments are handled securely by Lemon Squeezy. Cancel any time.</p>
      </div>

      {success && (
        <p className="rounded-2xl bg-mint-soft p-4 font-semibold">
          Thank you! Your plan updates within a minute — refresh this page if it still shows Free.
        </p>
      )}

      <div className="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm text-subtle">Current plan</div>
          <div className="font-display text-3xl font-extrabold">{PLAN_LABEL[plan]}</div>
          {p?.plan_renews_at && plan !== "lifetime" && (
            <div className="text-sm text-muted">Renews / ends on {new Date(p.plan_renews_at).toLocaleDateString("en-US", { dateStyle: "medium" })}</div>
          )}
        </div>
        {p?.ls_portal_url && (
          <a href={p.ls_portal_url} target="_blank" rel="noopener noreferrer" className="btn-dark">
            Manage subscription
          </a>
        )}
      </div>

      {plan !== "lifetime" && (
        <div className="grid gap-5 md:grid-cols-3">
          {OFFERS.filter((o) => o.plan !== plan).map((o) => {
            const monthly = checkoutUrl(o.key, { id: user!.id, email: user!.email });
            const yearly = o.yearly ? checkoutUrl(o.yearly, { id: user!.id, email: user!.email }) : null;
            return (
              <div key={o.key} className={`flex flex-col gap-4 rounded-3xl p-7 ${o.hot ? "bg-lavender-soft ring-2 ring-lavender" : "bg-white shadow-[0_2px_10px_rgba(0,0,0,0.04)]"}`}>
                <div className="font-display text-xl font-bold">{PLAN_LABEL[o.plan]}</div>
                <div>
                  <span className="font-display text-4xl font-extrabold">{o.price}</span> <span className="text-subtle">{o.per}</span>
                </div>
                <ul className="flex flex-col gap-2 text-sm">
                  {o.items.map((it) => (
                    <li key={it} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 flex-none text-brand" />
                      {it}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-col gap-2">
                  {monthly ? (
                    <a href={monthly} className="btn-primary">Upgrade to {PLAN_LABEL[o.plan]}</a>
                  ) : (
                    <span className="rounded-xl bg-paper py-3 text-center text-sm text-subtle">Checkout coming soon</span>
                  )}
                  {yearly && (
                    <a href={yearly} className="text-center text-sm font-semibold text-brand">
                      or pay yearly — 2 months free
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
