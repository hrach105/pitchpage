import Header from "@/components/landing/Header";
import Logo from "@/components/Logo";

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@pitchpage.co";
export const OPERATOR = process.env.NEXT_PUBLIC_OPERATOR_NAME || "Pitchpage";

export type Section = { title: string; body: (string | string[])[] };

export default function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: Section[] }) {
  return (
    <main>
      <Header />
      <article className="mx-auto max-w-[780px] px-6 pt-10 pb-24">
        <h1 className="font-display text-5xl font-extrabold tracking-[-0.04em]">{title}</h1>
        <p className="mt-2 text-sm text-subtle">Last updated: {updated}</p>
        <p className="mt-6 text-lg leading-relaxed text-muted">{intro}</p>
        <div className="mt-10 flex flex-col gap-8">
          {sections.map((s) => (
            <section key={s.title} className="card">
              <h2 className="font-display text-xl font-bold">{s.title}</h2>
              <div className="mt-3 flex flex-col gap-3 leading-relaxed text-muted">
                {s.body.map((b, i) =>
                  Array.isArray(b) ? (
                    <ul key={i} className="list-disc space-y-1.5 pl-5">
                      {b.map((li) => <li key={li}>{li}</li>)}
                    </ul>
                  ) : (
                    <p key={i}>{b}</p>
                  )
                )}
              </div>
            </section>
          ))}
        </div>
        <p className="mt-10 text-sm text-subtle">
          Questions? Email <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand">{CONTACT_EMAIL}</a>. This page is
          not legal advice — have it reviewed by a lawyer in your country before launch.
        </p>
      </article>
      <footer className="mx-auto flex max-w-[1240px] justify-between px-8 pb-10 text-sm text-subtle">
        <Logo className="text-xl text-ink" />
        <span>© {new Date().getFullYear()} {OPERATOR}</span>
      </footer>
    </main>
  );
}
