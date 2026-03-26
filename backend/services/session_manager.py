"""
Chat session manager.
Handles session creation, message storage, and history retrieval.
Persists sessions to disk as JSON files.
"""

import json
from datetime import datetime
from pathlib import Path
from uuid import uuid4

from config import SESSIONS_DIR
from models.schemas import ChatMessage, SessionInfo, SessionDetail
from models.enums import MessageRole
from utils.logger import get_logger

logger = get_logger(__name__)


class SessionManager:
    """Manages chat sessions with file-based persistence."""

    def __init__(self, sessions_dir: Path = SESSIONS_DIR):
        self._sessions_dir = sessions_dir
        self._sessions_dir.mkdir(exist_ok=True)

    def _session_path(self, session_id: str) -> Path:
        """Get the file path for a session."""
        return self._sessions_dir / f"{session_id}.json"

    def create_session(self, first_question: str | None = None) -> str:
        """
        Create a new chat session.

        Args:
            first_question: Optional first question to derive title from.

        Returns:
            New session ID.
        """
        session_id = str(uuid4())
        title = self._generate_title(first_question) if first_question else "New Chat"

        session_data = {
            "session_id": session_id,
            "title": title,
            "messages": [],
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }

        self._save_session(session_id, session_data)
        logger.info(f"Created session: {session_id} — '{title}'")
        return session_id

    def add_message(
        self,
        session_id: str,
        role: MessageRole,
        content: str,
        sources: list[dict] | None = None,
        suggestions: list[str] | None = None,
    ) -> ChatMessage:
        """
        Add a message to a session.

        Args:
            session_id: Session to add message to.
            role: Message sender role.
            content: Message text content.
            sources: Optional source citations.
            suggestions: Optional follow-up suggestions.

        Returns:
            The created ChatMessage.
        """
        session_data = self._load_session(session_id)

        message = ChatMessage(
            role=role,
            content=content,
            sources=[],
            suggestions=suggestions or [],
        )

        # Serialize sources if provided
        message_dict = message.model_dump(mode="json")
        if sources:
            message_dict["sources"] = sources

        session_data["messages"].append(message_dict)
        session_data["updated_at"] = datetime.utcnow().isoformat()

        # Update title from first user message if still "New Chat"
        if session_data["title"] == "New Chat" and role == MessageRole.USER:
            session_data["title"] = self._generate_title(content)

        self._save_session(session_id, session_data)
        return message

    def get_session_messages(self, session_id: str) -> list[ChatMessage]:
        """
        Get all messages for a session.

        Args:
            session_id: Session ID to retrieve.

        Returns:
            List of ChatMessage objects.
        """
        session_data = self._load_session(session_id)
        messages: list[ChatMessage] = []

        for msg_data in session_data.get("messages", []):
            try:
                messages.append(ChatMessage(**msg_data))
            except Exception as exc:
                logger.warning(f"Skipping malformed message: {exc}")

        return messages

    def get_session_detail(self, session_id: str) -> SessionDetail:
        """
        Get full session details including messages.

        Args:
            session_id: Session ID.

        Returns:
            SessionDetail with all messages.
        """
        session_data = self._load_session(session_id)
        messages = self.get_session_messages(session_id)

        return SessionDetail(
            session_id=session_data["session_id"],
            title=session_data["title"],
            messages=messages,
            created_at=datetime.fromisoformat(session_data["created_at"]),
            updated_at=datetime.fromisoformat(session_data["updated_at"]),
        )

    def list_sessions(self) -> list[SessionInfo]:
        """
        List all chat sessions with summary info.

        Returns:
            List of SessionInfo objects, sorted by most recent first.
        """
        sessions: list[SessionInfo] = []

        for session_file in self._sessions_dir.glob("*.json"):
            try:
                session_data = json.loads(session_file.read_text(encoding="utf-8"))
                info = SessionInfo(
                    session_id=session_data["session_id"],
                    title=session_data["title"],
                    message_count=len(session_data.get("messages", [])),
                    created_at=datetime.fromisoformat(session_data["created_at"]),
                    updated_at=datetime.fromisoformat(session_data["updated_at"]),
                )
                sessions.append(info)
            except Exception as exc:
                logger.warning(f"Failed to read session {session_file.name}: {exc}")

        sessions.sort(key=lambda s: s.updated_at, reverse=True)
        return sessions

    def delete_session(self, session_id: str) -> bool:
        """
        Delete a chat session.

        Args:
            session_id: Session ID to delete.

        Returns:
            True if deleted, False if not found.
        """
        path = self._session_path(session_id)
        if path.exists():
            path.unlink()
            logger.info(f"Deleted session: {session_id}")
            return True
        return False

    def _load_session(self, session_id: str) -> dict:
        """Load session data from disk."""
        path = self._session_path(session_id)
        if not path.exists():
            raise FileNotFoundError(f"Session not found: {session_id}")
        return json.loads(path.read_text(encoding="utf-8"))

    def _save_session(self, session_id: str, session_data: dict) -> None:
        """Save session data to disk."""
        path = self._session_path(session_id)
        path.write_text(
            json.dumps(session_data, indent=2, default=str), encoding="utf-8"
        )

    def _generate_title(self, question: str) -> str:
        """
        Generate a session title from the first question.

        Args:
            question: User's question text.

        Returns:
            Short, descriptive title.
        """
        title = question.strip()[:60]
        if len(question) > 60:
            last_space = title.rfind(" ")
            if last_space > 30:
                title = title[:last_space]
            title += "..."
        return title


# Singleton instance
session_manager = SessionManager()
