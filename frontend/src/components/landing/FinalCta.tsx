import Link from "next/link"

export function FinalCta() {
  return (
    <section className="bg-background px-6 py-24">
      <div className="mx-auto max-w-4xl rounded-2xl bg-primary px-8 py-14 text-center text-primary-foreground">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Pick one topic you are stuck on. Start there.</h2>
        <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80">
          Free, no credit card. Open the demo to look around, or create an account to keep your own history.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/auth" className="inline-flex h-11 items-center rounded-lg bg-white px-6 text-sm font-semibold text-primary hover:bg-white/90">
            Create a free account
          </Link>
          <Link href="/auth?demo=1" className="inline-flex h-11 items-center rounded-lg border border-white/40 px-6 text-sm font-semibold text-white hover:bg-white/10">
            Try the demo
          </Link>
        </div>
      </div>
    </section>
  )
}
