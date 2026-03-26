"""
Status and type enumerations for DocuMind AI.
"""

from enum import Enum


class FileType(str, Enum):
    """Supported file types for document upload."""
    PDF = "pdf"
    DOCX = "docx"
    TXT = "txt"
    PPTX = "pptx"
    MD = "md"
    HTML = "html"
    HTM = "htm"


class ProcessingStatus(str, Enum):
    """Document processing pipeline status."""
    PENDING = "pending"
    PARSING = "parsing"
    CHUNKING = "chunking"
    EMBEDDING = "embedding"
    COMPLETED = "completed"
    FAILED = "failed"


class MessageRole(str, Enum):
    """Chat message sender role."""
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class LLMProvider(str, Enum):
    """Supported LLM providers."""
    GEMINI = "gemini"
    OPENAI = "openai"
