import Link from "next/link"
import { PageShell } from "@/components/landing/PageShell"
import { faqGroups } from "@/lib/faq"

export const metadata = {
  title: "FAQ · Voxa AI",
  description: "Answers about Voxa AI: cost, the demo account, AI models, documents, privacy and accounts.",
}

export default function FaqPage() {
  return (
    <PageShell
      eyebrow="FAQ"
      title="Frequently asked questions"
      description="Short, straight answers. If yours is not here, write to us from the contact page."
    >
      <div className="grid gap-12 lg:grid-cols-[200px_1fr]">
        <nav aria-label="FAQ sections" className="hidden lg:block">
          <ul className="sticky top-28 space-y-2 text-sm">
            {faqGroups.map((g) => (
              <li key={g.title}>
                <a href={`#${g.title.toLowerCase().replace(/\s+/g, "-")}`} className="text-muted-foreground hover:text-primary">{g.title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-14">
          {faqGroups.map((g) => (
            <section key={g.title} id={g.title.toLowerCase().replace(/\s+/g, "-")} className="scroll-mt-28">
              <h2 className="text-xl font-semibold text-foreground">{g.title}</h2>
              <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
                {g.items.map((item) => (
                  <details key={item.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground">
                      {item.q}
                      <span className="text-muted-foreground transition-transform group-open:rotate-45" aria-hidden>+</span>
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <p className="text-sm text-muted-foreground">
            Still stuck? <Link href="/contact" className="font-medium text-primary hover:underline">Contact us</Link>.
          </p>
        </div>
      </div>
    </PageShell>
  )
}
