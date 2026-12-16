import os

from slowapi import Limiter
from slowapi.util import get_remote_address
from starlette.requests import Request


def client_ip(request: Request) -> str:
    """Render and Vercel sit in front of the API, so the caller is the first X-Forwarded-For address."""
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return get_remote_address(request)


limiter = Limiter(
    key_func=client_ip,
    default_limits=["120/minute"],
    enabled=os.getenv("RATE_LIMIT_ENABLED", "true").lower() != "false",
)
