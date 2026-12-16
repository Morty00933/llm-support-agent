"""Agent package.

Provides escalation policies and system prompts for AI agent.
Main agent logic is in src/services/agent.py (AgentService).

УДАЛЕНО (дубликаты и сломанные файлы):
- loop.py (дубликат services/agent.py + импорт несуществующего services/kb.py)
- llm.py (дубликат services/ollama.py + неправильные настройки)
- tools.py (импорт несуществующей функции search_kb + не используется)
"""
from .policies import (
    ALL_ESCALATION_KEYWORDS,
    DEFAULT_TEMPERATURE,
    ESCALATE_KEYWORDS,
    ESCALATION_KEYWORDS,
    LOW_CONFIDENCE_PHRASES,
    MAX_STEPS,
    NO_CONTEXT_NOTE,
    SYSTEM_PROMPT,
    SYSTEM_PROMPT_BASE,
    build_system_prompt,
    detect_language,
    normalize_whitespace,
    should_escalate,
    trim_text,
)

__all__ = [
    "ALL_ESCALATION_KEYWORDS",
    "DEFAULT_TEMPERATURE",
    "ESCALATE_KEYWORDS",
    "ESCALATION_KEYWORDS",
    "LOW_CONFIDENCE_PHRASES",
    "MAX_STEPS",
    "NO_CONTEXT_NOTE",
    "SYSTEM_PROMPT",
    "SYSTEM_PROMPT_BASE",
    "build_system_prompt",
    "detect_language",
    "normalize_whitespace",
    "should_escalate",
    "trim_text",
]
