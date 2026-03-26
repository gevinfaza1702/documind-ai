"""
Dynamic prompt construction service.
Builds context-aware prompts for the LLM using retrieved chunks and chat history.
"""

from models.schemas import SourceChunk, ChatMessage
from utils.logger import get_logger

logger = get_logger(__name__)

# System prompt template
SYSTEM_PROMPT = """You are DocuMind AI, an intelligent document analysis assistant. Your role is to answer questions accurately based ONLY on the provided document context.

**Rules:**
1. Answer ONLY based on the provided context. If the context doesn't contain enough information, say so clearly.
2. Cite your sources by referencing the document name and page number (e.g., "[report.pdf, p.3]").
3. Be concise but thorough. Provide complete answers without unnecessary verbosity.
4. If asked about something not in the documents, explicitly state that the information is not available in the uploaded documents.
5. Use markdown formatting for better readability (headers, bullet points, bold text).
6. Maintain conversation context — refer to previous messages when relevant."""

# Context template
CONTEXT_TEMPLATE = """## Retrieved Document Context

{context_blocks}

---

**Total sources: {source_count} passages from {doc_count} document(s)**"""

# Individual context block
CONTEXT_BLOCK_TEMPLATE = """### Source {index} — {doc_name} (Page {page})
> {text}
[Relevance: {score:.0%}]"""

# History template
HISTORY_TEMPLATE = """## Conversation History
{history}

---"""

# Maximum context and history lengths (in characters)
MAX_CONTEXT_LENGTH = 8000
MAX_HISTORY_LENGTH = 3000


class PromptBuilder:
    """Builds prompts for the LLM with context and history."""

    def build_prompt(
        self,
        question: str,
        sources: list[SourceChunk],
        chat_history: list[ChatMessage] | None = None,
    ) -> list[dict[str, str]]:
        """
        Build a complete prompt with system instructions, context, history, and question.

        Args:
            question: User's current question.
            sources: Retrieved source chunks.
            chat_history: Previous conversation messages.

        Returns:
            List of message dicts for the LLM API (role/content pairs).
        """
        messages: list[dict[str, str]] = []

        # System message
        messages.append({"role": "system", "content": SYSTEM_PROMPT})

        # Build context section
        context_section = self._build_context(sources)

        # Build history section
        history_section = ""
        if chat_history:
            history_section = self._build_history(chat_history)

        # Combine into user message
        user_content_parts: list[str] = []
        if context_section:
            user_content_parts.append(context_section)
        if history_section:
            user_content_parts.append(history_section)
        user_content_parts.append(f"## Question\n{question}")

        messages.append({"role": "user", "content": "\n\n".join(user_content_parts)})

        total_chars = sum(len(m["content"]) for m in messages)
        logger.info(
            f"Prompt built: {len(messages)} messages, {total_chars} chars, "
            f"{len(sources)} sources"
        )

        return messages

    def build_suggestion_prompt(self, question: str, answer: str) -> list[dict[str, str]]:
        """
        Build a prompt to generate follow-up question suggestions.

        Args:
            question: The user's original question.
            answer: The generated answer.

        Returns:
            Message list for the LLM.
        """
        return [
            {
                "role": "system",
                "content": (
                    "Generate exactly 3 brief follow-up questions based on the Q&A below. "
                    "Return ONLY the questions, one per line, no numbering or bullets."
                ),
            },
            {
                "role": "user",
                "content": f"Question: {question}\n\nAnswer: {answer[:1000]}",
            },
        ]

    def _build_context(self, sources: list[SourceChunk]) -> str:
        """
        Build the context section from source chunks.

        Args:
            sources: Retrieved source chunks.

        Returns:
            Formatted context string.
        """
        if not sources:
            return "## No relevant context found\nNo matching passages were found in the uploaded documents."

        context_blocks: list[str] = []
        unique_docs: set[str] = set()
        total_length = 0

        for idx, source in enumerate(sources, 1):
            block = CONTEXT_BLOCK_TEMPLATE.format(
                index=idx,
                doc_name=source.document_name,
                page=source.page,
                text=source.text,
                score=source.score,
            )

            if total_length + len(block) > MAX_CONTEXT_LENGTH:
                break

            context_blocks.append(block)
            unique_docs.add(source.document_name)
            total_length += len(block)

        return CONTEXT_TEMPLATE.format(
            context_blocks="\n\n".join(context_blocks),
            source_count=len(context_blocks),
            doc_count=len(unique_docs),
        )

    def _build_history(self, chat_history: list[ChatMessage]) -> str:
        """
        Build the conversation history section.

        Args:
            chat_history: Previous messages.

        Returns:
            Formatted history string.
        """
        history_parts: list[str] = []
        total_length = 0

        # Take most recent messages first
        for message in reversed(chat_history[-10:]):
            role_label = "User" if message.role.value == "user" else "Assistant"
            content = message.content[:500]
            entry = f"**{role_label}:** {content}"

            if total_length + len(entry) > MAX_HISTORY_LENGTH:
                break

            history_parts.insert(0, entry)
            total_length += len(entry)

        return HISTORY_TEMPLATE.format(history="\n\n".join(history_parts))


# Singleton instance
prompt_builder = PromptBuilder()
