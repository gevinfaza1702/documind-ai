"""
Hybrid retrieval service.
Combines semantic (vector) search with BM25 keyword search and optional reranking.
"""

import re
from collections import defaultdict

from rank_bm25 import BM25Okapi

from config import settings
from models.schemas import SourceChunk
from services.embedding_service import embedding_service
from services.vector_store import vector_store
from utils.logger import get_logger

logger = get_logger(__name__)

# Weight for combining scores: semantic vs keyword
SEMANTIC_WEIGHT = 0.7
BM25_WEIGHT = 0.3


def _tokenize(text: str) -> list[str]:
    """Simple whitespace + punctuation tokenizer for BM25."""
    return re.findall(r"\w+", text.lower())


class Retriever:
    """Hybrid retriever with semantic search + BM25 keyword search."""

    def __init__(
        self,
        top_k: int = settings.default_top_k,
        similarity_threshold: float = settings.similarity_threshold,
    ):
        self.top_k = top_k
        self.similarity_threshold = similarity_threshold

    def retrieve(
        self,
        query: str,
        top_k: int | None = None,
        document_ids: list[str] | None = None,
    ) -> list[SourceChunk]:
        """
        Retrieve relevant chunks using hybrid search (semantic + BM25).

        Args:
            query: User's natural language question.
            top_k: Number of results to return.
            document_ids: Optional filter to specific documents.

        Returns:
            List of SourceChunk objects sorted by combined relevance.
        """
        effective_top_k = top_k or self.top_k
        # Fetch more candidates for hybrid re-ranking
        candidate_k = min(effective_top_k * 3, 20)

        logger.info(
            f"Hybrid retrieving top-{effective_top_k} for: "
            f"'{query[:80]}...' (doc_filter={document_ids})"
        )

        # ── Step 1: Semantic search ─────────────────────────────
        query_embedding = embedding_service.embed_text(query)
        vector_results = vector_store.query(
            query_embedding=query_embedding,
            top_k=candidate_k,
            document_ids=document_ids,
        )
        semantic_chunks = self._parse_results(vector_results)

        if not semantic_chunks:
            logger.info("No semantic results found")
            return []

        # ── Step 2: BM25 keyword re-scoring ────────────────────
        try:
            reranked = self._hybrid_rerank(query, semantic_chunks)
        except Exception as exc:
            logger.warning(f"BM25 re-ranking failed, using semantic only: {exc}")
            reranked = semantic_chunks

        # ── Step 3: Filter & truncate ──────────────────────────
        filtered = [
            chunk for chunk in reranked
            if chunk.score >= self.similarity_threshold
        ][:effective_top_k]

        logger.info(
            f"Hybrid retrieval: {len(filtered)} chunks "
            f"(from {len(semantic_chunks)} candidates)"
        )
        return filtered

    def _hybrid_rerank(
        self, query: str, chunks: list[SourceChunk]
    ) -> list[SourceChunk]:
        """
        Re-rank chunks using combined semantic + BM25 scores.

        The semantic score comes from the vector search.
        BM25 score is computed over the chunk text corpus.
        """
        if len(chunks) <= 1:
            return chunks

        # Build BM25 index from chunk texts
        corpus = [_tokenize(chunk.text) for chunk in chunks]
        bm25 = BM25Okapi(corpus)

        # Get BM25 scores for the query
        query_tokens = _tokenize(query)
        bm25_scores = bm25.get_scores(query_tokens)

        # Normalize BM25 scores to 0-1 range
        max_bm25 = max(bm25_scores) if max(bm25_scores) > 0 else 1.0
        normalized_bm25 = [s / max_bm25 for s in bm25_scores]

        # Combine scores
        reranked: list[SourceChunk] = []
        for i, chunk in enumerate(chunks):
            combined_score = (
                SEMANTIC_WEIGHT * chunk.score
                + BM25_WEIGHT * normalized_bm25[i]
            )
            reranked.append(
                SourceChunk(
                    text=chunk.text,
                    page=chunk.page,
                    document_name=chunk.document_name,
                    document_id=chunk.document_id,
                    score=round(combined_score, 4),
                )
            )

        reranked.sort(key=lambda c: c.score, reverse=True)
        return reranked

    def _parse_results(self, results: dict) -> list[SourceChunk]:
        """Parse ChromaDB results into SourceChunk objects."""
        chunks: list[SourceChunk] = []

        if not results or not results.get("documents"):
            return chunks

        documents = results["documents"][0]
        metadatas = results["metadatas"][0]
        distances = results["distances"][0]

        for doc_text, metadata, distance in zip(documents, metadatas, distances):
            # ChromaDB cosine distance → similarity: 1 - (distance / 2)
            similarity_score = 1.0 - (distance / 2.0)

            chunk = SourceChunk(
                text=doc_text,
                page=metadata.get("page_number", 1),
                document_name=metadata.get("filename", "Unknown"),
                document_id=metadata.get("document_id", ""),
                score=round(similarity_score, 4),
            )
            chunks.append(chunk)

        chunks.sort(key=lambda c: c.score, reverse=True)
        return chunks


# Singleton instance
retriever = Retriever()
