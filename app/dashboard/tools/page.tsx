import { createClient } from "@/lib/supabase/server";
import DealTools from "./DealTools";

export const metadata = { title: "Deal tools — Pitchpage" };

export default async function ToolsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: p } = await supabase
    .from("profiles")
    .select("display_name, followers, avg_views, engagement, plan")
    .eq("id", user!.id)
    .single();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">Deal tools</h1>
        <p className="mt-1 text-muted">Price the deal, check the offer, and reply like a pro.</p>
      </div>
      <DealTools
        name={p?.display_name ?? ""}
        followers={p?.followers ?? 10000}
        avgViews={p?.avg_views ?? 0}
        engagement={Number(p?.engagement ?? 4)}
        isPro={p?.plan !== "free"}
      />
    </div>
  );
}
