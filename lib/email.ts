// Transactional email via Resend (https://resend.com). No-op when RESEND_API_KEY isn't set.
const FROM = process.env.EMAIL_FROM || "Pitchpage <onboarding@resend.dev>";

export async function sendEmail(to: string, subject: string, html: string, replyTo?: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function emailLayout(title: string, body: string, cta?: { href: string; label: string }) {
  return `<div style="font-family:Inter,Arial,sans-serif;background:#F5F4F0;padding:32px">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:20px;padding:32px">
    <div style="font-size:22px;font-weight:800;margin-bottom:16px">pitchpage<span style="color:#5B3FE0">.</span></div>
    <h1 style="font-size:22px;margin:0 0 12px">${esc(title)}</h1>
    <div style="font-size:15px;line-height:1.6;color:#4A4744">${body}</div>
    ${cta ? `<a href="${cta.href}" style="display:inline-block;margin-top:20px;background:#5B3FE0;color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:600">${esc(cta.label)}</a>` : ""}
  </div></div>`;
}

export { esc };
