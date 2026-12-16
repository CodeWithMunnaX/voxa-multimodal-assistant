export interface FaqGroup {
  title: string
  items: { q: string; a: string }[]
}

export const faqGroups: FaqGroup[] = [
  {
    title: "Getting started",
    items: [
      { q: "Is Voxa free?", a: "Yes. There are no paid plans. The app runs on free hosting tiers, which is why the first request after a quiet period can be slow." },
      { q: "Do I need to sign up to try it?", a: "No. Press \"Try the demo account\" on the home page. It opens a workspace with sample chats, notes and documents. The demo account cannot change its profile, password or delete its history, so it stays usable for everyone." },
      { q: "Why is the first request slow?", a: "The API sleeps when nobody has used it for a while. The first request wakes it up, which can take up to a minute. After that it responds normally." },
      { q: "Which languages does it understand?", a: "English and Hinglish work well. Other languages often work too, depending on the model." },
    ],
  },
  {
    title: "AI and answers",
    items: [
      { q: "Which AI model does Voxa use?", a: "The hosted app uses Groq's open-weight gpt-oss models. The code also supports Google Gemini and OpenAI through the same OpenAI-compatible client, chosen by which key is configured." },
      { q: "Can the answers be wrong?", a: "Yes. Language models can be confidently wrong. Use Voxa to learn faster, and check anything important against your textbook or the original source." },
      { q: "What happens when the AI is busy?", a: "Voxa retries a few times. If it still fails, you see a clear message asking you to try again. It never fills the gap with a fake quiz, score or note." },
      { q: "Does Voxa search the internet?", a: "No. Answers come from the model's training and from the documents you upload." },
    ],
  },
  {
    title: "Documents and files",
    items: [
      { q: "What can I upload?", a: "PDF, DOCX and TXT files up to 10 MB in Doc Analyzer, and PNG, JPEG, WebP or GIF images up to 5 MB as your profile picture or in My Files." },
      { q: "Can it read scanned PDFs?", a: "Not yet. Scanned pages are images without a text layer. Run them through OCR first, or upload the text version." },
      { q: "How much of a long document is read?", a: "The first 20,000 characters of extracted text, which is roughly 10 to 12 pages of a typical paper." },
    ],
  },
  {
    title: "Privacy and account",
    items: [
      { q: "Who can see my chats and files?", a: "In your own account, only you. The demo account is shared by everyone who tries it, so do not put anything private there. Every request is checked against your account, and records are always looked up together with your user id." },
      { q: "How are passwords stored?", a: "As bcrypt hashes. The plain password is never stored or logged." },
      { q: "Is my voice recorded?", a: "Voxa never receives or stores your audio, only the recognised text. Your browser turns speech into text, and some browsers (Chrome, for example) use their own online service for that." },
      { q: "Can I delete my history?", a: "Yes, from Settings. It removes your chats and messages from the database." },
    ],
  },
]
