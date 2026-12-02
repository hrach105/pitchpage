import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// AI reply to a brand offer. Uses OpenAI when OPENAI_API_KEY is set, otherwise a solid template.
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

const TONES: Record<string, string> = {
  professional: "professional and polished",
  warm: "warm and friendly",
  firm: "firm and direct",
};

type Body = { offerText?: string; tone?: string; counter?: number | null; name?: string | null };

function extractBudget(text: string) {
  const m = text.match(/(?:\$\s?|USD\s?)(\d+(?:,\d{3})*(?:\.\d{1,2})?)/i) || text.match(/(\d+(?:,\d{3})*(?:\.\d{1,2})?)\s?(?:usd|dollars?)/i);
  return m ? Number(m[1].replace(/,/g, "")) : null;
}

function templateReply(offer: string, counter: number | null, name: string) {
  const budget = extractBudget(offer);
  const money = (n: number) => `$${n.toLocaleString("en-US")}`;
  let budgetLine = "Could you share the budget you have in mind, along with deliverables, timeline and usage rights? Then I can send you an exact quote.";
  if (budget && counter && counter > budget)
    budgetLine = `For this scope my rate is ${money(counter)}, which reflects my audience, engagement and the production involved. Happy to adjust the deliverables if we need to meet a specific budget.`;
  else if (budget) budgetLine = `The proposed budget of ${money(budget)} works for me as a starting point — let's confirm the exact deliverables and timeline.`;
  return [
    "Hi there,",
    "Thank you for reaching out — I really like the idea and would love to explore this collaboration.",
    budgetLine,
    "Could you also confirm the posting dates, number of revisions and whether the content will be used in paid ads?",
    `Looking forward to hearing from you,\n${name}`,
  ].join("\n\n");
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const offer = String(body.offerText ?? "").trim().slice(0, 3000);
  if (!offer) return NextResponse.json({ error: "Paste the brand's message first." }, { status: 400 });

  const tone = TONES[body.tone ?? ""] ?? TONES.professional;
  const counter = typeof body.counter === "number" && body.counter > 0 ? Math.round(body.counter) : null;
  const name = String(body.name ?? "").trim().slice(0, 80) || "[Your name]";

  // AI replies are a paid feature; Free plan gets the template
  const { data: profile } = await supabase.from("profiles").select("plan").eq("id", user.id).single();
  const key = profile?.plan && profile.plan !== "free" ? process.env.OPENAI_API_KEY : undefined;
  if (!key) return NextResponse.json({ reply: templateReply(offer, counter, name), source: "template" });

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.7,
        max_tokens: 500,
        messages: [
          {
            role: "system",
            content:
              "You are a content creator replying to a brand collaboration offer. Write a concise, confident, " +
              tone +
              " email reply. Reference the offer details (budget, deliverables, goals). If a counter rate is given and the budget is lower or missing, state that rate calmly and justify it briefly. Ask for anything missing (timeline, usage rights, revisions). Close with a clear next step. Output only the email body with greeting and sign-off. Never invent statistics.",
          },
          {
            role: "user",
            content: `Brand message:\n"""\n${offer}\n"""\n\n${counter ? `My counter rate: $${counter}.` : "No counter rate set."}\nSign the email as: ${name}`,
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}`);
    const data = await res.json();
    const reply: string | undefined = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error("empty");
    return NextResponse.json({ reply, source: "ai" });
  } catch {
    return NextResponse.json({ reply: templateReply(offer, counter, name), source: "template" });
  }
}
