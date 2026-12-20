from collections import defaultdict, deque
import time
from typing import Deque, Dict
from fastapi import Request, status
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import settings


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Attach defensive HTTP security headers to every response."""

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        response.headers["Cache-Control"] = "no-store" if request.url.path.startswith(f"{settings.API_PREFIX}/auth") else "public, max-age=0"
        if settings.ENVIRONMENT == "production":
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Sliding-window in-memory rate limiter protecting auth and API routes."""

    def __init__(self, app):
        super().__init__(app)
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        # Skip rate limiting during automated pytest runs
        if request.headers.get("X-Test-Bypass") == "true" and settings.ENVIRONMENT != "production":
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        path = request.url.path
        is_auth_route = path.startswith(f"{settings.API_PREFIX}/auth/login") or path.startswith(
            f"{settings.API_PREFIX}/auth/register"
        )

        limit = settings.RATE_LIMIT_AUTH_REQUESTS if is_auth_route else settings.RATE_LIMIT_API_REQUESTS
        bucket_key = f"{client_ip}:{'auth' if is_auth_route else 'api'}"
        now = time.monotonic()
        window = settings.RATE_LIMIT_WINDOW_SECONDS

        timestamps = self._hits[bucket_key]
        while timestamps and now - timestamps[0] > window:
            timestamps.popleft()

        if len(timestamps) >= limit:
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={"detail": "Too many requests. Please wait before trying again."},
                headers={"Retry-After": str(window)},
            )

        timestamps.append(now)
        return await call_next(request)
