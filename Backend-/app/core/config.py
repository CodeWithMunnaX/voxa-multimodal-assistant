import logging
from functools import lru_cache
from typing import Optional

from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)

DEMO_EMAIL = "demo@codewithmunnax.com"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # A plain Postgres URL (e.g. Neon) works; without one a local SQLite file is used
    DATABASE_URL: Optional[str] = None
    SECRET_KEY: Optional[str] = None
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    ENVIRONMENT: str = "development"
    # One or more comma-separated frontend origins
    FRONTEND_URL: str = "http://localhost:3000"

    # AI: the first key that is set is used (see app/services/ai.py)
    GROQ_API_KEY: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None
    OPENAI_API_KEY: Optional[str] = None
    AI_MODEL: Optional[str] = None

    # Optional, only for image uploads
    CLOUDINARY_CLOUD_NAME: Optional[str] = None
    CLOUDINARY_API_KEY: Optional[str] = None
    CLOUDINARY_API_SECRET: Optional[str] = None

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.lower() == "production"

    @property
    def cloudinary_ready(self) -> bool:
        return bool(self.CLOUDINARY_CLOUD_NAME and self.CLOUDINARY_API_KEY and self.CLOUDINARY_API_SECRET)


@lru_cache()
def get_settings() -> Settings:
    return Settings()


def get_config_error() -> Optional[str]:
    """Settings the API cannot run without. Missing AI or Cloudinary keys only switch those features off."""
    settings = get_settings()
    missing = []
    if settings.is_production and not settings.DATABASE_URL:
        missing.append("DATABASE_URL")
    if not settings.SECRET_KEY:
        if settings.is_production:
            missing.append("SECRET_KEY")
        else:
            logger.warning("SECRET_KEY is not set; using an insecure development key.")
    if missing:
        msg = f"Missing {', '.join(missing)}"
        logger.error(msg)
        return msg
    return None


def jwt_secret() -> str:
    return get_settings().SECRET_KEY or "dev-only-insecure-secret"
