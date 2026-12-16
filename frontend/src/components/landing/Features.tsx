import { BookOpen, FileText, ListChecks, MessageSquare, Mic, Presentation, StickyNote, UserRound } from "lucide-react";

const features = [
  { icon: MessageSquare, title: "AI chat", text: "Answers with code blocks and tables, and remembers the earlier messages in the chat." },
  { icon: FileText, title: "Chat with documents", text: "Upload a PDF, Word or text file and ask questions about what is inside it." },
  { icon: StickyNote, title: "Notes and mind maps", text: "Type a subject and topic, get revision notes or a mind map you can download." },
  { icon: ListChecks, title: "Quiz me", text: "Get multiple-choice questions on any topic, answer them, and see what you got wrong and why." },
  { icon: Presentation, title: "Slides", text: "Turn a topic into a short slide deck with a title slide and a summary." },
  { icon: BookOpen, title: "AI tutor", text: "Step-by-step explanations at your level, with examples." },
  { icon: Mic, title: "Voice assistant", text: "Speak instead of typing. Answers are read back to you." },
  { icon: UserRound, title: "Mock interview", text: "Practise a job interview by voice and get a score with strengths and things to improve." },
];

export function Features() {
  return (
    <section id="features" className="bg-background px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Everything a student or job seeker needs</h2>
          <p className="mt-3 text-muted-foreground">Eight tools that share one account, one history and one AI model.</p>
        </div>
        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-card p-6">
              <Icon className="h-5 w-5 text-primary" />
              <h3 className="mt-4 font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
