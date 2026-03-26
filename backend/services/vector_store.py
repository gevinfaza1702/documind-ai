"""
ChromaDB vector store service.
Manages document embedding storage and retrieval.
"""

import chromadb
from chromadb.config import Settings as ChromaSettings

from config import settings, CHROMA_DIR
from utils.logger import get_logger

logger = get_logger(__name__)

# ChromaDB collection name
COLLECTION_NAME = "documind_documents"


class VectorStore:
    """Manages ChromaDB operations for document chunks."""

    def __init__(self):
        self._client: chromadb.PersistentClient | None = None
        self._collection: chromadb.Collection | None = None

    def _ensure_client(self) -> chromadb.PersistentClient:
        """Initialize ChromaDB client if needed."""
        if self._client is None:
            logger.info(f"Initializing ChromaDB at: {CHROMA_DIR}")
            self._client = chromadb.PersistentClient(
                path=str(CHROMA_DIR),
                settings=ChromaSettings(anonymized_telemetry=False),
            )
        return self._client

    def _ensure_collection(self) -> chromadb.Collection:
        """Get or create the document collection."""
        if self._collection is None:
            client = self._ensure_client()
            self._collection = client.get_or_create_collection(
                name=COLLECTION_NAME,
                metadata={"hnsw:space": "cosine"},
            )
            logger.info(f"ChromaDB collection ready: {COLLECTION_NAME}")
        return self._collection

    def add_chunks(
        self,
        document_id: str,
        chunk_ids: list[str],
        texts: list[str],
        embeddings: list[list[float]],
        metadatas: list[dict],
    ) -> None:
        """
        Add document chunks to the vector store.

        Args:
            document_id: Parent document ID.
            chunk_ids: Unique IDs for each chunk.
            texts: Chunk text contents.
            embeddings: Pre-computed embedding vectors.
            metadatas: Metadata dicts for each chunk.
        """
        collection = self._ensure_collection()

        # Add document_id to all metadata
        enriched_metadata = [
            {**meta, "document_id": document_id} for meta in metadatas
        ]

        collection.add(
            ids=chunk_ids,
            documents=texts,
            embeddings=embeddings,
            metadatas=enriched_metadata,
        )

        logger.info(f"Added {len(chunk_ids)} chunks for document {document_id}")

    def query(
        self,
        query_embedding: list[float],
        top_k: int = settings.default_top_k,
        document_ids: list[str] | None = None,
    ) -> dict:
        """
        Query the vector store for similar chunks.

        Args:
            query_embedding: Query embedding vector.
            top_k: Number of results to return.
            document_ids: Optional filter to specific documents.

        Returns:
            ChromaDB query results dict.
        """
        collection = self._ensure_collection()

        where_filter = None
        if document_ids:
            if len(document_ids) == 1:
                where_filter = {"document_id": document_ids[0]}
            else:
                where_filter = {"document_id": {"$in": document_ids}}

        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            where=where_filter,
            include=["documents", "metadatas", "distances"],
        )

        return results

    def delete_document(self, document_id: str) -> int:
        """
        Delete all chunks for a document.

        Args:
            document_id: Document ID to delete chunks for.

        Returns:
            Number of chunks deleted.
        """
        collection = self._ensure_collection()

        # Get all chunk IDs for this document
        results = collection.get(
            where={"document_id": document_id},
            include=[],
        )

        chunk_ids = results.get("ids", [])
        if chunk_ids:
            collection.delete(ids=chunk_ids)
            logger.info(f"Deleted {len(chunk_ids)} chunks for document {document_id}")

        return len(chunk_ids)

    def get_collection_stats(self) -> dict:
        """Get statistics about the vector store."""
        collection = self._ensure_collection()
        return {
            "total_chunks": collection.count(),
            "collection_name": COLLECTION_NAME,
        }


# Singleton instance
vector_store = VectorStore()
