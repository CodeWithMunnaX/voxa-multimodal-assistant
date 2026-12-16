import { Check, FileText, ListChecks, MessageSquare, UserRound } from "lucide-react"

const steps = [
  {
    icon: FileText,
    label: "Upload",
    title: "Batch Normalization.pdf",
    body: "Voxa reads the paper and confirms what it is about in two sentences.",
  },
  {
    icon: MessageSquare,
    label: "Ask",
    title: "\"Why does it allow higher learning rates?\"",
    body: "It normalises each layer's inputs, so gradients stay in a stable range and training does not blow up.",
  },
  {
    icon: ListChecks,
    label: "Test",
    title: "Quiz from the document: 4 of 5",
    body: "The one you missed comes with an explanation that points back to the section in the paper.",
  },
  {
    icon: UserRound,
    label: "Explain",
    title: "Mock interview: Data Scientist, Junior",
    body: "\"Explain batch norm to me.\" You answer out loud, and get scored on clarity and depth.",
  },
]

export function Walkthrough() {
  return (
    <section className="bg-background px-6 py-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold text-primary">One topic, start to finish</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">From a PDF you do not understand to explaining it in an interview</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            The tools are designed to hand off to each other. Your chats, documents and notes are saved, so you can stop
            and pick them up tomorrow from History.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-foreground/85">
            {["No copy-pasting between apps", "One history for chats, documents and notes", "Works with your own notes and papers"].map((x) => (
              <li key={x} className="flex gap-2"><Check className="h-4 w-4 text-primary" /> {x}</li>
            ))}
          </ul>
        </div>
        <ol className="relative space-y-4 before:absolute before:left-[19px] before:top-4 before:h-[calc(100%-2rem)] before:w-px before:bg-border">
          {steps.map((s) => (
            <li key={s.label} className="relative flex gap-4">
              <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary">
                <s.icon className="h-4 w-4" />
              </span>
              <div className="flex-1 rounded-xl border border-border bg-card p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{s.label}</p>
                <p className="mt-1 font-medium text-foreground">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
