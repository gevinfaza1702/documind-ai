"""
Chat router.
Handles Q&A endpoints with Server-Sent Events (SSE) streaming.
"""

import json
from collections.abc import AsyncGenerator

from fastapi import APIRouter, HTTPException, Header
from sse_starlette.sse import EventSourceResponse

from models.schemas import ChatRequest, SSEStatusEvent, SSESourcesEvent, SSETokenEvent, SSEDoneEvent, SSEErrorEvent
from models.enums import MessageRole
from services.retriever import retriever
from services.prompt_builder import prompt_builder
from services.llm_service import llm_service
from services.session_manager import session_manager
from utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.post("")
async def chat(
    request: ChatRequest,
    x_api_key: str | None = Header(None, alias="X-API-Key"),
):
    """
    Ask a question about uploaded documents.
    Returns a Server-Sent Events stream with status updates, sources, tokens, and suggestions.
    """
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    async def event_stream() -> AsyncGenerator[str, None]:
        """Generate SSE events for the chat response."""
        full_answer = ""
        sources_data = []
        session_id = request.session_id

        try:
            # Step 1: Create or use session
            if not session_id:
                session_id = session_manager.create_session(question)

            yield _sse_event(SSEStatusEvent(message="Searching documents..."))

            # Step 2: Save user message
            session_manager.add_message(
                session_id=session_id,
                role=MessageRole.USER,
                content=question,
            )

            # Step 3: Retrieve relevant chunks
            source_chunks = retriever.retrieve(
                query=question,
                top_k=request.top_k,
                document_ids=request.document_ids,
            )

            # Send sources to client
            sources_data = [chunk.model_dump(mode="json") for chunk in source_chunks]
            yield _sse_event(SSESourcesEvent(sources=source_chunks))

            yield _sse_event(SSEStatusEvent(message="Generating answer..."))

            # Step 4: Get chat history for context
            chat_history = session_manager.get_session_messages(session_id)
            # Use only recent history (exclude the message we just added)
            recent_history = chat_history[:-1][-6:] if len(chat_history) > 1 else []

            # Step 5: Build prompt
            messages = prompt_builder.build_prompt(
                question=question,
                sources=source_chunks,
                chat_history=recent_history,
            )

            # Step 6: Stream LLM response
            async for token in llm_service.generate_stream(messages, api_key=x_api_key):
                full_answer += token
                yield _sse_event(SSETokenEvent(content=token))

            # Step 7: Generate follow-up suggestions
            suggestions: list[str] = []
            try:
                suggestion_messages = prompt_builder.build_suggestion_prompt(
                    question=question,
                    answer=full_answer,
                )
                suggestion_text = await llm_service.generate(
                    suggestion_messages, api_key=x_api_key
                )
                suggestions = [
                    s.strip()
                    for s in suggestion_text.strip().split("\n")
                    if s.strip()
                ][:3]
            except Exception as exc:
                logger.warning(f"Failed to generate suggestions: {exc}")

            # Step 8: Save assistant message
            session_manager.add_message(
                session_id=session_id,
                role=MessageRole.ASSISTANT,
                content=full_answer,
                sources=sources_data,
                suggestions=suggestions,
            )

            yield _sse_event(SSEDoneEvent(session_id=session_id, suggestions=suggestions))
            logger.info(
                f"Chat completed: session={session_id}, "
                f"sources={len(source_chunks)}, answer_len={len(full_answer)}"
            )

        except ValueError as exc:
            logger.error(f"Chat validation error: {exc}")
            yield _sse_event(SSEErrorEvent(message=str(exc)))

        except RuntimeError as exc:
            logger.error(f"Chat runtime error: {exc}")
            yield _sse_event(SSEErrorEvent(message=str(exc)))

        except Exception as exc:
            logger.error(f"Chat unexpected error: {exc}")
            yield _sse_event(SSEErrorEvent(message=f"An unexpected error occurred: {exc}"))

    return EventSourceResponse(event_stream())


def _sse_event(event) -> str:
    """Serialize an SSE event model to a JSON string."""
    return json.dumps(event.model_dump(mode="json"))
