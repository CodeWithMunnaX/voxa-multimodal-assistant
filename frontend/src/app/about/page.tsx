import Link from "next/link"
import { PageShell } from "@/components/landing/PageShell"

export const metadata = {
  title: "About · Voxa AI",
  description: "Why Voxa AI exists, the principles behind it, how it is built and what comes next.",
}

const principles = [
  { title: "Useful before impressive", text: "Every tool solves one job a student or job seeker already has: understand a paper, revise a chapter, test yourself, practise an interview." },
  { title: "Never fake an answer", text: "When the model fails, Voxa says so. No placeholder scores, no sample quizzes pretending to be yours, no invented usage numbers." },
  { title: "Your data is yours", text: "Everything is scoped to your account on the server. Audio is never uploaded to Voxa, and your data is not sold. Only what you ask goes to the AI provider." },
  { title: "Cheap to run, easy to self-host", text: "Free hosting tiers, open-weight models on Groq, and one environment file. Anyone can run their own copy." },
]

const architecture = [
  ["Web app", "Next.js 16 with React 19 and TypeScript, Tailwind CSS v4 and shadcn/ui components, Zustand for session state. Deployed on Vercel."],
  ["API", "FastAPI with async SQLAlchemy. JWT authentication, bcrypt passwords, per-IP rate limits that respect the proxy, strict request validation with Pydantic. Deployed on Render."],
  ["Database", "PostgreSQL on Neon in production, SQLite for local development. Tables are created on start; there is no data to migrate."],
  ["AI layer", "One OpenAI-compatible client for Groq, Gemini and OpenAI. Trimmed history, capped message size, retries with backoff, timeouts, JSON mode with validation for structured tools."],
  ["Files", "Text extraction from PDF and DOCX in a Next.js route handler. Images go to Cloudinary through the authenticated API, into a folder per user."],
  ["Quality", "pytest API suite with a fake AI provider, ESLint and TypeScript checks, production build in GitHub Actions on every pull request, monthly Dependabot updates."],
]

const roadmap = [
  { when: "Next", items: ["Save quiz scores and show progress per topic", "Export slides to PowerPoint", "OCR for scanned PDFs"] },
  { when: "Later", items: ["Spaced-repetition flashcards from notes", "Shareable read-only notes", "Hindi user interface"] },
]

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="About"
      title="A study partner that is honest about what it knows"
      description="Voxa started as a question: what if the tools a student uses every week, from notes to mock interviews, lived in one place and shared one history? This page explains the thinking and the engineering behind it."
    >
      <section className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Why it exists</h2>
          <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground">
            <p>
              Most students juggle a chatbot in one tab, a PDF in another, notes in a third and interview practice somewhere else.
              Context gets lost between them, and nothing remembers what you already covered.
            </p>
            <p>
              Voxa puts those jobs in one workspace. Upload a paper, ask about it, turn it into a quiz, write notes on the hard parts,
              and then practise explaining it out loud in a mock interview. Your chats, documents and notes are kept in one History.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {principles.map((p) => (
            <div key={p.title} className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <h2 className="text-2xl font-bold tracking-tight">How it is built</h2>
        <pre className="mt-6 overflow-x-auto rounded-xl border border-border bg-card p-5 text-xs leading-relaxed text-foreground/80">
{`Browser (Next.js on Vercel)
  │  HTTPS + JWT
  ▼
FastAPI (Render) ── rate limits, validation, auth
  │            │                   │
  ▼            ▼                   ▼
Postgres    AI client           Cloudinary
 (Neon)     Groq │ Gemini │ OpenAI   (images)`}
        </pre>
        <dl className="mt-6 divide-y divide-border rounded-xl border border-border bg-card">
          {architecture.map(([k, v]) => (
            <div key={k} className="grid gap-2 px-5 py-4 text-sm sm:grid-cols-[140px_1fr] sm:gap-6">
              <dt className="font-medium text-foreground">{k}</dt>
              <dd className="leading-relaxed text-muted-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-20 grid gap-6 md:grid-cols-2">
        {roadmap.map((r) => (
          <div key={r.when} className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">Roadmap: {r.when}</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {r.items.map((i) => <li key={i}>• {i}</li>)}
            </ul>
          </div>
        ))}
      </section>

      <section className="mt-20 rounded-2xl border border-border bg-card p-8">
        <h2 className="text-xl font-semibold">Who builds it</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Voxa is designed and built by Munna Kumar (CodeWithMunnaX) as an open-source project. The full source, tests and
          deployment setup are public.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href="https://github.com/CodeWithMunnaX/voxa-multimodal-assistant" target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted">
            Source on GitHub
          </a>
          <Link href="/security" className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted">
            Security and privacy
          </Link>
        </div>
      </section>
    </PageShell>
  )
}
