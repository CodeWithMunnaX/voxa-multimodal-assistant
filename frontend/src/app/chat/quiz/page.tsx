"use client"

import { useState } from "react"
import { CheckCircle2, ListChecks, Loader2, RotateCcw, XCircle } from "lucide-react"
import { api } from "@/lib/api"
import { toast } from "sonner"

type Question = { question: string; options: string[]; answer_index: number; explanation: string }
type Quiz = { topic: string; level: string; questions: Question[] }

const LEVELS = ["Easy", "Medium", "Hard"] as const
const IDEAS = ["Python lists and dictionaries", "Photosynthesis", "SQL joins", "Indian Constitution basics", "Newton's laws of motion"]

export default function QuizPage() {
  const [topic, setTopic] = useState("")
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("Medium")
  const [count, setCount] = useState(5)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  async function start(e?: React.FormEvent) {
    e?.preventDefault()
    if (topic.trim().length < 2) {
      toast.error("Type a topic first, for example: SQL joins")
      return
    }
    setLoading(true)
    try {
      const data = await api.post<Quiz>("/tutor/quiz", { topic: topic.trim(), level, count })
      setQuiz(data)
      setAnswers({})
      setSubmitted(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not make the quiz. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const score = quiz ? quiz.questions.filter((q, i) => answers[i] === q.answer_index).length : 0
  const allAnswered = quiz ? quiz.questions.every((_, i) => answers[i] !== undefined) : false

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <ListChecks className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quiz me</h1>
          <p className="text-sm text-muted-foreground">Pick a topic, answer the questions, then see what you got right and why.</p>
        </div>
      </div>

      <form onSubmit={start} className="mt-8 space-y-4 rounded-xl border border-border bg-card p-5">
        <label htmlFor="quiz-topic" className="text-sm font-medium">Topic</label>
        <input
          id="quiz-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. SQL joins"
          maxLength={200}
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <div className="flex flex-wrap gap-2">
          {IDEAS.map((idea) => (
            <button key={idea} type="button" onClick={() => setTopic(idea)} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground">
              {idea}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <span className="text-sm font-medium">Level</span>
            <div className="mt-1.5 flex rounded-md border border-border p-0.5" role="radiogroup" aria-label="Level">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={level === l}
                  onClick={() => setLevel(l)}
                  className={`rounded px-3 py-1.5 text-sm ${level === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="quiz-count" className="text-sm font-medium">Questions</label>
            <select
              id="quiz-count"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="mt-1.5 block h-9 rounded-md border border-input bg-background px-2 text-sm"
            >
              {[3, 5, 8, 10].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="ml-auto inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Making your quiz…" : quiz ? "New quiz" : "Start quiz"}
          </button>
        </div>
      </form>

      {quiz && (
        <div className="mt-8 space-y-5">
          {submitted && (
            <div className="flex items-center justify-between rounded-xl border border-border bg-card p-5">
              <div>
                <p className="text-sm text-muted-foreground">Your score</p>
                <p className="text-3xl font-bold">{score} / {quiz.questions.length}</p>
              </div>
              <button
                type="button"
                onClick={() => { setAnswers({}); setSubmitted(false) }}
                className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm hover:bg-muted"
              >
                <RotateCcw className="h-4 w-4" /> Try again
              </button>
            </div>
          )}

          {quiz.questions.map((q, i) => (
            <fieldset key={i} className="rounded-xl border border-border bg-card p-5">
              <legend className="sr-only">Question {i + 1}</legend>
              <p className="font-medium"><span className="text-muted-foreground">{i + 1}.</span> {q.question}</p>
              <div className="mt-4 grid gap-2">
                {q.options.map((opt, j) => {
                  const picked = answers[i] === j
                  const right = submitted && j === q.answer_index
                  const wrong = submitted && picked && j !== q.answer_index
                  return (
                    <label
                      key={j}
                      className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors ${
                        right ? "border-emerald-500 bg-emerald-50 text-emerald-900" :
                        wrong ? "border-red-400 bg-red-50 text-red-900" :
                        picked ? "border-primary bg-accent" : "border-border hover:bg-muted"
                      } ${submitted ? "cursor-default" : ""}`}
                    >
                      <input
                        type="radio"
                        name={`q${i}`}
                        className="accent-[var(--primary)]"
                        checked={picked}
                        disabled={submitted}
                        onChange={() => setAnswers((a) => ({ ...a, [i]: j }))}
                      />
                      <span className="flex-1">{opt}</span>
                      {right && <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Correct answer" />}
                      {wrong && <XCircle className="h-4 w-4 text-red-500" aria-label="Your answer was wrong" />}
                    </label>
                  )
                })}
              </div>
              {submitted && <p className="mt-3 text-sm text-muted-foreground">{q.explanation}</p>}
            </fieldset>
          ))}

          {!submitted && (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={() => setSubmitted(true)}
              className="h-11 w-full rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {allAnswered ? "Check my answers" : `Answer all ${quiz.questions.length} questions to check`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
