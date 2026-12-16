"""One place that talks to the language model.

Every provider below exposes an OpenAI-compatible endpoint, so a single client
works with all of them. The first provider with a key wins:

    GROQ_API_KEY    free tier, fastest (default model openai/gpt-oss-120b)
    GEMINI_API_KEY  free tier (gemini flash models)
    OPENAI_API_KEY  paid

If a model is busy or rate-limited, the next model of the same provider is tried.
When every attempt fails the caller gets a clear 503, never an invented answer.
"""
import asyncio
import logging
from dataclasses import dataclass

from fastapi import HTTPException
from openai import AsyncOpenAI

from app.core.config import Settings

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are Voxa, a helpful study and work assistant.
Answer accurately and clearly. Use Markdown (headings, lists, code blocks) when it helps.
Reply in the language the user writes in, including Hinglish.
If you are not sure about a fact, say so instead of guessing."""

MAX_HISTORY_MESSAGES = 20
MAX_MESSAGE_CHARS = 30_000
REQUEST_TIMEOUT_SECONDS = 45

AI_UNAVAILABLE = "The AI is not available right now. Please try again in a minute."
AI_NOT_CONFIGURED = "No AI provider is configured on this server (set GROQ_API_KEY, GEMINI_API_KEY or OPENAI_API_KEY)."


@dataclass(frozen=True)
class Provider:
    name: str
    base_url: str | None
    models: tuple[str, ...]


PROVIDERS = {
    "groq": Provider("groq", "https://api.groq.com/openai/v1", ("openai/gpt-oss-120b", "openai/gpt-oss-20b")),
    "gemini": Provider("gemini", "https://generativelanguage.googleapis.com/v1beta/openai/", ("gemini-3.6-flash", "gemini-3.5-flash")),
    "openai": Provider("openai", None, ("gpt-5-mini",)),
}


def active_provider(settings: Settings) -> tuple[Provider, str] | None:
    """The provider to use and its key, or None when no key is set."""
    for name, key in (("groq", settings.GROQ_API_KEY), ("gemini", settings.GEMINI_API_KEY), ("openai", settings.OPENAI_API_KEY)):
        if key:
            provider = PROVIDERS[name]
            if settings.AI_MODEL:
                provider = Provider(provider.name, provider.base_url, (settings.AI_MODEL, *provider.models))
            return provider, key
    return None


def build_messages(user_message: str, chat_history: list | None, system_prompt: str | None) -> list[dict]:
    messages = [{"role": "system", "content": system_prompt or SYSTEM_PROMPT}]
    for msg in (chat_history or [])[-MAX_HISTORY_MESSAGES:]:
        role = "assistant" if getattr(msg, "role", None) == "assistant" or (isinstance(msg, dict) and msg.get("role") == "assistant") else "user"
        content = msg["content"] if isinstance(msg, dict) else msg.content
        messages.append({"role": role, "content": str(content)[:MAX_MESSAGE_CHARS]})
    messages.append({"role": "user", "content": user_message[:MAX_MESSAGE_CHARS]})
    return messages


class AIService:
    def is_configured(self) -> bool:
        return active_provider(Settings()) is not None

    async def generate_response(
        self,
        user_message: str,
        chat_history: list | None = None,
        max_retries: int = 3,
        system_prompt: str | None = None,
        json_mode: bool = False,
    ) -> str:
        found = active_provider(Settings())
        if not found:
            raise HTTPException(status_code=503, detail=AI_NOT_CONFIGURED)
        provider, key = found
        client = AsyncOpenAI(api_key=key, base_url=provider.base_url, timeout=REQUEST_TIMEOUT_SECONDS, max_retries=0)
        messages = build_messages(user_message, chat_history, system_prompt)

        for attempt in range(max_retries):
            model = provider.models[attempt % len(provider.models)]
            try:
                kwargs = {"model": model, "messages": messages, "temperature": 0.6, "max_tokens": 2048}
                if json_mode:
                    kwargs["response_format"] = {"type": "json_object"}
                response = await client.chat.completions.create(**kwargs)
                text = (response.choices[0].message.content or "").strip()
                if text:
                    return text
                raise ValueError("empty answer")
            except Exception as exc:  # network, rate limit, model busy, empty answer
                logger.warning("AI attempt %s on %s/%s failed: %s", attempt + 1, provider.name, model, exc)
                if attempt < max_retries - 1:
                    await asyncio.sleep(min(2 ** attempt, 4))
        raise HTTPException(status_code=503, detail=AI_UNAVAILABLE)


ai_service = AIService()
