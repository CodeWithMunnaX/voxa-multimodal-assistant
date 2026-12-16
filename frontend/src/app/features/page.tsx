import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import { PageShell } from "@/components/landing/PageShell"
import { tools } from "@/lib/tools"

export const metadata = {
  title: "Features · Voxa AI",
  description: "Eight study and interview-prep tools in one account: AI chat, document Q&A, tutor, quizzes, notes, slides, mock interviews and voice.",
}

const shared = [
  { title: "One account, one history", text: "Chats, documents, notes and quizzes live in the same workspace. History shows everything in one timeline." },
  { title: "One AI layer", text: "Every tool talks to the same model client, so retries, timeouts and error messages behave the same everywhere." },
  { title: "Honest by default", text: "If the AI is busy or returns something unusable, you get a clear message, never a made-up score or an empty page." },
  { title: "Works on any screen", text: "The app is responsive, so you can revise on a phone and continue on a laptop." },
]

export default function FeaturesPage() {
  return (
    <PageShell
      eyebrow="Features"
      title="Eight tools, built around how people actually study"
      description="Read, understand, practise, and then prove it in an interview. Each tool below has its own page with a walkthrough, a real example and the engineering behind it."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {tools.map((t) => (
          <Link
            key={t.slug}
            href={`/features/${t.slug}`}
            className="group flex gap-4 rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <t.icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2 font-semibold text-foreground">
                {t.name}
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </span>
              <span className="mt-1 block text-sm text-foreground/80">{t.tagline}</span>
              <span className="mt-3 flex flex-wrap gap-1.5">
                {t.goodFor.slice(0, 2).map((g) => (
                  <span key={g} className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">{g}</span>
                ))}
              </span>
            </span>
          </Link>
        ))}
      </div>

      <section className="mt-20">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">What every tool shares</h2>
        <div className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {shared.map((s) => (
            <div key={s.title} className="flex gap-3">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <h3 className="font-semibold text-foreground">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 rounded-2xl border border-border bg-card p-8 sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Try every tool with sample data</h2>
          <p className="mt-1 text-sm text-muted-foreground">The demo account already has chats, notes and documents, so nothing starts empty.</p>
        </div>
        <Link href="/auth?demo=1" className="mt-4 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 sm:mt-0">
          Open the demo
        </Link>
      </section>
    </PageShell>
  )
}
