"""
LLM service wrapper.
Handles communication with OpenAI-compatible APIs (SumoPod) with retry logic.
"""

import asyncio
from collections.abc import AsyncGenerator

from openai import OpenAI
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

from config import settings
from utils.logger import get_logger

logger = get_logger(__name__)

# Retry decorator for transient API errors
_retry = retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=15),
    retry=retry_if_exception_type((ConnectionError, TimeoutError)),
    before_sleep=lambda rs: logger.warning(
        f"LLM call failed, retrying in {rs.next_action.sleep}s... "
        f"(attempt {rs.attempt_number})"
    ),
)


class LLMService:
    """Wrapper for OpenAI-compatible LLM API calls with streaming and retry."""

    def __init__(self):
        self._client: OpenAI | None = None

    def _get_client(self, api_key: str | None = None) -> OpenAI:
        """Get or create an OpenAI client configured for SumoPod."""
        key = api_key or settings.openai_api_key
        if not key:
            raise ValueError(
                "API key not configured. Set OPENAI_API_KEY in .env "
                "or provide it via the settings panel."
            )

        if api_key or self._client is None:
            return OpenAI(
                api_key=key,
                base_url=settings.openai_base_url,
            )

        return self._client

    def configure(self) -> None:
        """Pre-configure the client on startup."""
        if settings.openai_api_key:
            self._client = OpenAI(
                api_key=settings.openai_api_key,
                base_url=settings.openai_base_url,
            )
            logger.info(f"LLM client configured — base_url: {settings.openai_base_url}")

    @_retry
    async def generate(
        self,
        messages: list[dict[str, str]],
        api_key: str | None = None,
    ) -> str:
        """
        Generate a complete response (non-streaming) with retry.

        Args:
            messages: List of message dicts with 'role' and 'content'.
            api_key: Optional API key override.

        Returns:
            Generated text response.
        """
        client = self._get_client(api_key)

        try:
            response = await asyncio.to_thread(
                client.chat.completions.create,
                model=settings.llm_model,
                messages=messages,
                temperature=settings.llm_temperature,
                max_tokens=settings.llm_max_tokens,
            )
            return response.choices[0].message.content
        except (ConnectionError, TimeoutError):
            raise  # Let tenacity handle retries
        except Exception as exc:
            logger.error(f"LLM generation failed: {exc}")
            raise RuntimeError(f"LLM generation failed: {exc}") from exc

    async def generate_stream(
        self,
        messages: list[dict[str, str]],
        api_key: str | None = None,
    ) -> AsyncGenerator[str, None]:
        """
        Generate a streaming response, yielding tokens as they arrive.

        Args:
            messages: List of message dicts with 'role' and 'content'.
            api_key: Optional API key override.

        Yields:
            Text tokens as they are generated.
        """
        client = self._get_client(api_key)

        try:
            stream = await asyncio.to_thread(
                client.chat.completions.create,
                model=settings.llm_model,
                messages=messages,
                temperature=settings.llm_temperature,
                max_tokens=settings.llm_max_tokens,
                stream=True,
            )

            for chunk in stream:
                delta = chunk.choices[0].delta
                if delta.content:
                    yield delta.content

        except Exception as exc:
            logger.error(f"LLM streaming failed: {exc}")
            raise RuntimeError(f"LLM streaming failed: {exc}") from exc


# Singleton instance
llm_service = LLMService()
