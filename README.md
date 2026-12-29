# Voxa AI

A study and interview-prep assistant. Chat with an AI, ask questions about your own PDFs, get notes, slide outlines and quizzes on any topic, and practise job interviews out loud with a score at the end. Every chat, file and note is saved to your account.

**Live:** https://voxa.codewithmunnax.com · **API:** https://voxa-api-wvlu.onrender.com/health

Demo login: `demo@codewithmunnax.com` / `Demo@1234` (or press **Try the demo account** on the home page). The demo account is read-only for profile, password and history deletion.

> The API runs on Render's free plan and sleeps when idle, so the first request can take up to a minute.

![Dashboard](docs/screenshots/dashboard.png)

## What it does

| Tool | What you get |
| --- | --- |
| AI Chat | Markdown answers with code highlighting and tables, voice input, saved history |
| Doc Analyzer | Upload a PDF, DOCX or TXT (up to 10 MB), ask questions about it, generate a quiz from it |
| AI Tutor | Lessons by subject and level, with follow-up questions |
| Quiz Me | 3 to 10 multiple choice questions on any topic, checked answers with explanations |
| AI Notes | Study notes and mind maps in Markdown, downloadable as `.md` |
| Presentations | Slide outlines (3 to 12 slides) from one prompt |
| Mock Interview | Role and level aware interviewer that remembers the conversation, then scores technical and communication skills |
| Voice Assistant | Speech in (Web Speech API) and spoken replies |

| Landing | Quiz | Doc Analyzer |
| --- | --- | --- |
| ![Landing](docs/screenshots/landing.png) | ![Quiz](docs/screenshots/quiz.png) | ![Doc Analyzer](docs/screenshots/doc-analyzer.png) |

## Architecture

```
Next.js 16 (Vercel)  ──HTTPS + JWT──►  FastAPI (Render)  ──►  Postgres (Neon)
  React 19, Tailwind v4,                 async SQLAlchemy        SQLite locally
  shadcn/ui, Zustand                     slowapi rate limits
  PDF/DOCX text extraction               OpenAI-compatible client ──► Groq / Gemini / OpenAI
                                         Cloudinary (image uploads)
```

- **One AI client, three providers.** `app/services/ai.py` talks to any OpenAI-compatible endpoint. It uses Groq if `GROQ_API_KEY` is set, otherwise Gemini, otherwise OpenAI, with retries, a 45 second timeout, trimmed history and capped message size. If no key is set the API says so with a 503 instead of returning made-up output.
- **Structured output.** Quizzes, slide decks and interview scores ask the model for JSON and validate it with Pydantic. Bad output becomes a clear error, never a fake result.
- **Security.** bcrypt passwords, JWT auth on every user route, per-IP rate limits (behind Render's proxy), CORS limited to the frontend origins, uploads limited to signed-in users, images only, 5 MB. Error responses never include stack traces, and login does not reveal whether an email exists. AI Markdown is rendered with `react-markdown`, never as raw HTML.

## Run it locally

Backend (Python 3.12):

```bash
cd Backend-
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env        # Windows: copy .env.example .env. Then add GROQ_API_KEY (free at console.groq.com)
uvicorn app.main:app --reload --port 8000
```

The first start creates the demo account by itself, with sample chats, notes and documents: `demo@codewithmunnax.com` / `Demo@1234`. Later starts do not change it. To reset it, run `python seed.py`.

Without `DATABASE_URL` the API uses a local SQLite file and creates the tables on start. The sample data can be read without an AI key. New answers need one. API docs are at http://localhost:8000/docs.

Frontend (Node 22):

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev                 # http://localhost:3000
```

## Tests and CI

```bash
cd Backend- && python -m pytest -q      # API tests with a fake AI provider
cd frontend && npm run lint && npx tsc --noEmit && npm run build
```

GitHub Actions runs both on every push and pull request. Dependabot opens grouped dependency updates once a month.

## Environment variables

| Name | Where | Notes |
| --- | --- | --- |
| `DATABASE_URL` | API | Postgres URL in production; SQLite when empty |
| `SECRET_KEY` | API | JWT signing key, required in production |
| `GROQ_API_KEY` / `GEMINI_API_KEY` / `OPENAI_API_KEY` | API | At least one for AI features |
| `AI_MODEL` | API | Optional model override |
| `FRONTEND_URL` | API | Allowed CORS origins, comma-separated |
| `CLOUDINARY_*` | API | Only for image uploads |
| `NEXT_PUBLIC_API_URL` | Web | e.g. `https://voxa-api-wvlu.onrender.com/api` |

## Deploy

- API: `render.yaml` defines the free Render web service (root `Backend-`, health check `/health`). Secrets are set in the Render dashboard.
- Web: Vercel project with root `frontend` and `NEXT_PUBLIC_API_URL` set.
