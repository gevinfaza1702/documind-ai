"""
Embedding generation service.
Uses sentence-transformers for local, free embedding generation.
"""

import numpy as np
from sentence_transformers import SentenceTransformer

from config import settings
from utils.logger import get_logger

logger = get_logger(__name__)


class EmbeddingService:
    """Generates text embeddings using sentence-transformers models."""

    def __init__(self, model_name: str = settings.embedding_model):
        self._model_name = model_name
        self._model: SentenceTransformer | None = None

    def load_model(self) -> None:
        """
        Load the embedding model into memory.
        Called during application startup.
        """
        if self._model is not None:
            return

        logger.info(f"Loading embedding model: {self._model_name}")
        self._model = SentenceTransformer(self._model_name)
        logger.info(
            f"Embedding model loaded: dim={self._model.get_sentence_embedding_dimension()}"
        )

    def _ensure_model(self) -> SentenceTransformer:
        """Ensure the model is loaded and return it."""
        if self._model is None:
            self.load_model()
        return self._model

    def embed_text(self, text: str) -> list[float]:
        """
        Generate an embedding vector for a single text.

        Args:
            text: Input text to embed.

        Returns:
            Embedding vector as a list of floats.
        """
        model = self._ensure_model()
        embedding = model.encode(text, normalize_embeddings=True)
        return embedding.tolist()

    def embed_texts(self, texts: list[str], batch_size: int = 64) -> list[list[float]]:
        """
        Generate embedding vectors for multiple texts.

        Args:
            texts: List of input texts.
            batch_size: Number of texts to encode in each batch.

        Returns:
            List of embedding vectors.
        """
        if not texts:
            return []

        model = self._ensure_model()
        logger.info(f"Generating embeddings for {len(texts)} texts (batch_size={batch_size})")

        embeddings = model.encode(
            texts,
            batch_size=batch_size,
            normalize_embeddings=True,
            show_progress_bar=False,
        )

        logger.info(f"Embeddings generated: shape={embeddings.shape}")
        return embeddings.tolist()

    def compute_similarity(self, embedding_a: list[float], embedding_b: list[float]) -> float:
        """
        Compute cosine similarity between two embeddings.

        Args:
            embedding_a: First embedding vector.
            embedding_b: Second embedding vector.

        Returns:
            Cosine similarity score (0 to 1).
        """
        vec_a = np.array(embedding_a)
        vec_b = np.array(embedding_b)
        similarity = np.dot(vec_a, vec_b) / (np.linalg.norm(vec_a) * np.linalg.norm(vec_b))
        return float(similarity)


# Singleton instance
embedding_service = EmbeddingService()
