import json

from tests.conftest import signup


async def test_health_reports_database_and_ai(client):
    r = await client.get("/health")
    assert r.status_code == 200
    assert r.json()["data"]["db"] == "ok"


async def test_demo_account_is_created_on_start(client):
    r = await client.post("/api/auth/login", json={"email": "demo@codewithmunnax.com", "password": "Demo@1234"})
    assert r.status_code == 200
    headers = {"Authorization": f"Bearer {r.json()['data']['access_token']}"}
    chats = (await client.get("/api/chats", headers=headers)).json()["data"]
    assert len(chats) >= 3


async def test_demo_account_cannot_be_locked_or_wiped(client):
    r = await client.post("/api/auth/login", json={"email": "demo@codewithmunnax.com", "password": "Demo@1234"})
    headers = {"Authorization": f"Bearer {r.json()['data']['access_token']}"}
    assert (await client.put("/api/settings/password", headers=headers, json={"current_password": "Demo@1234", "new_password": "hijacked1"})).status_code == 403
    assert (await client.delete("/api/settings/chat-history", headers=headers)).status_code == 403
    assert (await client.put("/api/settings/profile", headers=headers, json={"name": "Hacked"})).status_code == 403


async def test_signup_rules(client):
    short = await client.post("/api/auth/register", json={"email": "a@example.com", "password": "short"})
    assert short.status_code == 422
    await signup(client, "dup@example.com")
    again = await client.post("/api/auth/register", json={"email": "DUP@example.com", "password": "secret123"})
    assert again.status_code == 400


async def test_login_does_not_reveal_which_emails_exist(client):
    await signup(client, "known@example.com")
    unknown = await client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "secret123"})
    wrong = await client.post("/api/auth/login", json={"email": "known@example.com", "password": "wrongpass"})
    assert unknown.status_code == wrong.status_code == 401
    assert unknown.json()["error"] == wrong.json()["error"]


async def test_pages_need_a_valid_sign_in(client):
    assert (await client.get("/api/chats")).status_code == 401
    assert (await client.get("/api/chats", headers={"Authorization": "Bearer junk"})).status_code == 401


async def test_chat_keeps_history_and_users_are_isolated(client, fake_ai):
    alice = await signup(client, "alice@example.com")
    bob = await signup(client, "bob@example.com")
    chat = (await client.post("/api/chats", headers=alice, json={"title": "Maths"})).json()["data"]

    fake_ai.reply = "2 + 2 is 4"
    r = await client.post(f"/api/chats/{chat['id']}/messages", headers=alice, json={"message": "What is 2 + 2?"})
    assert r.status_code == 200 and r.json()["data"]["content"] == "2 + 2 is 4"
    await client.post(f"/api/chats/{chat['id']}/messages", headers=alice, json={"message": "And times 3?"})
    history = fake_ai.calls[-1]["history"]
    assert [m.content for m in history][:2] == ["What is 2 + 2?", "2 + 2 is 4"]

    assert (await client.get(f"/api/chats/{chat['id']}", headers=bob)).status_code == 404
    assert (await client.post(f"/api/chats/{chat['id']}/messages", headers=bob, json={"message": "hi"})).status_code == 404
    assert (await client.get("/api/chats", headers=bob)).json()["data"] == []


async def test_ai_outage_is_a_clear_503_not_a_fake_answer(client, fake_ai):
    user = await signup(client, "outage@example.com")
    chat = (await client.post("/api/chats", headers=user, json={})).json()["data"]
    fake_ai.fail = True
    r = await client.post(f"/api/chats/{chat['id']}/messages", headers=user, json={"message": "hello"})
    assert r.status_code == 503
    assert "try again" in r.json()["error"]

    r = await client.post("/api/notes/generate", headers=user, json={"subject": "Physics", "topic": "Gravity"})
    assert r.status_code == 503


async def test_mock_interview_remembers_earlier_turns(client, fake_ai):
    user = await signup(client, "candidate@example.com")
    history = [{"role": "assistant", "content": "Tell me about yourself."}, {"role": "user", "content": "I build APIs."}]
    r = await client.post("/api/voice/interact", headers=user, json={"text": "I used FastAPI.", "interview_mode": True, "role": "Backend Developer", "history": history})
    assert r.status_code == 200
    assert fake_ai.calls[-1]["history"] == history
    assert "Backend Developer" in fake_ai.calls[-1]["system"]


async def test_interview_score_comes_from_the_model_or_fails_honestly(client, fake_ai):
    user = await signup(client, "scored@example.com")
    body = {"role": "Data Analyst", "level": "Junior", "history": [{"role": "assistant", "content": "Q1"}, {"role": "user", "content": "A1"}]}

    fake_ai.reply = "```json\n" + json.dumps({"technical_score": 6, "communication_score": 8, "strengths": ["Clear"], "improvements": ["Depth"], "feedback_summary": "Good start."}) + "\n```"
    r = await client.post("/api/voice/evaluate-interview", headers=user, json=body)
    assert r.status_code == 200 and r.json()["data"]["technical_score"] == 6

    fake_ai.reply = "I think they did fine."
    r = await client.post("/api/voice/evaluate-interview", headers=user, json=body)
    assert r.status_code == 503, "no made-up 7/10 score when the model answer is unusable"

    empty = {**body, "history": [{"role": "assistant", "content": "Q1"}]}
    assert (await client.post("/api/voice/evaluate-interview", headers=user, json=empty)).status_code == 400


async def test_presentation_slides_are_parsed_and_limited(client, fake_ai):
    user = await signup(client, "slides@example.com")
    slides = [{"title": f"S{i}", "content": "- point"} for i in range(8)]
    fake_ai.reply = json.dumps({"slides": slides})
    r = await client.post("/api/presentations/generate", headers=user, json={"prompt": "Solar energy", "slide_count": 5})
    assert r.status_code == 200 and len(r.json()["slides"]) == 5
    assert (await client.post("/api/presentations/generate", headers=user, json={"prompt": "x" * 5, "slide_count": 50})).status_code == 422


async def test_notes_are_markdown_and_cached(client, fake_ai):
    user = await signup(client, "notes@example.com")
    fake_ai.reply = "## Gravity\n- Pulls things down"
    first = await client.post("/api/notes/generate", headers=user, json={"subject": "Physics", "topic": "Gravity"})
    second = await client.post("/api/notes/generate", headers=user, json={"subject": "Physics", "topic": "Gravity"})
    assert first.json()["cached"] is False and second.json()["cached"] is True
    assert len(fake_ai.calls) == 1


async def test_profile_picture_must_be_https(client):
    user = await signup(client, "pic@example.com")
    bad = await client.put("/api/settings/profile", headers=user, json={"avatar_url": "javascript:alert(1)"})
    assert bad.status_code == 422
    ok = await client.put("/api/settings/profile", headers=user, json={"avatar_url": "https://res.cloudinary.com/x.png"})
    assert ok.status_code == 200


async def test_image_upload_needs_a_real_user(client):
    r = await client.post("/api/media/upload", headers={"Authorization": "Bearer anything"}, files={"file": ("a.png", b"x", "image/png")})
    assert r.status_code == 401


async def test_quiz_keeps_only_well_formed_questions(client, fake_ai):
    user = await signup(client, "quiz@example.com")
    good = {"question": "2+2?", "options": ["3", "4", "5", "6"], "answer_index": 1, "explanation": "Basic sum."}
    bad = {"question": "Broken", "options": ["only one"], "answer_index": 0, "explanation": ""}
    fake_ai.reply = json.dumps({"questions": [good, good, bad, good]})
    r = await client.post("/api/tutor/quiz", headers=user, json={"topic": "Arithmetic", "count": 3})
    assert r.status_code == 200
    assert len(r.json()["data"]["questions"]) == 3

    fake_ai.reply = json.dumps({"questions": [good, bad]})
    assert (await client.post("/api/tutor/quiz", headers=user, json={"topic": "Arithmetic"})).status_code == 503
