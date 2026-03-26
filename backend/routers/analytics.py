"""
Analytics router.
Provides usage statistics and system metrics.
"""

from datetime import datetime

from fastapi import APIRouter
from pydantic import BaseModel

from services.session_manager import session_manager
from services.vector_store import vector_store
from config import UPLOAD_DIR, SESSIONS_DIR
from utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()


class AnalyticsResponse(BaseModel):
    """System analytics and usage statistics."""
    total_documents: int
    total_chunks: int
    total_sessions: int
    total_messages: int
    total_storage_mb: float
    recent_activity: list[dict]


@router.get("", response_model=AnalyticsResponse)
async def get_analytics():
    """
    Get system analytics: document count, chunk count, session stats, storage usage.
    """
    # Document stats
    doc_files = list(UPLOAD_DIR.glob("*"))
    total_documents = len([f for f in doc_files if f.is_file()])

    # Vector store stats
    try:
        collection = vector_store._collection
        total_chunks = collection.count() if collection else 0
    except Exception:
        total_chunks = 0

    # Session stats
    sessions = session_manager.list_sessions()
    total_sessions = len(sessions)
    total_messages = sum(s.message_count for s in sessions)

    # Storage usage (uploads folder)
    total_bytes = sum(f.stat().st_size for f in doc_files if f.is_file())
    total_storage_mb = round(total_bytes / (1024 * 1024), 2)

    # Recent activity (last 5 sessions)
    recent_activity = [
        {
            "title": s.title,
            "messages": s.message_count,
            "updated_at": s.updated_at.isoformat(),
        }
        for s in sessions[:5]
    ]

    return AnalyticsResponse(
        total_documents=total_documents,
        total_chunks=total_chunks,
        total_sessions=total_sessions,
        total_messages=total_messages,
        total_storage_mb=total_storage_mb,
        recent_activity=recent_activity,
    )
