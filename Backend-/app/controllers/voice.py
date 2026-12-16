import json
import logging
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from app.core.deps import get_current_user
from app.core.limiter import limiter
from app.models.user import User
from app.services.ai import ai_service
from app.services.json_output import parse_json_object

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/voice", tags=["Voice"])


class MessageItem(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=4000)


class VoiceRequest(BaseModel):
    text: str = Field(max_length=4000)
    interview_mode: bool = False
    role: Optional[str] = Field(default=None, max_length=100)
    level: Optional[str] = Field(default=None, max_length=50)
    # Earlier turns of this conversation, so the assistant remembers what was said
    history: list[MessageItem] = Field(default_factory=list, max_length=40)


class VoiceResponse(BaseModel):
    success: bool = True
    response: str


VOICE_PROMPT = """You are Voxa, a friendly voice assistant. Your reply will be read out loud.
Keep it short (2-4 sentences), conversational and clear. No Markdown, no lists, no emojis.
Reply in the language the user speaks, including Hinglish."""


def interview_prompt(role: str, level: Optional[str]) -> str:
    return f"""You are a fair, experienced interviewer running a mock interview for a {level or ''} {role} position.
Ask one question at a time. After each answer give one or two sentences of honest feedback, then ask the next question.
Mix technical and behavioural questions and get harder if the candidate does well.
Your reply is read out loud: keep it short and conversational, no Markdown."""


@router.post("/interact", response_model=VoiceResponse)
@limiter.limit("30/minute")
async def interact(request: Request, req: VoiceRequest, current_user: User = Depends(get_current_user)):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Please say or type something first.")
    prompt = interview_prompt(req.role, req.level) if req.interview_mode and req.role else VOICE_PROMPT
    answer = await ai_service.generate_response(req.text.strip(), chat_history=[m.model_dump() for m in req.history], system_prompt=prompt)
    return VoiceResponse(response=answer)


class EvaluateInterviewRequest(BaseModel):
    role: str = Field(max_length=100)
    level: str = Field(max_length=50)
    history: list[MessageItem] = Field(max_length=80)


class Evaluation(BaseModel):
    technical_score: int = Field(ge=1, le=10)
    communication_score: int = Field(ge=1, le=10)
    strengths: list[str]
    improvements: list[str]
    feedback_summary: str


@router.post("/evaluate-interview")
@limiter.limit("5/minute")
async def evaluate_interview(request: Request, req: EvaluateInterviewRequest, current_user: User = Depends(get_current_user)):
    if not any(m.role == "user" for m in req.history):
        raise HTTPException(status_code=400, detail="Answer at least one question before ending the interview.")

    transcript = "\n".join(f"{'Interviewer' if m.role == 'assistant' else 'Candidate'}: {m.content}" for m in req.history)
    prompt = f"""You evaluate mock interviews. Score only what the candidate actually said in the transcript.
Return one JSON object with exactly these keys:
"technical_score" (integer 1-10), "communication_score" (integer 1-10),
"strengths" (2-3 short strings), "improvements" (2-3 short strings), "feedback_summary" (2-3 sentences).
Role: {req.level} {req.role}."""

    raw = await ai_service.generate_response(f"Transcript:\n{transcript}", system_prompt=prompt, json_mode=True)
    try:
        evaluation = Evaluation.model_validate(parse_json_object(raw))
    except Exception:
        logger.warning("Interview evaluation was not valid JSON")
        raise HTTPException(status_code=503, detail="The AI could not score this interview. Please try again.")
    return {"success": True, "data": evaluation.model_dump()}
