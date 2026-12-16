import Link from "next/link";
import { ArrowRight, FileText, Mic, Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section className="relative px-6 pt-32 pb-20 bg-background border-b border-border">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
        <div className="space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Free and open source · works in English and Hinglish
          </span>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem]">
            Study and prepare faster with one AI assistant
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            Ask questions about your PDFs, get notes and slides on any topic, quiz yourself, and practise job interviews out loud.
            Your chats and files stay in your own account.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/auth" className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              Get started free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/auth?demo=1" className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-card px-5 text-sm font-semibold text-foreground hover:bg-muted">
              Try the demo account
            </Link>
          </div>
          <p className="text-xs text-muted-foreground">No credit card. The demo account opens a workspace with sample chats, notes and documents.</p>
        </div>

        {/* Product preview built from real UI pieces, not a stock image */}
        <div className="rounded-xl border border-border bg-card shadow-[0_20px_60px_-30px_rgba(24,24,27,0.35)]">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="ml-3 text-xs text-muted-foreground">Chat · Attention Is All You Need.pdf</span>
          </div>
          <div className="space-y-4 p-5 text-sm">
            <div className="ml-auto w-fit max-w-[80%] rounded-lg bg-primary px-3.5 py-2.5 text-primary-foreground">
              Explain self-attention in simple words
            </div>
            <div className="max-w-[90%] space-y-2 rounded-lg border border-border bg-muted/50 px-3.5 py-3 text-foreground">
              <p>Every word looks at every other word and decides how much it matters for its meaning.</p>
              <p className="text-muted-foreground">In &ldquo;the bank of the river&rdquo;, <span className="font-medium text-foreground">bank</span> pays most attention to <span className="font-medium text-foreground">river</span>, so the model knows it isn&apos;t a money bank.</p>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              {[
                { icon: FileText, label: "Make notes" },
                { icon: Sparkles, label: "Quiz me" },
                { icon: Mic, label: "Ask by voice" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 rounded-md border border-border px-2.5 py-2 text-xs text-muted-foreground">
                  <Icon className="h-3.5 w-3.5 text-primary" /> {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
