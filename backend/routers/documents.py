"""
Documents router.
Handles file upload, listing, and deletion endpoints.
"""

import shutil
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, UploadFile, File, HTTPException, status

from config import settings, UPLOAD_DIR
from models.schemas import DocumentMetadata, DocumentResponse, DocumentListResponse
from models.enums import FileType, ProcessingStatus
from services.file_parser import file_parser
from services.text_chunker import text_chunker
from services.embedding_service import embedding_service
from services.vector_store import vector_store
from utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()

# In-memory document registry (persists during app lifetime)
_documents: dict[str, DocumentMetadata] = {}

MAX_FILE_SIZE = settings.max_file_size_mb * 1024 * 1024


@router.post("/upload", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(file: UploadFile = File(...)):
    """
    Upload and process a document (PDF, DOCX, or TXT).

    The document goes through the full RAG pipeline:
    1. File validation & save
    2. Text extraction
    3. Text chunking
    4. Embedding generation
    5. Vector store indexing
    """
    # Validate file extension
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")

    extension = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if extension not in settings.allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: .{extension}. Allowed: {settings.allowed_extensions}",
        )

    # Read file content and check size
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum size: {settings.max_file_size_mb}MB",
        )

    # Create document metadata
    document_id = str(uuid4())
    file_type = FileType(extension)
    doc_meta = DocumentMetadata(
        document_id=document_id,
        filename=file.filename,
        file_type=file_type,
        file_size_bytes=len(content),
    )

    # Save file to disk
    file_path = UPLOAD_DIR / f"{document_id}.{extension}"
    file_path.write_bytes(content)
    logger.info(f"File saved: {file.filename} → {file_path.name}")

    try:
        # Step 1: Parse text
        doc_meta.status = ProcessingStatus.PARSING
        extracted_text, total_pages = file_parser.parse(file_path)
        doc_meta.total_pages = total_pages

        if not extracted_text.strip():
            raise ValueError("No text content could be extracted from the document")

        # Step 2: Chunk text
        doc_meta.status = ProcessingStatus.CHUNKING
        chunks = text_chunker.chunk_text(extracted_text)
        doc_meta.total_chunks = len(chunks)

        if not chunks:
            raise ValueError("Text chunking produced no chunks")

        # Step 3: Generate embeddings
        doc_meta.status = ProcessingStatus.EMBEDDING
        chunk_texts = [chunk.text for chunk in chunks]
        embeddings = embedding_service.embed_texts(chunk_texts)

        # Step 4: Store in vector DB
        chunk_ids = [f"{document_id}_chunk_{i}" for i in range(len(chunks))]
        metadatas = [
            {
                "filename": file.filename,
                "page_number": chunk.page_number,
                "chunk_index": chunk.chunk_index,
                "start_char": chunk.start_char,
                "end_char": chunk.end_char,
            }
            for chunk in chunks
        ]

        vector_store.add_chunks(
            document_id=document_id,
            chunk_ids=chunk_ids,
            texts=chunk_texts,
            embeddings=embeddings,
            metadatas=metadatas,
        )

        doc_meta.status = ProcessingStatus.COMPLETED
        _documents[document_id] = doc_meta

        logger.info(
            f"Document processed: {file.filename} — "
            f"{total_pages} pages, {len(chunks)} chunks"
        )

    except Exception as exc:
        doc_meta.status = ProcessingStatus.FAILED
        doc_meta.error_message = str(exc)
        _documents[document_id] = doc_meta

        # Clean up saved file on failure
        if file_path.exists():
            file_path.unlink()

        logger.error(f"Document processing failed: {exc}")
        raise HTTPException(status_code=500, detail=f"Processing failed: {exc}")

    return DocumentResponse(
        document_id=doc_meta.document_id,
        filename=doc_meta.filename,
        file_type=doc_meta.file_type,
        file_size_bytes=doc_meta.file_size_bytes,
        total_pages=doc_meta.total_pages,
        total_chunks=doc_meta.total_chunks,
        status=doc_meta.status,
        created_at=doc_meta.created_at,
    )


@router.get("", response_model=DocumentListResponse)
async def list_documents():
    """List all uploaded documents."""
    docs = [
        DocumentResponse(
            document_id=doc.document_id,
            filename=doc.filename,
            file_type=doc.file_type,
            file_size_bytes=doc.file_size_bytes,
            total_pages=doc.total_pages,
            total_chunks=doc.total_chunks,
            status=doc.status,
            created_at=doc.created_at,
        )
        for doc in _documents.values()
    ]
    docs.sort(key=lambda d: d.created_at, reverse=True)
    return DocumentListResponse(documents=docs, total_count=len(docs))


@router.delete("/{doc_id}")
async def delete_document(doc_id: str):
    """Delete a document and its associated vectors."""
    if doc_id not in _documents:
        raise HTTPException(status_code=404, detail="Document not found")

    doc = _documents[doc_id]

    # Delete vectors from ChromaDB
    deleted_chunks = vector_store.delete_document(doc_id)

    # Delete uploaded file
    for ext in settings.allowed_extensions:
        file_path = UPLOAD_DIR / f"{doc_id}.{ext}"
        if file_path.exists():
            file_path.unlink()
            break

    # Remove from registry
    del _documents[doc_id]

    logger.info(f"Document deleted: {doc.filename} ({deleted_chunks} chunks removed)")
    return {
        "message": "Document deleted successfully",
        "document_id": doc_id,
        "chunks_deleted": deleted_chunks,
    }


@router.get("/{doc_id}/preview")
async def preview_document(doc_id: str, max_chars: int = 5000):
    """
    Get a text preview of a document.

    Args:
        doc_id: Document ID.
        max_chars: Maximum characters to return (default 5000).

    Returns:
        Preview text of the document.
    """
    if doc_id not in _documents:
        raise HTTPException(status_code=404, detail="Document not found")

    doc = _documents[doc_id]

    # Find the stored file
    file_path = None
    for ext in settings.allowed_extensions:
        candidate = UPLOAD_DIR / f"{doc_id}.{ext}"
        if candidate.exists():
            file_path = candidate
            break

    if not file_path:
        raise HTTPException(status_code=404, detail="Document file not found on disk")

    try:
        extracted_text, _ = file_parser.parse(file_path)
        preview = extracted_text[:max_chars]
        if len(extracted_text) > max_chars:
            preview += f"\n\n... (truncated, {len(extracted_text)} total chars)"

        return {
            "document_id": doc_id,
            "filename": doc.filename,
            "preview": preview,
            "total_chars": len(extracted_text),
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Preview failed: {exc}")
