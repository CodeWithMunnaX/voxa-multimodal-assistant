import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { tools } from "@/lib/tools"

export function Features() {
  return (
    <section className="bg-background px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">Features</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Everything a student or job seeker needs</h2>
            <p className="mt-3 text-muted-foreground">Eight tools that share one account, one history and one AI layer. Open any of them to see how it works.</p>
          </div>
          <Link href="/features" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            Compare all features <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((t) => (
            <Link key={t.slug} href={`/features/${t.slug}`} className="group bg-card p-6 transition-colors hover:bg-muted/40">
              <t.icon className="h-5 w-5 text-primary" />
              <h3 className="mt-4 flex items-center gap-1.5 font-semibold text-foreground">
                {t.name}
                <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.tagline}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
