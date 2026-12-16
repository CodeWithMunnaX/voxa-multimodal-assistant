from app.core.config import Settings
from app.services.ai import active_provider, build_messages, MAX_HISTORY_MESSAGES
from app.services.json_output import parse_json_object


def test_free_groq_is_preferred_over_paid_openai():
    provider, _ = active_provider(Settings(GROQ_API_KEY="g", OPENAI_API_KEY="o", GEMINI_API_KEY=None))
    assert provider.name == "groq"
    provider, _ = active_provider(Settings(GROQ_API_KEY=None, GEMINI_API_KEY="m", OPENAI_API_KEY="o"))
    assert provider.name == "gemini"
    assert active_provider(Settings(GROQ_API_KEY=None, GEMINI_API_KEY=None, OPENAI_API_KEY=None)) is None


def test_history_is_trimmed_to_the_latest_turns():
    history = [{"role": "user", "content": str(i)} for i in range(50)]
    messages = build_messages("now", history, None)
    assert len(messages) == MAX_HISTORY_MESSAGES + 2
    assert messages[1]["content"] == "30" and messages[-1]["content"] == "now"


def test_json_is_read_from_fenced_or_chatty_answers():
    assert parse_json_object('```json\n{"a": 1}\n```') == {"a": 1}
    assert parse_json_object('Sure! {"a": 2} Hope this helps') == {"a": 2}
