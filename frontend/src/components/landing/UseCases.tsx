import { Briefcase, GraduationCap, Library } from "lucide-react"

const cases = [
  {
    icon: GraduationCap,
    who: "College students",
    pain: "Exams in two weeks, five subjects, and notes scattered across WhatsApp and PDFs.",
    flow: ["Upload the unit PDF to Doc Analyzer", "Make revision notes on the hard topics", "Quiz yourself until you score 8 of 10"],
  },
  {
    icon: Briefcase,
    who: "Job seekers",
    pain: "Placement season, and you freeze when you have to explain a project out loud.",
    flow: ["Clear concepts in AI Chat", "Run a mock interview for your role and level", "Work on the two improvements it points out"],
  },
  {
    icon: Library,
    who: "Self-learners",
    pain: "Learning ML from papers and videos, but no one to ask when something does not click.",
    flow: ["Ask questions about the paper itself", "Get a beginner explanation from the AI Tutor", "Turn it into slides to teach it back"],
  },
]

export function UseCases() {
  return (
    <section className="border-t border-border bg-card px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold text-primary">Who it is for</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Built around real weeks, not demos</h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {cases.map((c) => (
            <div key={c.who} className="flex flex-col rounded-xl border border-border bg-background p-6">
              <c.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">{c.who}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.pain}</p>
              <ol className="mt-6 space-y-3 border-t border-border pt-5">
                {c.flow.map((f, i) => (
                  <li key={f} className="flex gap-3 text-sm text-foreground/85">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">{i + 1}</span>
                    {f}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
