import os
import sys
from pathlib import Path

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

DB_FILE = Path(__file__).parent / "test.db"
os.environ.update(
    DATABASE_URL=f"sqlite+aiosqlite:///{DB_FILE}",
    SECRET_KEY="test-secret",
    ENVIRONMENT="test",
    RATE_LIMIT_ENABLED="false",
    GROQ_API_KEY="test-key",
    GEMINI_API_KEY="",
    OPENAI_API_KEY="",
)
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app  # noqa: E402
from app.services import ai as ai_module  # noqa: E402


class FakeAI:
    """Stands in for the language model so tests are fast, free and repeatable."""

    def __init__(self):
        self.calls = []
        self.reply = "Fake answer"
        self.fail = False

    async def generate_response(self, user_message, chat_history=None, max_retries=3, system_prompt=None, json_mode=False):
        from fastapi import HTTPException

        self.calls.append({"message": user_message, "history": chat_history, "system": system_prompt, "json": json_mode})
        if self.fail:
            raise HTTPException(status_code=503, detail=ai_module.AI_UNAVAILABLE)
        return self.reply(user_message) if callable(self.reply) else self.reply

    def is_configured(self):
        return True


@pytest.fixture(scope="session")
def fake_ai():
    return FakeAI()


@pytest_asyncio.fixture(scope="session")
async def client(fake_ai):
    DB_FILE.unlink(missing_ok=True)
    real = ai_module.ai_service.generate_response
    ai_module.ai_service.generate_response = fake_ai.generate_response
    async with app.router.lifespan_context(app):
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
            yield c
    ai_module.ai_service.generate_response = real
    DB_FILE.unlink(missing_ok=True)


@pytest.fixture(autouse=True)
def reset_ai(fake_ai):
    fake_ai.reply = "Fake answer"
    fake_ai.fail = False
    fake_ai.calls.clear()


async def signup(client, email, password="secret123", name="Test"):
    r = await client.post("/api/auth/register", json={"email": email, "password": password, "name": name})
    assert r.status_code == 201, r.text
    r = await client.post("/api/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['data']['access_token']}"}
