const steps = [
  { n: "1", title: "Sign up or open the demo", text: "Your chats, notes and files are saved to your own account." },
  { n: "2", title: "Pick a tool", text: "Chat, upload a document, make notes, take a quiz or start a mock interview." },
  { n: "3", title: "Keep going later", text: "Everything is in History, so you can come back and continue." },
];

const stack = [
  ["Frontend", "Next.js 16, React 19, TypeScript, Tailwind CSS"],
  ["Backend", "FastAPI, async SQLAlchemy, PostgreSQL (Neon)"],
  ["AI", "Groq (gpt-oss-120b), Gemini or OpenAI through one OpenAI-compatible client, with retries and model fallback"],
  ["Quality", "pytest API tests, GitHub Actions CI, rate limiting, per-user data isolation"],
];

export function HowItWorks() {
  return (
    <section className="border-t border-border bg-card px-6 py-20">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">How it works</h2>
          <ol className="mt-8 space-y-6">
            {steps.map((s) => (
              <li key={s.n} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">{s.n}</span>
                <div>
                  <h3 className="font-semibold text-foreground">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">How it is built</h2>
          <dl className="mt-8 divide-y divide-border rounded-xl border border-border">
            {stack.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_1fr] gap-4 px-5 py-4 text-sm">
                <dt className="font-medium text-foreground">{k}</dt>
                <dd className="text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
          <a href="https://github.com/CodeWithMunnaX/voxa-multimodal-assistant" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
            Read the source on GitHub →
          </a>
        </div>
      </div>
    </section>
  );
}
