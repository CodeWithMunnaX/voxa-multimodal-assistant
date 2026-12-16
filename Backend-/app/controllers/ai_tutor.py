from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.ai_tutor_session import AITutorSession
from app.services.ai import ai_service
from app.services.json_output import parse_json_object
from app.core.limiter import limiter
from pydantic import BaseModel, Field
from typing import Literal, Optional
from datetime import datetime

class TutorRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=300)
    context: Optional[str] = Field(default=None, max_length=4000)

class TutorResponse(BaseModel):
    id: str
    topic: str
    context: Optional[str] = None
    created_at: datetime
    explanation: str

class StandardTutorResponse(BaseModel):
    success: bool = True
    data: TutorResponse

router = APIRouter(prefix="/api/tutor", tags=["AI Tutor"])

@router.post("", response_model=StandardTutorResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("10/minute")
async def create_tutor_session(
    request: Request,
    tutor_req: TutorRequest, 
    db: AsyncSession = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    # Create session
    session = AITutorSession(user_id=current_user.id, topic=tutor_req.topic, context=tutor_req.context)
    db.add(session)
    await db.commit()
    await db.refresh(session)
    
    # Generate explanation
    prompt = f"Act as an expert AI tutor. Explain the following topic comprehensively but clearly: {tutor_req.topic}"
    if tutor_req.context:
        prompt += f"\n\nContext provided by the user:\n{tutor_req.context}"
        
    explanation = await ai_service.generate_response(prompt)
    
    return StandardTutorResponse(
        data=TutorResponse(
            id=session.id,
            topic=session.topic,
            context=session.context,
            created_at=session.created_at,
            explanation=explanation
        )
    )


class QuizRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=200)
    level: Literal["Easy", "Medium", "Hard"] = "Medium"
    count: int = Field(default=5, ge=3, le=10)


class QuizQuestion(BaseModel):
    question: str
    options: list[str] = Field(min_length=4, max_length=4)
    answer_index: int = Field(ge=0, le=3)
    explanation: str


@router.post("/quiz")
@limiter.limit("10/minute")
async def make_quiz(request: Request, req: QuizRequest, current_user: User = Depends(get_current_user)):
    """Multiple-choice questions with the right answer and a one-line reason for each."""
    system_prompt = (
        f"You write {req.level.lower()} multiple-choice quiz questions for students. Make exactly {req.count} questions on the user's topic. "
        "Each has 4 options and exactly one correct option; mix up which position is correct. "
        'Return one JSON object: {"questions": [{"question": "...", "options": ["...","...","...","..."], "answer_index": 0, "explanation": "one sentence why"}]}'
    )
    raw = await ai_service.generate_response(req.topic, system_prompt=system_prompt, json_mode=True)
    questions = []
    try:
        for item in parse_json_object(raw).get("questions", []):
            try:
                questions.append(QuizQuestion.model_validate(item))
            except Exception:
                continue
    except Exception:
        pass
    if len(questions) < 3:
        raise HTTPException(status_code=503, detail="The AI could not make a quiz right now. Please try again.")
    return {"success": True, "data": {"topic": req.topic, "level": req.level, "questions": [q.model_dump() for q in questions[: req.count]]}}
