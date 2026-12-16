import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { faqGroups } from "@/lib/faq"

const picks = [faqGroups[0].items[0], faqGroups[0].items[1], faqGroups[1].items[0], faqGroups[1].items[1], faqGroups[3].items[0], faqGroups[0].items[2]]

export function FaqPreview() {
  return (
    <section className="border-t border-border bg-card px-6 py-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-sm font-semibold text-primary">FAQ</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Questions people ask first</h2>
          <Link href="/faq" className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            All questions <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="divide-y divide-border rounded-xl border border-border bg-background">
          {picks.map((item) => (
            <details key={item.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground">
                {item.q}
                <span className="text-muted-foreground transition-transform group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
