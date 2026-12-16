import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from app.controllers import (
    ai_tutor, analytics, auth, chat, documents, health, media, notes,
    notifications, presentations, settings as settings_routes, voice,
)
from app.core.config import get_config_error, get_settings
from app.core.database import engine
from app.core.limiter import limiter
import app.models  # noqa: F401  registers every table on Base
from app.models.base import Base

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger(__name__)
settings = get_settings()
config_error_msg = get_config_error()


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not config_error_msg:
        # Tables are created from the models; schema changes start from a clean database
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        try:
            from seed import ensure_demo_account

            await ensure_demo_account()
        except Exception:
            logger.exception("Could not create the demo account")
    yield
    await engine.dispose()


app = FastAPI(title="Voxa AI API", version="2.0.0", lifespan=lifespan)


@app.middleware("http")
async def check_config_middleware(request: Request, call_next):
    if config_error_msg and request.url.path != "/health":
        return JSONResponse(status_code=503, content={"success": False, "error": "The server is not configured yet."})
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    return response


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"success": False, "error": exc.detail}, headers=exc.headers)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    details = [f"{'.'.join(str(p) for p in err['loc'] if p != 'body')}: {err['msg']}" for err in exc.errors()]
    first = exc.errors()[0]["msg"] if exc.errors() else "Invalid input"
    return JSONResponse(status_code=422, content={"success": False, "error": first.removeprefix("Value error, "), "details": details})


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled error on %s %s", request.method, request.url.path, exc_info=exc)
    return JSONResponse(status_code=500, content={"success": False, "error": "Something went wrong on our side. Please try again."})


origins = [o.strip().rstrip("/") for o in settings.FRONTEND_URL.split(",") if o.strip()]
if not settings.is_production:
    origins += ["http://localhost:3000", "http://127.0.0.1:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

for module in (auth, chat, media, ai_tutor, voice, analytics, presentations, notes, documents, settings_routes, notifications, health):
    app.include_router(module.router)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)


@app.get("/")
async def root():
    return {"name": "Voxa AI API", "docs": "/docs", "health": "/health"}
