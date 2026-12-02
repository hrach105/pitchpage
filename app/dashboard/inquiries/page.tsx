import { createClient } from "@/lib/supabase/server";
import type { Inquiry } from "@/lib/types";
import { setInquiryStatus } from "../actions";

export default async function InquiriesPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show } = await searchParams;
  const archived = show === "archived";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let q = supabase.from("inquiries").select("*").eq("profile_id", user!.id).order("created_at", { ascending: false });
  q = archived ? q.eq("status", "archived") : q.neq("status", "archived");
  const { data } = await q;
  const items = (data ?? []) as Inquiry[];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">Inquiries</h1>
        <div className="flex rounded-full bg-white p-1 text-sm font-semibold">
          <a href="/dashboard/inquiries" className={`rounded-full px-4 py-2 ${!archived ? "bg-ink text-white" : ""}`}>
            Inbox
          </a>
          <a href="/dashboard/inquiries?show=archived" className={`rounded-full px-4 py-2 ${archived ? "bg-ink text-white" : ""}`}>
            Archived
          </a>
        </div>
      </div>

      {items.length === 0 && (
        <div className="card text-center text-muted">
          {archived ? "Nothing archived." : "No inquiries yet. Share your link with brands to get your first one."}
        </div>
      )}

      {items.map((i) => (
        <article key={i.id} className={`card flex flex-col gap-3 ${i.status === "new" ? "ring-2 ring-lavender" : ""}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold">
                {i.brand_name}
                {i.status === "new" && <span className="ml-2 rounded-full bg-brand px-2 py-0.5 align-middle text-xs text-white">New</span>}
              </h2>
              <p className="text-sm text-subtle">
                {i.contact_name ? `${i.contact_name} · ` : ""}
                {new Date(i.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                {i.budget ? ` · Budget: ${i.budget}` : ""}
              </p>
            </div>
            <a
              href={`mailto:${i.email}?subject=${encodeURIComponent(`Re: collab with ${i.brand_name}`)}`}
              className="btn-primary px-4 py-2 text-sm"
            >
              Reply by email
            </a>
          </div>
          <p className="whitespace-pre-line leading-relaxed text-muted">{i.message}</p>
          <div className="flex gap-2 text-sm">
            {i.status === "new" && <StatusButton id={i.id} status="read" label="Mark as read" />}
            {i.status !== "archived" ? (
              <StatusButton id={i.id} status="archived" label="Archive" />
            ) : (
              <StatusButton id={i.id} status="read" label="Move to inbox" />
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

function StatusButton({ id, status, label }: { id: string; status: string; label: string }) {
  return (
    <form action={setInquiryStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className="rounded-lg bg-paper px-3 py-1.5 font-medium hover:bg-line">
        {label}
      </button>
    </form>
  );
}
