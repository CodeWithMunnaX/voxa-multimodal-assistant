from fastapi import APIRouter
from sqlalchemy import text

from app.core.database import engine
from app.services.ai import ai_service

router = APIRouter(tags=["Health"])


@router.get("/health")
async def health_check():
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        db = "ok"
    except Exception:
        db = "error"
    ai = "configured" if ai_service.is_configured() else "not configured"
    return {"success": db == "ok", "data": {"status": "ok" if db == "ok" else "degraded", "db": db, "ai": ai, "version": "2.0.0"}}
