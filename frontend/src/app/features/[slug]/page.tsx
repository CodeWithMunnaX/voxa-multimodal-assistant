import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, Check, Cpu, TriangleAlert } from "lucide-react"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { getTool, tools } from "@/lib/tools"

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const tool = getTool((await params).slug)
  return tool ? { title: `${tool.name} · Voxa AI`, description: tool.tagline } : {}
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const tool = getTool((await params).slug)
  if (!tool) notFound()

  const index = tools.findIndex((t) => t.slug === tool.slug)
  const next = tools[(index + 1) % tools.length]

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-background font-sans text-foreground">
      <Navbar />
      <main className="flex-1 px-6 pb-24 pt-32">
        <div className="mx-auto max-w-5xl">
          <Link href="/features" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> All features
          </Link>

          <header className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px] lg:items-end">
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <tool.icon className="h-6 w-6" />
              </span>
              <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">{tool.name}</h1>
              <p className="mt-3 text-xl text-foreground/80">{tool.tagline}</p>
              <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">{tool.summary}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm font-semibold">Good for</p>
              <ul className="mt-3 space-y-2">
                {tool.goodFor.map((g) => (
                  <li key={g} className="flex gap-2 text-sm text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {g}
                  </li>
                ))}
              </ul>
              <Link href={tool.appHref} className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Open {tool.name}
              </Link>
            </div>
          </header>

          <section className="mt-16 grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="text-xl font-semibold">How to use it</h2>
              <ol className="mt-5 space-y-5">
                {tool.steps.map((s, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{i + 1}</span>
                    <p className="pt-0.5 text-sm leading-relaxed text-foreground/85">{s}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="text-xl font-semibold">Example</h2>
              <div className="mt-5 overflow-hidden rounded-xl border border-border bg-card">
                <div className="border-b border-border bg-muted/50 px-5 py-3 text-sm">
                  <span className="text-muted-foreground">You: </span>
                  <span className="font-medium">{tool.example.prompt}</span>
                </div>
                <ul className="space-y-3 px-5 py-4">
                  {tool.example.result.map((r, i) => (
                    <li key={i} className="text-sm leading-relaxed text-foreground/85">{r}</li>
                  ))}
                </ul>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">A shortened example of a typical answer.</p>
            </div>
          </section>

          <section className="mt-16">
            <h2 className="text-xl font-semibold">What it can do</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {tool.capabilities.map((c) => (
                <div key={c} className="flex gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {c}
                </div>
              ))}
            </div>
          </section>

          <section className="mt-16 grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-semibold"><Cpu className="h-5 w-5 text-primary" /> Under the hood</h2>
              <ul className="mt-5 space-y-3">
                {tool.underTheHood.map((u) => (
                  <li key={u} className="border-l-2 border-primary/30 pl-4 text-sm leading-relaxed text-muted-foreground">{u}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="flex items-center gap-2 text-xl font-semibold"><TriangleAlert className="h-5 w-5 text-amber-600" /> Good to know</h2>
              <ul className="mt-5 space-y-3">
                {tool.limits.map((l) => (
                  <li key={l} className="border-l-2 border-amber-300 pl-4 text-sm leading-relaxed text-muted-foreground">{l}</li>
                ))}
              </ul>
            </div>
          </section>

          <Link href={`/features/${next.slug}`} className="group mt-20 flex items-center justify-between rounded-xl border border-border bg-card p-6 hover:border-primary/40">
            <span>
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Next tool</span>
              <span className="mt-1 block text-lg font-semibold">{next.name}</span>
              <span className="block text-sm text-muted-foreground">{next.tagline}</span>
            </span>
            <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
