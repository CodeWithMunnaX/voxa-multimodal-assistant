import cloudinary
import cloudinary.uploader
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel

from app.core.config import get_settings
from app.core.deps import get_current_user
from app.core.limiter import limiter
from app.models.user import User

router = APIRouter(prefix="/api/media", tags=["Media"])

ALLOWED_TYPES = {"image/png", "image/jpeg", "image/webp", "image/gif"}
MAX_BYTES = 5 * 1024 * 1024


class MediaResponse(BaseModel):
    success: bool = True
    url: str


@router.post("/upload", response_model=MediaResponse)
@limiter.limit("20/hour")
async def upload_image(request: Request, file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    settings = get_settings()
    if not settings.cloudinary_ready:
        raise HTTPException(status_code=503, detail="Image uploads are switched off on this server.")
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Please upload a PNG, JPG, WEBP or GIF image.")
    data = await file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=400, detail="Images must be 5 MB or smaller.")

    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )
    try:
        result = await run_in_threadpool(
            cloudinary.uploader.upload, data, folder=f"voxa_ai/{current_user.id}", resource_type="image"
        )
    except Exception:
        raise HTTPException(status_code=502, detail="The image could not be uploaded. Please try again.")
    return MediaResponse(url=result["secure_url"])
