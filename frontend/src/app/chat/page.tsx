"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import {
  ArrowUpRight, FileText, GraduationCap, ListChecks, MessageSquare, Mic,
  Presentation, StickyNote, Upload, Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/authStore"
import { api } from "@/lib/api"
import { asList, type ApiChat, type ApiDocument, type ApiNote, type UsageDay } from "@/lib/types"

const UsageChart = dynamic(() => import("@/components/UsageChart"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-md bg-muted" />,
})

const tools = [
  { title: "AI Chat", desc: "Ask anything, get answers with code and tables", icon: MessageSquare, href: "/chat/ai-chat" },
  { title: "Doc Analyzer", desc: "Upload a PDF or DOCX and ask questions about it", icon: FileText, href: "/chat/docs" },
  { title: "AI Tutor", desc: "Step by step lessons at your level", icon: GraduationCap, href: "/chat/tutor" },
  { title: "Quiz Me", desc: "Multiple choice questions with explanations", icon: ListChecks, href: "/chat/quiz" },
  { title: "AI Notes", desc: "Clean study notes and mind maps", icon: StickyNote, href: "/chat/notes" },
  { title: "Presentations", desc: "Slide outlines from a single prompt", icon: Presentation, href: "/chat/presentations" },
  { title: "Mock Interview", desc: "Practise out loud and get a score", icon: Users, href: "/chat/interview" },
  { title: "Voice Assistant", desc: "Talk to Voxa hands free", icon: Mic, href: "/chat/voice" },
]

type Activity = { title: string; date: string; kind: "chat" | "doc" | "note"; href: string }

const activityIcon = { chat: MessageSquare, doc: FileText, note: StickyNote }

function timeAgo(iso: string): string {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`
  const days = Math.round(hours / 24)
  return days === 1 ? "Yesterday" : `${days} days ago`
}

function greeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const firstName = (user?.name || user?.email?.split("@")[0] || "there").split(" ")[0]

  const [counts, setCounts] = useState<{ chats: number; docs: number; notes: number } | null>(null)
  const [activity, setActivity] = useState<Activity[]>([])
  const [usage, setUsage] = useState<UsageDay[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const load = async () => {
      const [chats, docs, notes, usageDays] = await Promise.all([
        api.get<ApiChat[]>("/chats").then(asList).catch(() => [] as ApiChat[]),
        api.get<ApiDocument[]>("/documents").then(asList).catch(() => [] as ApiDocument[]),
        api.get<ApiNote[]>("/notes").then(asList).catch(() => [] as ApiNote[]),
        api.get<UsageDay[]>("/analytics/usage").catch(() => [] as UsageDay[]),
      ])
      setCounts({ chats: chats.length, docs: docs.length, notes: notes.length })
      setUsage(Array.isArray(usageDays) ? usageDays : [])
      setActivity(
        [
          ...chats.map((c): Activity => ({ title: c.title || "Untitled chat", date: c.created_at, kind: "chat", href: "/chat/history" })),
          ...docs.map((d): Activity => ({ title: d.filename, date: d.created_at, kind: "doc", href: "/chat/docs" })),
          ...notes.map((n): Activity => ({ title: n.title, date: n.created_at, kind: "note", href: "/chat/history" })),
        ]
          .filter((a) => a.date)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 6),
      )
      setLoaded(true)
    }
    load()
  }, [])

  const weekQuestions = usage.reduce((sum, d) => sum + (d.queries || 0), 0)
  const stats = [
    { label: "Chats", value: counts?.chats },
    { label: "Documents", value: counts?.docs },
    { label: "Notes", value: counts?.notes },
    { label: "Questions this week", value: loaded ? weekQuestions : undefined },
  ]

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Pick up where you left off, or start something new.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link href="/chat/docs" />} nativeButton={false}>
            <Upload data-icon="inline-start" /> Upload a PDF
          </Button>
          <Button render={<Link href="/chat/ai-chat" />} nativeButton={false}>
            <MessageSquare data-icon="inline-start" /> New chat
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
            {s.value === undefined ? (
              <div className="mt-2 h-7 w-10 animate-pulse rounded bg-muted" />
            ) : (
              <p className="mt-1 text-2xl font-semibold tabular-nums">{s.value}</p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Tools */}
        <section className="lg:col-span-2">
          <h2 className="text-sm font-semibold">Tools</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {tools.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="group flex items-start gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.03] focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <t.icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-sm font-medium">
                    {t.title}
                    <ArrowUpRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{t.desc}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Right column */}
        <div className="space-y-8">
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Recent activity</h2>
              <Link href="/chat/history" className="text-xs font-medium text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-3 rounded-xl border bg-card">
              {!loaded && (
                <div className="space-y-3 p-4">
                  {[0, 1, 2].map((i) => <div key={i} className="h-9 animate-pulse rounded bg-muted" />)}
                </div>
              )}
              {loaded && activity.length === 0 && (
                <p className="p-4 text-sm text-muted-foreground">Nothing yet. Start a chat or upload a document.</p>
              )}
              <ul className="divide-y">
                {activity.map((a, i) => {
                  const Icon = activityIcon[a.kind]
                  return (
                    <li key={i}>
                      <Link href={a.href} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/60">
                        <Icon className="size-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm">{a.title}</span>
                          <span className="block text-xs text-muted-foreground">{timeAgo(a.date)}</span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-semibold">Questions asked, last 7 days</h2>
            <div className="mt-3 h-52 rounded-xl border bg-card p-4">
              <UsageChart data={usage} />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
