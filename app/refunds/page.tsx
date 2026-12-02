import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Refund Policy — Pitchpage" };

export default function Refunds() {
  return (
    <LegalPage
      title="Refund Policy"
      updated="November 29, 2026"
      intro="We want you to be happy with Pitchpage. Here is how cancellations and refunds work."
      sections={[
        { title: "1. Free plan first", body: ["Every account starts on the Free plan, so you can try Pitchpage before paying."] },
        { title: "2. Subscriptions", body: ["You can cancel any time from the billing link in your receipt or account. You keep paid features until the end of the period you already paid for, and you won't be charged again."] },
        { title: "3. Refunds", body: ["If you're not satisfied, email us within 14 days of your first payment for a full refund. Renewals are not refunded once the new period has started, unless the law where you live requires it.", "Lifetime purchases can be refunded within 14 days of purchase."] },
        { title: "4. How refunds are paid", body: ["Refunds are issued by Lemon Squeezy to your original payment method. Your bank may take a few business days to show it."] },
      ]}
    />
  );
}
