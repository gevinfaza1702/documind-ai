"""
Simple in-memory rate limiter middleware.
Limits requests per IP within a configurable time window.
"""

import time
from collections import defaultdict

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

from config import settings
from utils.logger import get_logger

logger = get_logger(__name__)


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Token-bucket rate limiter per client IP."""

    def __init__(
        self,
        app,
        max_requests: int = settings.rate_limit_requests,
        window_seconds: int = settings.rate_limit_window_seconds,
    ):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._requests: dict[str, list[float]] = defaultdict(list)

    async def dispatch(self, request: Request, call_next) -> Response:
        # Skip rate limiting for health checks and static files
        if request.url.path in ("/api/health",) or not request.url.path.startswith("/api"):
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        
        # Skip rate limiting for local development
        if client_ip in ("127.0.0.1", "::1", "localhost"):
            return await call_next(request)

        now = time.time()

        # Clean old entries
        self._requests[client_ip] = [
            ts for ts in self._requests[client_ip]
            if now - ts < self.window_seconds
        ]

        if len(self._requests[client_ip]) >= self.max_requests:
            remaining_time = int(
                self.window_seconds - (now - self._requests[client_ip][0])
            )
            logger.warning(f"Rate limit hit for {client_ip}")
            return JSONResponse(
                status_code=429,
                content={
                    "detail": f"Too many requests. Try again in {remaining_time}s.",
                    "retry_after": remaining_time,
                },
                headers={"Retry-After": str(remaining_time)},
            )

        self._requests[client_ip].append(now)
        response = await call_next(request)

        # Add rate limit headers
        remaining = self.max_requests - len(self._requests[client_ip])
        response.headers["X-RateLimit-Limit"] = str(self.max_requests)
        response.headers["X-RateLimit-Remaining"] = str(remaining)

        return response
