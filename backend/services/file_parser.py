"""
File parser service.
Extracts raw text from PDF, DOCX, TXT, PPTX, Markdown, and HTML files.
"""

from pathlib import Path

from PyPDF2 import PdfReader
from docx import Document as DocxDocument

from utils.logger import get_logger
from utils.text_cleaner import clean_text

logger = get_logger(__name__)

MAX_PDF_PAGES = 2000


class FileParser:
    """Extracts text content from uploaded document files."""

    SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt", ".pptx", ".md", ".html", ".htm"}

    def parse(self, file_path: Path) -> tuple[str, int]:
        """
        Parse a document and extract text.

        Args:
            file_path: Path to the document file.

        Returns:
            Tuple of (extracted_text, total_pages).
        """
        suffix = file_path.suffix.lower()
        logger.info(f"Parsing file: {file_path.name} (type: {suffix})")

        parsers = {
            ".pdf": self._parse_pdf,
            ".docx": self._parse_docx,
            ".txt": self._parse_txt,
            ".pptx": self._parse_pptx,
            ".md": self._parse_markdown,
            ".html": self._parse_html,
            ".htm": self._parse_html,
        }

        parser_fn = parsers.get(suffix)
        if not parser_fn:
            raise ValueError(f"Unsupported file type: {suffix}")

        try:
            return parser_fn(file_path)
        except (ValueError, RuntimeError):
            raise
        except Exception as exc:
            logger.error(f"Failed to parse {file_path.name}: {exc}")
            raise RuntimeError(f"Failed to parse file: {exc}") from exc

    def _parse_pdf(self, file_path: Path) -> tuple[str, int]:
        """Extract text from PDF file with page annotations."""
        reader = PdfReader(str(file_path))
        total_pages = min(len(reader.pages), MAX_PDF_PAGES)
        text_parts: list[str] = []

        for page_num in range(total_pages):
            page = reader.pages[page_num]
            page_text = page.extract_text() or ""
            if page_text.strip():
                text_parts.append(f"[PAGE {page_num + 1}]\n{page_text}")

        raw_text = "\n\n".join(text_parts)
        cleaned = clean_text(raw_text)
        logger.info(f"PDF parsed: {total_pages} pages, {len(cleaned)} chars")
        return cleaned, total_pages

    def _parse_docx(self, file_path: Path) -> tuple[str, int]:
        """Extract text from DOCX file with heading awareness."""
        doc = DocxDocument(str(file_path))
        parts: list[str] = []

        for para in doc.paragraphs:
            text = para.text.strip()
            if not text:
                continue
            # Preserve heading structure for better context
            if para.style.name.startswith("Heading"):
                level = para.style.name.replace("Heading ", "").strip()
                prefix = "#" * int(level) if level.isdigit() else "#"
                parts.append(f"{prefix} {text}")
            else:
                parts.append(text)

        raw_text = "\n\n".join(parts)
        cleaned = clean_text(raw_text)
        estimated_pages = max(1, len(cleaned) // 3000)
        logger.info(f"DOCX parsed: ~{estimated_pages} pages, {len(cleaned)} chars")
        return cleaned, estimated_pages

    def _parse_txt(self, file_path: Path) -> tuple[str, int]:
        """Extract text from TXT file."""
        raw_text = file_path.read_text(encoding="utf-8", errors="ignore")
        cleaned = clean_text(raw_text)
        estimated_pages = max(1, len(cleaned) // 3000)
        logger.info(f"TXT parsed: ~{estimated_pages} pages, {len(cleaned)} chars")
        return cleaned, estimated_pages

    def _parse_pptx(self, file_path: Path) -> tuple[str, int]:
        """Extract text from PowerPoint PPTX file with slide annotations."""
        from pptx import Presentation

        prs = Presentation(str(file_path))
        text_parts: list[str] = []

        for slide_num, slide in enumerate(prs.slides, 1):
            slide_texts: list[str] = []
            for shape in slide.shapes:
                if shape.has_text_frame:
                    for paragraph in shape.text_frame.paragraphs:
                        text = paragraph.text.strip()
                        if text:
                            slide_texts.append(text)

            if slide_texts:
                text_parts.append(
                    f"[SLIDE {slide_num}]\n" + "\n".join(slide_texts)
                )

        raw_text = "\n\n".join(text_parts)
        cleaned = clean_text(raw_text)
        total_slides = len(prs.slides)
        logger.info(f"PPTX parsed: {total_slides} slides, {len(cleaned)} chars")
        return cleaned, total_slides

    def _parse_markdown(self, file_path: Path) -> tuple[str, int]:
        """Extract text from Markdown file (keep structure intact)."""
        raw_text = file_path.read_text(encoding="utf-8", errors="ignore")
        cleaned = clean_text(raw_text)
        estimated_pages = max(1, len(cleaned) // 3000)
        logger.info(f"Markdown parsed: ~{estimated_pages} pages, {len(cleaned)} chars")
        return cleaned, estimated_pages

    def _parse_html(self, file_path: Path) -> tuple[str, int]:
        """Extract text from HTML file, stripping tags."""
        from bs4 import BeautifulSoup

        raw_html = file_path.read_text(encoding="utf-8", errors="ignore")
        soup = BeautifulSoup(raw_html, "html.parser")

        # Remove script and style elements
        for element in soup(["script", "style", "nav", "footer", "header"]):
            element.decompose()

        raw_text = soup.get_text(separator="\n", strip=True)
        cleaned = clean_text(raw_text)
        estimated_pages = max(1, len(cleaned) // 3000)
        logger.info(f"HTML parsed: ~{estimated_pages} pages, {len(cleaned)} chars")
        return cleaned, estimated_pages


# Singleton instance
file_parser = FileParser()
