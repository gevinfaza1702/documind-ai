"""
Structured logging setup for DocuMind AI.
Provides consistent, formatted logging across all modules.
"""

import logging
import sys
from pathlib import Path

LOG_FORMAT = "%(asctime)s | %(levelname)-8s | %(name)-25s | %(message)s"
LOG_DATE_FORMAT = "%Y-%m-%d %H:%M:%S"
LOG_LEVEL = logging.INFO

# Ensure logs directory exists
LOG_DIR = Path(__file__).resolve().parent.parent / "logs"
LOG_DIR.mkdir(exist_ok=True)

_configured = False


def _configure_root_logger() -> None:
    """Configure the root logger once with console and file handlers."""
    global _configured
    if _configured:
        return

    root_logger = logging.getLogger("documind")
    root_logger.setLevel(LOG_LEVEL)

    # Console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(LOG_LEVEL)
    console_handler.setFormatter(logging.Formatter(LOG_FORMAT, LOG_DATE_FORMAT))
    root_logger.addHandler(console_handler)

    # File handler
    file_handler = logging.FileHandler(LOG_DIR / "documind.log", encoding="utf-8")
    file_handler.setLevel(LOG_LEVEL)
    file_handler.setFormatter(logging.Formatter(LOG_FORMAT, LOG_DATE_FORMAT))
    root_logger.addHandler(file_handler)

    _configured = True


def get_logger(name: str) -> logging.Logger:
    """
    Get a named logger under the 'documind' namespace.

    Args:
        name: Module or component name for the logger.

    Returns:
        Configured logger instance.
    """
    _configure_root_logger()
    return logging.getLogger(f"documind.{name}")
