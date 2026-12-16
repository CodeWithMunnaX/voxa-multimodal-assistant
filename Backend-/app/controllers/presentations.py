import logging
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from app.core.deps import get_current_user
from app.core.limiter import limiter
from app.models.user import User
from app.services.ai import ai_service
from app.services.json_output import parse_json_object

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/presentations", tags=["Presentations"])


class PresentationRequest(BaseModel):
    prompt: str = Field(min_length=3, max_length=2000)
    theme: str = Field(default="Modern", max_length=40)
    style: str = Field(default="Simple", max_length=40)
    effect: str = Field(default="Fade", max_length=40)
    slide_count: int = Field(default=5, ge=3, le=12)


class SlideModel(BaseModel):
    title: str
    content: str


class PresentationResponse(BaseModel):
    theme: str
    style: str
    effect: str
    slides: List[SlideModel]


@router.post("/generate", response_model=PresentationResponse)
@limiter.limit("10/minute")
async def generate_presentation(request: Request, req: PresentationRequest, current_user: User = Depends(get_current_user)):
    system_prompt = (
        f"You write slide decks. Make exactly {req.slide_count} slides in a {req.style.lower()} style about the user's topic. "
        "Slide 1 is the title slide, the last slide is a short summary. "
        'Return one JSON object: {"slides": [{"title": "...", "content": "3-4 short bullet points, one per line, each starting with - "}]}'
    )
    raw = await ai_service.generate_response(req.prompt, system_prompt=system_prompt, json_mode=True)
    try:
        slides = [SlideModel.model_validate(s) for s in parse_json_object(raw).get("slides", [])]
    except Exception:
        slides = []
    if not slides:
        logger.warning("Presentation answer had no usable slides")
        raise HTTPException(status_code=503, detail="The AI returned an unreadable deck. Please try again.")
    return PresentationResponse(theme=req.theme, style=req.style, effect=req.effect, slides=slides[: req.slide_count])
