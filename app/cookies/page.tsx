import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Cookie Policy — Pitchpage" };

export default function Cookies() {
  return (
    <LegalPage
      title="Cookie Policy"
      updated="November 29, 2026"
      intro="Pitchpage uses only the cookies and browser storage it needs to work. We don't use advertising cookies."
      sections={[
        { title: "1. Essential cookies", body: ["Sign-in cookies set by Supabase keep you logged in. Without them you can't use your dashboard."] },
        { title: "2. Browser storage", body: ["When you visit a creator's page we store a small flag in your browser for that session, so one visit is counted once in the creator's analytics. It contains no personal data and is removed when you close the tab."] },
        { title: "3. Third parties", body: ["Embedded videos from TikTok, Instagram or YouTube may set their own cookies when they load. Those are governed by those platforms' policies."] },
        { title: "4. Your choices", body: ["You can block or delete cookies in your browser settings. Blocking essential cookies will sign you out."] },
      ]}
    />
  );
}
