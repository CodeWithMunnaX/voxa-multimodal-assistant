import {
  BookOpen, FileText, ListChecks, MessageSquare, Mic, Presentation, StickyNote, UserRound,
  type LucideIcon,
} from "lucide-react"

export interface Tool {
  slug: string
  name: string
  icon: LucideIcon
  tagline: string
  summary: string
  appHref: string
  goodFor: string[]
  steps: string[]
  example: { prompt: string; result: string[] }
  capabilities: string[]
  underTheHood: string[]
  limits: string[]
}

export const tools: Tool[] = [
  {
    slug: "ai-chat",
    name: "AI Chat",
    icon: MessageSquare,
    tagline: "Ask anything and get a clear, well-formatted answer.",
    summary:
      "A general assistant for study and work questions. Answers come back as readable Markdown with headings, tables and highlighted code, and each chat keeps the earlier messages in mind so you can ask follow-ups naturally.",
    appHref: "/chat/ai-chat",
    goodFor: ["Clearing a doubt before an exam", "Debugging a short piece of code", "Comparing two ideas side by side in a table"],
    steps: [
      "Open AI Chat from the sidebar and type your question, or press the microphone to speak it.",
      "Read the answer. Code blocks have a copy button; tables and lists render properly.",
      "Ask a follow-up in the same chat. Voxa sends the recent conversation with every message.",
      "Come back later from History. Every chat is saved to your account.",
    ],
    example: {
      prompt: "What is the difference between a process and a thread? Give a table.",
      result: [
        "A process is a running program with its own memory; a thread is a path of execution inside a process.",
        "Table: memory (separate vs shared), creation cost (high vs low), crash impact (isolated vs whole process), communication (IPC vs shared variables).",
        "When to use which, with a short Python example of threading.",
      ],
    },
    capabilities: [
      "Keeps the last 20 messages as context for follow-ups",
      "Markdown, tables and syntax-highlighted code with one-click copy",
      "Voice input through your browser's speech recognition",
      "Edit an earlier question and ask it again",
    ],
    underTheHood: [
      "FastAPI endpoint stores each message in Postgres, then sends the trimmed history to the model",
      "One OpenAI-compatible client works with Groq, Gemini or OpenAI; retries with backoff and a 45 second timeout",
      "Very long messages are capped so one paste cannot blow the model's context",
    ],
    limits: ["Answers can be wrong; check important facts", "No live web browsing, so very recent news is not known"],
  },
  {
    slug: "doc-analyzer",
    name: "Doc Analyzer",
    icon: FileText,
    tagline: "Upload a PDF or Word file and ask questions about it.",
    summary:
      "Drop in lecture notes, a research paper or a policy document. Voxa extracts the text, reads it once, and then answers your questions using what is actually in the file. It can also turn the document into a quick quiz.",
    appHref: "/chat/docs",
    goodFor: ["Understanding a long research paper", "Finding one rule inside a policy PDF", "Revising from your own lecture notes"],
    steps: [
      "Open Doc Analyzer and drag in a PDF, DOCX or TXT file (up to 10 MB).",
      "Wait a few seconds while the text is extracted and the assistant confirms it has read the file.",
      "Ask questions such as \"summarise section 3\" or \"what dataset did they use?\".",
      "Press Generate Quiz to test yourself on the document.",
    ],
    example: {
      prompt: "Attention Is All You Need.pdf: Why did the authors remove recurrence?",
      result: [
        "Recurrence forces tokens to be processed one after another, which limits parallel training.",
        "Self-attention connects every position directly, so long-range dependencies take one step instead of many.",
        "The paper reports better translation quality with much lower training cost.",
      ],
    },
    capabilities: [
      "PDF, DOCX and TXT, up to 10 MB",
      "Answers grounded in the uploaded text",
      "Reopen any earlier document and continue its chat",
      "Five-question quiz generated from the document",
    ],
    underTheHood: [
      "Text extraction runs in a Next.js route handler with pdf2json and mammoth",
      "The extracted text (up to 20,000 characters) becomes the first message of a dedicated chat",
      "Document records and their chat are linked in Postgres so you can resume later",
    ],
    limits: ["Scanned PDFs without a text layer cannot be read", "Very long documents are cut to the first 20,000 characters"],
  },
  {
    slug: "ai-tutor",
    name: "AI Tutor",
    icon: BookOpen,
    tagline: "Step-by-step lessons at the level you choose.",
    summary:
      "Pick a subject and a topic and the tutor explains it the way a patient teacher would: start simple, build up, give an example, then check that you understood. You can ask it to slow down or go deeper at any point.",
    appHref: "/chat/tutor",
    goodFor: ["Learning a new topic from zero", "Revising a chapter the night before", "Getting a worked example for a formula"],
    steps: [
      "Choose a subject: Computer Science, Mathematics, Science or Political Science.",
      "Pick a topic and your level.",
      "Follow the explanation and answer the check-in questions.",
      "Ask \"explain with another example\" or \"go deeper\" whenever you want.",
    ],
    example: {
      prompt: "Mathematics, Beginner: Probability of independent events",
      result: [
        "Two events are independent if one happening does not change the chance of the other.",
        "Worked example: two coin tosses, P(both heads) = 1/2 × 1/2 = 1/4.",
        "Check-in question: a die and a coin, what is P(6 and heads)?",
      ],
    },
    capabilities: ["Four subjects with topic lists", "Beginner to advanced levels", "Worked examples and check-in questions", "Follow-up questions in the same session"],
    underTheHood: [
      "Level-aware system prompts with strict input length limits",
      "Sessions saved per user so you can continue",
    ],
    limits: ["Not a replacement for your syllabus textbook", "Maths is explained in text; there is no equation editor yet"],
  },
  {
    slug: "quiz",
    name: "Quiz Me",
    icon: ListChecks,
    tagline: "Multiple-choice practice on any topic, with explanations.",
    summary:
      "Type any topic, choose Easy, Medium or Hard and how many questions you want. Answer them, press Check, and see your score with a short explanation for every question, so wrong answers turn into learning.",
    appHref: "/chat/quiz",
    goodFor: ["Self-testing before an exam", "Interview prep on a technical topic", "Turning passive reading into active recall"],
    steps: [
      "Type a topic or pick one of the suggestions.",
      "Choose the level and the number of questions (3 to 10).",
      "Answer each question, then press Check answers.",
      "Read the explanations and press Try again to repeat the quiz, or New quiz for fresh questions.",
    ],
    example: {
      prompt: "SQL joins, Medium, 5 questions",
      result: [
        "Q: Which join returns all rows from the left table even when there is no match? A: LEFT JOIN.",
        "Explanation: unmatched right-side columns come back as NULL.",
        "Score shown at the end, for example 4 of 5, with every explanation visible.",
      ],
    },
    capabilities: ["Any topic in English or Hinglish", "Three difficulty levels, 3 to 10 questions", "Exactly four options per question", "Explanation for every answer"],
    underTheHood: [
      "The model is asked for strict JSON; the API validates every question with Pydantic",
      "Questions with a wrong number of options or an invalid answer index are dropped",
      "If fewer than three valid questions come back, the API says so instead of showing a broken quiz",
    ],
    limits: ["Questions are generated, so occasionally one may be ambiguous", "Scores are not stored yet"],
  },
  {
    slug: "notes",
    name: "AI Notes",
    icon: StickyNote,
    tagline: "Clean revision notes and mind maps you can download.",
    summary:
      "Enter a subject and a topic and get structured notes: a short introduction, sections with bullet points, one worked example and a list of key points to remember. Add a mind map with one click and download everything as a Markdown file.",
    appHref: "/chat/notes",
    goodFor: ["Making revision notes quickly", "Seeing how sub-topics connect", "Keeping notes in Notion or Obsidian"],
    steps: [
      "Pick a subject and type a topic.",
      "Read the generated notes in the editor view.",
      "Press Mind map to add a nested outline of the topic.",
      "Press Download notes to save a .md file.",
    ],
    example: {
      prompt: "Computer Science: Normalisation in DBMS",
      result: [
        "Sections for 1NF, 2NF, 3NF and BCNF with one-line rules.",
        "A worked example that splits a student-course table step by step.",
        "Key points to remember, plus a mind map from Normalisation down to each normal form.",
      ],
    },
    capabilities: ["Structured Markdown notes", "Mind map as a nested outline", "Download as .md", "Saved to History"],
    underTheHood: [
      "Notes are rendered with react-markdown, never as raw HTML, so model output cannot inject scripts",
      "Existing notes for the same topic are reused instead of generated again",
    ],
    limits: ["Notes follow general syllabi, not a specific board or university"],
  },
  {
    slug: "presentations",
    name: "Presentations",
    icon: Presentation,
    tagline: "A slide outline from one prompt.",
    summary:
      "Describe what the talk is about and choose how many slides you need. Voxa drafts a title slide, the content slides with short bullet points, and a summary, which you can present right in the browser.",
    appHref: "/chat/presentations",
    goodFor: ["College seminars", "A first draft before building slides in PowerPoint", "Structuring a talk"],
    steps: [
      "Describe the topic and audience.",
      "Choose a theme and 3 to 12 slides.",
      "Review the slides and move through them with the arrows.",
    ],
    example: {
      prompt: "Renewable energy in India for a first-year class, 6 slides",
      result: ["Title slide", "Why it matters, solar, wind, hydro, policy", "Summary slide with three takeaways"],
    },
    capabilities: ["3 to 12 slides", "Themes and transition styles", "Title and summary slides included"],
    underTheHood: ["JSON slide schema validated on the server", "Unreadable output returns a clear error instead of an empty deck"],
    limits: ["Export to .pptx is not available yet"],
  },
  {
    slug: "mock-interview",
    name: "Mock Interview",
    icon: UserRound,
    tagline: "Practise out loud and get an honest score.",
    summary:
      "Choose a role and your experience level. The interviewer asks one question at a time, listens to your spoken or typed answer, follows up like a real interviewer, and at the end scores your technical and communication skills with specific strengths and things to improve.",
    appHref: "/chat/interview",
    goodFor: ["Campus placement practice", "Getting comfortable speaking answers aloud", "Finding weak areas before a real interview"],
    steps: [
      "Pick a role such as Software Engineer or Data Scientist, and Junior, Mid or Senior.",
      "Press Start and answer by voice or text.",
      "Keep going for a few questions; the interviewer remembers what was already asked.",
      "Press End to get your scores and feedback.",
    ],
    example: {
      prompt: "Data Scientist, Junior",
      result: [
        "Q1: Tell me about a project where you cleaned messy data.",
        "Follow-up based on your answer, then a question on overfitting.",
        "Result: technical 6/10, communication 8/10, two strengths and two concrete improvements.",
      ],
    },
    capabilities: ["18 roles, three levels", "Voice or text answers", "Remembers the whole interview", "Scores with strengths and improvements"],
    underTheHood: [
      "The full conversation is sent with each turn so questions do not repeat",
      "The evaluation is strict JSON with scores between 1 and 10; if the model fails, you see an error, never a made-up score",
    ],
    limits: ["Speech recognition works best in Chrome and Edge", "Scores are guidance, not a hiring decision"],
  },
  {
    slug: "voice-assistant",
    name: "Voice Assistant",
    icon: Mic,
    tagline: "Speak your question and hear the answer.",
    summary:
      "A hands-free way to use Voxa. Press the mic, ask your question, and the answer is shown and read aloud. Switch to typing at any time, and follow-up questions keep the context of the conversation.",
    appHref: "/chat/voice",
    goodFor: ["Quick questions while revising", "Practising spoken English", "Accessibility"],
    steps: ["Allow microphone access once.", "Press the mic and speak.", "Listen to the answer or read it on screen.", "Ask a follow-up."],
    example: {
      prompt: "\"What is photosynthesis in two lines?\"",
      result: ["Plants use sunlight, water and carbon dioxide to make glucose and release oxygen.", "It happens in the chloroplasts using chlorophyll."],
    },
    capabilities: ["Speech to text and text to speech in the browser", "Mute or unmute the spoken reply", "Context kept across follow-ups"],
    underTheHood: ["Web Speech API in the browser, so audio is not uploaded to Voxa's server", "Short spoken answers by design"],
    limits: ["Firefox has limited speech recognition support"],
  },
]

export const getTool = (slug: string) => tools.find((t) => t.slug === slug)
