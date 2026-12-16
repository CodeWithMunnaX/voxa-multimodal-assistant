from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Optional
import logging

from app.services.ai import ai_service
from app.core.limiter import limiter
from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.deps import get_db, get_current_user
from app.models.note import Note
from app.models.user import User

router = APIRouter(prefix="/api/notes", tags=["Notes"])
logger = logging.getLogger(__name__)

class GenerateNoteRequest(BaseModel):
    subject: str = Field(max_length=200)
    topic: str = Field(max_length=300)

@router.post("/generate")
@limiter.limit("10/minute")
async def generate_note(
    request: Request, 
    data: GenerateNoteRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        if not data.subject or not data.topic:
            raise HTTPException(status_code=400, detail="Subject and topic are required")

        title = f"{data.subject}: {data.topic}"
        
        # Check cache in DB
        query = select(Note).where(Note.user_id == current_user.id, Note.title == title)
        result = await db.execute(query)
        existing_note = result.scalars().first()
        
        if existing_note:
            return {
                "success": True,
                "subject": data.subject,
                "topic": data.topic,
                "content": existing_note.content,
                "cached": True
            }

        system_prompt = (
            f"You are an expert teacher of {data.subject}. Write clear study notes on '{data.topic}' in Markdown: "
            "a short intro, ## sections with bullet points, one worked example, and a 'Key points to remember' list at the end. "
            "Use simple words a student can revise from."
        )

        user_message = f"Please generate notes for the topic '{data.topic}' in the context of {data.subject}."
        
        # Call AI service
        generated_md = await ai_service.generate_response(
            user_message=user_message,
            system_prompt=system_prompt
        )

        # Save to cache/history
        new_note = Note(user_id=current_user.id, title=title, content=generated_md)
        db.add(new_note)
        await db.commit()

        return {
            "success": True,
            "subject": data.subject,
            "topic": data.topic,
            "content": generated_md,
            "cached": False
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating notes: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to generate notes")

class GenerateMindMapRequest(BaseModel):
    subject: str = Field(max_length=200)
    topic: str = Field(max_length=300)

@router.post("/generate-mindmap")
@limiter.limit("5/minute")
async def generate_mindmap(
    request: Request, 
    data: GenerateMindMapRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        if not data.subject or not data.topic:
            raise HTTPException(status_code=400, detail="Subject and topic are required")

        title = f"{data.subject}: {data.topic} - Mindmap"
        
        # Check cache in DB
        query = select(Note).where(Note.user_id == current_user.id, Note.title == title)
        result = await db.execute(query)
        existing_note = result.scalars().first()
        
        if existing_note:
            return {
                "success": True,
                "content": existing_note.content,
                "cached": True
            }

        system_prompt = (
            f"You make mind maps for {data.subject}. Return only a nested Markdown bullet list for '{data.topic}': "
            "the topic as the single top bullet, 4-6 main branches under it, and 2-4 short sub-points under each branch."
        )

        user_message = f"Please make a mind map for the topic '{data.topic}' in the context of {data.subject}."
        
        # Call AI service
        generated_md = await ai_service.generate_response(
            user_message=user_message,
            system_prompt=system_prompt
        )

        mindmap_md = f"## Mind map: {data.topic}\n\n{generated_md}"

        # Save to cache/history
        new_note = Note(user_id=current_user.id, title=title, content=mindmap_md)
        db.add(new_note)
        await db.commit()

        return {
            "success": True,
            "content": mindmap_md,
            "cached": False
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating mindmap: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to generate mindmap")

@router.get("")
async def get_user_notes(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(Note).where(Note.user_id == current_user.id).order_by(Note.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()
