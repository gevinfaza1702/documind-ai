"""
Sessions router.
Handles chat session listing, retrieval, deletion, and export.
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import PlainTextResponse

from models.schemas import SessionListResponse, SessionDetail
from services.session_manager import session_manager
from utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.get("", response_model=SessionListResponse)
async def list_sessions():
    """List all chat sessions."""
    sessions = session_manager.list_sessions()
    return SessionListResponse(
        sessions=sessions,
        total_count=len(sessions),
    )


@router.get("/{session_id}", response_model=SessionDetail)
async def get_session(session_id: str):
    """Get a specific chat session with all messages."""
    try:
        return session_manager.get_session_detail(session_id)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Session not found")


@router.delete("/{session_id}")
async def delete_session(session_id: str):
    """Delete a chat session."""
    deleted = session_manager.delete_session(session_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Session not found")

    return {"message": "Session deleted successfully", "session_id": session_id}


@router.get("/{session_id}/export")
async def export_session(session_id: str, format: str = "markdown"):
    """
    Export a chat session as Markdown.

    Args:
        session_id: Session to export.
        format: Export format (only 'markdown' supported for now).

    Returns:
        Markdown text of the conversation.
    """
    try:
        detail = session_manager.get_session_detail(session_id)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Session not found")

    lines: list[str] = [
        f"# {detail.title}",
        f"*Exported from DocuMind AI — {detail.created_at.strftime('%Y-%m-%d %H:%M')}*",
        "",
        "---",
        "",
    ]

    for msg in detail.messages:
        if msg.role.value == "user":
            lines.append(f"## 🧑 You")
            lines.append(f"{msg.content}")
        else:
            lines.append(f"## 🤖 DocuMind AI")
            lines.append(f"{msg.content}")

            # Include sources if available
            if msg.sources:
                lines.append("")
                lines.append("**Sources:**")
                for i, src in enumerate(msg.sources, 1):
                    lines.append(
                        f"- [{i}] {src.document_name} (p.{src.page}, "
                        f"score: {src.score:.0%})"
                    )

        lines.append("")
        lines.append("---")
        lines.append("")

    markdown_text = "\n".join(lines)

    return PlainTextResponse(
        content=markdown_text,
        media_type="text/markdown",
        headers={
            "Content-Disposition": f'attachment; filename="{detail.title[:40]}.md"'
        },
    )
