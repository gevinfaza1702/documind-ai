"""
Pydantic v2 request/response schemas for DocuMind AI.
"""

from datetime import datetime
from uuid import uuid4
from pydantic import BaseModel, Field
from models.enums import ProcessingStatus, MessageRole, FileType


# ─── Document Schemas ───────────────────────────────────────────────

class DocumentMetadata(BaseModel):
    """Metadata stored alongside each document."""
    document_id: str = Field(default_factory=lambda: str(uuid4()))
    filename: str
    file_type: FileType
    file_size_bytes: int
    total_pages: int = 0
    total_chunks: int = 0
    status: ProcessingStatus = ProcessingStatus.PENDING
    created_at: datetime = Field(default_factory=datetime.utcnow)
    error_message: str | None = None


class DocumentResponse(BaseModel):
    """Response model for document operations."""
    document_id: str
    filename: str
    file_type: FileType
    file_size_bytes: int
    total_pages: int
    total_chunks: int
    status: ProcessingStatus
    created_at: datetime


class DocumentListResponse(BaseModel):
    """Response model for listing all documents."""
    documents: list[DocumentResponse]
    total_count: int


# ─── Chat Schemas ───────────────────────────────────────────────────

class ChatRequest(BaseModel):
    """Request model for asking a question."""
    question: str = Field(..., min_length=1, max_length=2000)
    session_id: str | None = None
    document_ids: list[str] | None = None
    top_k: int = Field(default=5, ge=1, le=20)


class SourceChunk(BaseModel):
    """A retrieved source chunk with relevance metadata."""
    text: str
    page: int
    document_name: str
    document_id: str
    score: float


class ChatMessage(BaseModel):
    """A single chat message."""
    message_id: str = Field(default_factory=lambda: str(uuid4()))
    role: MessageRole
    content: str
    sources: list[SourceChunk] = []
    suggestions: list[str] = []
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# ─── Session Schemas ────────────────────────────────────────────────

class SessionInfo(BaseModel):
    """Summary info for a chat session."""
    session_id: str
    title: str
    message_count: int
    created_at: datetime
    updated_at: datetime


class SessionDetail(BaseModel):
    """Full session with messages."""
    session_id: str
    title: str
    messages: list[ChatMessage]
    created_at: datetime
    updated_at: datetime


class SessionListResponse(BaseModel):
    """Response model for listing sessions."""
    sessions: list[SessionInfo]
    total_count: int


# ─── SSE Event Schemas ──────────────────────────────────────────────

class SSEStatusEvent(BaseModel):
    """Server-Sent Event for status updates."""
    type: str = "status"
    message: str


class SSESourcesEvent(BaseModel):
    """Server-Sent Event for source chunks."""
    type: str = "sources"
    sources: list[SourceChunk]


class SSETokenEvent(BaseModel):
    """Server-Sent Event for streamed tokens."""
    type: str = "token"
    content: str


class SSEDoneEvent(BaseModel):
    """Server-Sent Event for completion."""
    type: str = "done"
    session_id: str = ""
    suggestions: list[str] = []


class SSEErrorEvent(BaseModel):
    """Server-Sent Event for errors."""
    type: str = "error"
    message: str
