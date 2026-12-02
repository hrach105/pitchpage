import LegalPage, { OPERATOR } from "@/components/LegalPage";

export const metadata = { title: "Terms of Service — Pitchpage" };

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="November 29, 2026"
      intro={`These Terms govern your use of Pitchpage (the "Service"), operated by ${OPERATOR} ("we", "us"). By using the Service you agree to these Terms. If you do not agree, do not use the Service.`}
      sections={[
        { title: "1. What the Service is", body: [
          "Pitchpage gives content creators a public portfolio page, a way for brands to send collaboration inquiries, basic page analytics, and deal tools:",
          ["A rate calculator that estimates price ranges from the numbers you enter.", "An offer checker that labels a budget as underpaid, fair or a good deal relative to that estimate.", "A reply writer that drafts messages you can edit before sending. On paid plans drafts may be written by a third-party AI provider; otherwise a template is used."],
          "Pitchpage is not a talent agency and does not provide legal, tax or financial advice. Nothing on the Service guarantees income, sponsorships or growth.",
        ]},
        { title: "2. Accounts", body: ["You sign in with email or Google. You are responsible for your account and for keeping access to your email secure. One person per account."] },
        { title: "3. Your public page", body: [
          "Content you add to your page (name, photo, bio, stats, videos, rates) is public. You confirm you have the right to publish it and that your stats are honest. We may remove content or pages that are misleading, infringing or unlawful.",
          "Brands contact you directly through your page. Any agreement you make with a brand is between you and that brand. We take no commission and are not a party to it.",
        ]},
        { title: "4. Acceptable use", body: ["You agree not to:", ["Break the law or anyone's rights, or impersonate another person or brand.", "Post fake statistics, spam, malware, or sexual content involving minors.", "Use the Service to harass anyone or to send deceptive messages.", "Probe, overload or bypass the limits of our infrastructure."]] },
        { title: "5. AI drafts and estimates", body: ["Rate estimates and AI drafts can be wrong or unsuitable. Review and edit everything before you send it. You are responsible for what you send."] },
        { title: "6. Paid plans", body: ["Paid plans are sold through our payment provider (Lemon Squeezy) as merchant of record. Their terms apply to the purchase. Subscriptions renew until cancelled. Refunds are described in our Refund Policy."] },
        { title: "7. Intellectual property", body: ["We own the Service, brand and software. You keep ownership of your content and give us permission to host and display it to run the Service."] },
        { title: "8. Disclaimers and liability", body: [
          'THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, TO THE MAXIMUM EXTENT PERMITTED BY LAW.',
          "TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE ARE NOT LIABLE FOR INDIRECT OR CONSEQUENTIAL DAMAGES OR LOST PROFITS. OUR TOTAL LIABILITY IS LIMITED TO THE GREATER OF THE AMOUNT YOU PAID US IN THE LAST 12 MONTHS OR USD $50, EXCEPT WHERE THE LAW DOES NOT ALLOW THIS LIMIT.",
        ]},
        { title: "9. Suspension and changes", body: ["We may suspend accounts that break these Terms. We may update these Terms and will change the date above when we do. Continued use means you accept the new version."] },
        { title: "10. Governing law", body: [`Unless mandatory consumer law says otherwise, these Terms are governed by the laws of the country where ${OPERATOR} is established.`] },
      ]}
    />
  );
}
