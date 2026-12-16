"""Utility functions package.

Вынесено из дублирующегося кода:
- prompt.py: форматирование KB контекста
- messages.py: форматирование истории сообщений
"""
from .messages import build_llm_messages, format_conversation_history, truncate_message
from .prompt import format_kb_chunk, format_kb_context

__all__ = [
    "build_llm_messages",
    "format_conversation_history",
    "format_kb_chunk",
    "format_kb_context",
    "truncate_message",
]
