import LegalPage, { OPERATOR } from "@/components/LegalPage";

export const metadata = { title: "Privacy Policy — Pitchpage" };

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="November 29, 2026"
      intro={`This policy explains what data ${OPERATOR} collects when you use Pitchpage, why, and your choices.`}
      sections={[
        { title: "1. Data we collect", body: [[
          "Account: your email address and, if you use Google sign-in, your name and profile photo.",
          "Your page: what you choose to publish — username, name, bio, photo, niches, location, languages, social links, audience stats, videos, rates and past brands.",
          "Inquiries: when a brand contacts you, the brand name, contact name, email, budget and message they submit.",
          "Page analytics: when someone views a page we record the time, approximate country (from the hosting provider), device type and referring site. We do not store visitors' IP addresses.",
          "Deal tools: offer messages you paste into the reply writer are processed to create a draft and are not stored by us.",
          "Payments: handled by Lemon Squeezy. We receive your plan status, not your card details.",
        ]]},
        { title: "2. How we use it", body: [["To run the Service: show your page, deliver inquiries, show you analytics.", "To keep the Service safe and prevent abuse.", "To email you about your account and inquiries.", "We do not sell personal data."]] },
        { title: "3. Service providers", body: ["We use: Supabase (database, sign-in, file storage), Vercel (hosting), Lemon Squeezy (payments) and, on paid plans, OpenAI (to draft replies). They process data on our behalf under their own security and privacy terms. Data may be processed outside your country."] },
        { title: "4. Public information", body: ["Everything on your public page can be seen by anyone with the link and may be indexed by search engines. Don't publish what you want to keep private."] },
        { title: "5. Retention", body: ["We keep your data while your account is active. When your account is deleted (email us to request it), your page, videos, rates, inquiries and analytics are deleted, except where the law requires us to keep records (for example, payment records)."] },
        { title: "6. Your rights", body: ["Depending on where you live (for example under GDPR), you can ask to access, correct, export or delete your data, or object to processing. Email us and we'll respond within 30 days."] },
        { title: "7. Children", body: ["Pitchpage is not intended for children under 13, or under 16 where local law requires."] },
        { title: "8. Changes", body: ["We'll update the date above when this policy changes."] },
      ]}
    />
  );
}
