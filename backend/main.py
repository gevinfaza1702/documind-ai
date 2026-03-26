"""
DocuMind AI — FastAPI Application Entry Point.
RAG-Powered Document Q&A System.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from utils.logger import get_logger
from routers import documents, chat, sessions
from routers import analytics
from middleware.rate_limiter import RateLimitMiddleware

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events — startup and shutdown."""
    logger.info("🚀 DocuMind AI starting up...")
    logger.info(f"LLM Provider: {settings.llm_provider} | Model: {settings.llm_model}")
    logger.info(f"LLM Base URL: {settings.openai_base_url}")
    logger.info(f"Embedding Model: {settings.embedding_model}")

    # Pre-load embedding model on startup
    from services.embedding_service import embedding_service
    embedding_service.load_model()
    logger.info("✅ Embedding model loaded successfully")

    # Configure LLM client
    from services.llm_service import llm_service
    llm_service.configure()
    logger.info("✅ LLM client configured")

    yield

    logger.info("🛑 DocuMind AI shutting down...")


app = FastAPI(
    title="DocuMind AI",
    description="RAG-Powered Document Q&A System",
    version="2.0.0",
    lifespan=lifespan,
)

# Rate limiting middleware (must be added before CORS)
app.add_middleware(RateLimitMiddleware)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(sessions.router, prefix="/api/chat/sessions", tags=["Sessions"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])


@app.get("/api/health", tags=["Health"])
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "DocuMind AI",
        "version": "2.0.0",
        "llm_provider": settings.llm_provider,
        "llm_model": settings.llm_model,
    }
