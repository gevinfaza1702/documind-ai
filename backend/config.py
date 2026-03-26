"""
Application configuration module.
Loads environment variables and provides typed configuration access.
"""

import os
from pathlib import Path
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()

# Base directory paths
BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
CHROMA_DIR = BASE_DIR / "chroma_db"
SESSIONS_DIR = BASE_DIR / "sessions"

# Ensure directories exist
UPLOAD_DIR.mkdir(exist_ok=True)
CHROMA_DIR.mkdir(exist_ok=True)
SESSIONS_DIR.mkdir(exist_ok=True)


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # API Keys
    openai_api_key: str = ""

    # LLM Configuration
    llm_provider: str = "openai"
    llm_model: str = "seed-2-0-mini-free"
    llm_temperature: float = 0.3
    llm_max_tokens: int = 2048
    openai_base_url: str = "https://ai.sumopod.com/v1"

    # Embedding Configuration
    embedding_model: str = "all-MiniLM-L6-v2"
    embedding_dimension: int = 384

    # Chunking Configuration
    chunk_size: int = 500
    chunk_overlap: int = 50

    # Retrieval Configuration
    default_top_k: int = 5
    similarity_threshold: float = 0.3

    # Upload Configuration
    max_file_size_mb: int = 50
    allowed_extensions: list[str] = ["pdf", "docx", "txt", "pptx", "md", "html", "htm"]

    # Server Configuration
    host: str = "0.0.0.0"
    port: int = 8000
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    # Rate Limiting
    rate_limit_requests: int = 120
    rate_limit_window_seconds: int = 60

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
