"""
Recursive text chunking service.
Splits document text into overlapping chunks that respect sentence boundaries.
"""

import re
from dataclasses import dataclass

from config import settings
from utils.logger import get_logger

logger = get_logger(__name__)

# Sentence-ending patterns for boundary detection
SENTENCE_ENDINGS = re.compile(r"(?<=[.!?])\s+")
PARAGRAPH_BREAK = re.compile(r"\n\s*\n")


@dataclass
class TextChunk:
    """A chunk of text with metadata."""
    text: str
    chunk_index: int
    page_number: int
    start_char: int
    end_char: int


class TextChunker:
    """
    Recursively splits text into chunks with overlap,
    respecting sentence and paragraph boundaries.
    """

    def __init__(
        self,
        chunk_size: int = settings.chunk_size,
        chunk_overlap: int = settings.chunk_overlap,
    ):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def chunk_text(self, text: str) -> list[TextChunk]:
        """
        Split text into overlapping chunks while respecting boundaries.

        Args:
            text: Full document text (may contain [PAGE N] markers).

        Returns:
            List of TextChunk objects with metadata.
        """
        if not text.strip():
            return []

        # Build page map from [PAGE N] markers
        page_map = self._build_page_map(text)

        # Remove page markers from text for cleaner chunks
        clean_text = re.sub(r"\[PAGE \d+\]\n?", "", text)

        # Split into initial segments (paragraphs first, then sentences)
        segments = self._split_into_segments(clean_text)

        # Merge segments into chunks of target size
        chunks = self._merge_segments(segments, page_map)

        logger.info(
            f"Text chunked: {len(clean_text)} chars → {len(chunks)} chunks "
            f"(size={self.chunk_size}, overlap={self.chunk_overlap})"
        )
        return chunks

    def _build_page_map(self, text: str) -> list[tuple[int, int]]:
        """
        Build a mapping of character positions to page numbers.

        Args:
            text: Text with [PAGE N] markers.

        Returns:
            Sorted list of (char_position, page_number) tuples.
        """
        page_map: list[tuple[int, int]] = []
        for match in re.finditer(r"\[PAGE (\d+)\]", text):
            page_num = int(match.group(1))
            char_pos = match.start()
            page_map.append((char_pos, page_num))

        if not page_map:
            page_map.append((0, 1))

        return sorted(page_map, key=lambda x: x[0])

    def _get_page_number(self, char_pos: int, page_map: list[tuple[int, int]]) -> int:
        """
        Determine the page number for a given character position.

        Args:
            char_pos: Character position in the text.
            page_map: Page position mapping.

        Returns:
            Page number for the position.
        """
        current_page = 1
        for pos, page in page_map:
            if char_pos >= pos:
                current_page = page
            else:
                break
        return current_page

    def _split_into_segments(self, text: str) -> list[str]:
        """
        Split text into small segments (paragraphs → sentences → forced splits).

        Args:
            text: Clean document text.

        Returns:
            List of text segments.
        """
        # First split by paragraphs
        paragraphs = PARAGRAPH_BREAK.split(text)
        segments: list[str] = []

        for paragraph in paragraphs:
            paragraph = paragraph.strip()
            if not paragraph:
                continue

            # If paragraph fits in a chunk, keep it whole
            if len(paragraph) <= self.chunk_size:
                segments.append(paragraph)
            else:
                # Split paragraph by sentences
                sentences = SENTENCE_ENDINGS.split(paragraph)
                for sentence in sentences:
                    sentence = sentence.strip()
                    if not sentence:
                        continue
                    if len(sentence) <= self.chunk_size:
                        segments.append(sentence)
                    else:
                        # Force-split very long sentences at word boundaries
                        words = sentence.split()
                        current = ""
                        for word in words:
                            if len(current) + len(word) + 1 > self.chunk_size:
                                if current:
                                    segments.append(current.strip())
                                current = word
                            else:
                                current = f"{current} {word}" if current else word
                        if current.strip():
                            segments.append(current.strip())

        return segments

    def _merge_segments(
        self, segments: list[str], page_map: list[tuple[int, int]]
    ) -> list[TextChunk]:
        """
        Merge small segments into chunks of target size with overlap.

        Args:
            segments: List of text segments.
            page_map: Character position to page number mapping.

        Returns:
            List of TextChunk objects.
        """
        chunks: list[TextChunk] = []
        current_text = ""
        current_start = 0
        char_offset = 0

        for segment in segments:
            # Check if adding this segment would exceed chunk size
            combined_length = len(current_text) + len(segment) + (1 if current_text else 0)

            if combined_length > self.chunk_size and current_text:
                # Save current chunk
                chunk = TextChunk(
                    text=current_text.strip(),
                    chunk_index=len(chunks),
                    page_number=self._get_page_number(current_start, page_map),
                    start_char=current_start,
                    end_char=char_offset,
                )
                chunks.append(chunk)

                # Create overlap: take the last N characters
                if self.chunk_overlap > 0 and len(current_text) > self.chunk_overlap:
                    overlap_text = current_text[-self.chunk_overlap:]
                    # Try to break at word boundary
                    space_pos = overlap_text.find(" ")
                    if space_pos > 0:
                        overlap_text = overlap_text[space_pos + 1:]
                    current_text = overlap_text + " " + segment
                    current_start = char_offset - len(overlap_text)
                else:
                    current_text = segment
                    current_start = char_offset
            else:
                if current_text:
                    current_text += " " + segment
                else:
                    current_text = segment
                    current_start = char_offset

            char_offset += len(segment) + 1

        # Don't forget the last chunk
        if current_text.strip():
            chunk = TextChunk(
                text=current_text.strip(),
                chunk_index=len(chunks),
                page_number=self._get_page_number(current_start, page_map),
                start_char=current_start,
                end_char=char_offset,
            )
            chunks.append(chunk)

        return chunks


# Singleton instance
text_chunker = TextChunker()
