"""Services package.

ИСПРАВЛЕНО:
- Убран импорт из llm.py (файл удалён, дубликат ollama.py)
- Единственный LLM клиент: OllamaClient из ollama.py
"""
from src.services.agent import AgentResponse, AgentService, get_agent_service
from src.services.embedding import EmbeddingService, SearchResult, get_embedding_service
from src.services.ollama import (
    OllamaClient,
    OllamaConnectionError,
    OllamaEmbeddingError,
    OllamaError,
    OllamaGenerationError,
    close_ollama_client,
    get_ollama_client,
)

__all__ = [
    "AgentResponse",
    "AgentService",
    "EmbeddingService",
    "OllamaClient",
    "OllamaConnectionError",
    "OllamaEmbeddingError",
    "OllamaError",
    "OllamaGenerationError",
    "SearchResult",
    "close_ollama_client",
    "get_agent_service",
    "get_embedding_service",
    "get_ollama_client",
]
