import { KeyRound, Lock, Mic, ServerCog, ShieldCheck, Timer, Upload, UserX } from "lucide-react"
import { PageShell } from "@/components/landing/PageShell"

export const metadata = {
  title: "Security and privacy · Voxa AI",
  description: "How Voxa AI protects accounts, documents and conversations.",
}

const controls = [
  { icon: KeyRound, title: "Accounts", text: "Passwords are hashed with bcrypt (8 to 72 characters). Sessions use signed JWTs that expire. Signing in with a wrong email or password gives the same message, so nobody can test which emails are registered." },
  { icon: UserX, title: "Your data only", text: "Every chat, document, note and setting is fetched together with your user id on the server. Changing an id in the URL cannot show someone else's data." },
  { icon: Upload, title: "Uploads", text: "Only signed-in users can upload. Images must be PNG, JPEG, WebP or GIF and at most 5 MB, and go into a folder per user. Documents are limited to 10 MB." },
  { icon: Timer, title: "Abuse limits", text: "Rate limits per client IP on sign-up, AI tools and uploads. The real client IP is read correctly behind the hosting proxy." },
  { icon: ServerCog, title: "Safe errors", text: "Errors never include stack traces, SQL or internal details. Input is validated with strict length limits before it reaches the database or the model." },
  { icon: ShieldCheck, title: "Safe rendering", text: "AI output is rendered as Markdown with react-markdown, never inserted as raw HTML, so a model reply cannot run scripts in your browser." },
  { icon: Mic, title: "Voice", text: "Audio is not uploaded to Voxa, only the recognised text. Your browser turns speech into text, and some browsers (Chrome, for example) use their own online service for that." },
  { icon: Lock, title: "Transport and CORS", text: "All traffic is HTTPS. The API only accepts browser requests from Voxa's own web addresses." },
]

export default function SecurityPage() {
  return (
    <PageShell
      eyebrow="Security"
      title="Security and privacy"
      description="What Voxa stores, who can see it, and the controls in place. Written plainly, without marketing claims."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {controls.map((c) => (
          <div key={c.title} className="flex gap-4 rounded-xl border border-border bg-card p-5">
            <c.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h2 className="font-semibold text-foreground">{c.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="mt-16 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold">What is stored</h2>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">
            <li>• Your name, email and password hash</li>
            <li>• Chats and messages, generated notes</li>
            <li>• The extracted text of documents you analyse (not the original file)</li>
            <li>• Images you upload, on Cloudinary</li>
            <li>• Your settings, such as theme</li>
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-semibold">What is sent to the AI provider</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            The message you send, the recent messages of that chat and, in Doc Analyzer, the extracted document text. AI Tutor,
            Quiz, Notes, Presentations, Voice and Mock Interview send what you type or say there. Nothing else from your account is sent. Providers process requests under their own API terms; do not upload documents you are not
            allowed to share.
          </p>
        </div>
      </section>

      <section className="mt-16 rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">Found a problem?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Please report security issues privately through the contact page or a GitHub security advisory rather than a public issue.
        </p>
      </section>
    </PageShell>
  )
}
