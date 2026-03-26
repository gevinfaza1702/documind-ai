"""
Text cleaning and normalization utilities.
Removes noise from extracted document text before chunking.
"""

import re


def clean_text(raw_text: str) -> str:
    """
    Clean raw extracted text by removing noise and normalizing whitespace.

    Args:
        raw_text: Raw text extracted from a document.

    Returns:
        Cleaned, normalized text.
    """
    text = raw_text

    # Remove common header/footer patterns
    text = re.sub(r"Page\s+\d+\s*(of\s+\d+)?", "", text, flags=re.IGNORECASE)
    text = re.sub(r"^\s*\d+\s*$", "", text, flags=re.MULTILINE)

    # Remove excessive whitespace and normalize
    text = re.sub(r"\t", " ", text)
    text = re.sub(r" {3,}", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)

    # Remove non-printable characters (keep newlines and basic punctuation)
    text = re.sub(r"[^\S\n ]+", "", text)

    # Strip leading/trailing whitespace per line
    lines = [line.strip() for line in text.split("\n")]
    text = "\n".join(lines)

    # Final trim
    text = text.strip()

    return text


def normalize_whitespace(text: str) -> str:
    """
    Collapse all whitespace to single spaces, preserving paragraph breaks.

    Args:
        text: Input text.

    Returns:
        Text with normalized whitespace.
    """
    paragraphs = re.split(r"\n\s*\n", text)
    normalized = []
    for paragraph in paragraphs:
        clean_paragraph = re.sub(r"\s+", " ", paragraph).strip()
        if clean_paragraph:
            normalized.append(clean_paragraph)
    return "\n\n".join(normalized)


def truncate_text(text: str, max_length: int = 500) -> str:
    """
    Truncate text to a maximum length, breaking at word boundary.

    Args:
        text: Input text.
        max_length: Maximum character length.

    Returns:
        Truncated text with ellipsis if needed.
    """
    if len(text) <= max_length:
        return text

    truncated = text[:max_length]
    last_space = truncated.rfind(" ")
    if last_space > max_length * 0.8:
        truncated = truncated[:last_space]

    return truncated.rstrip() + "..."
