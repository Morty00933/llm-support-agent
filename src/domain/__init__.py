"""Domain package - models and repositories.

This package contains:
- SQLAlchemy models (entities)
- Repository functions and classes
- Domain exceptions

Usage:
    from src.domain import Ticket, User, repos
    from src.domain.models import TicketStatus, TicketPriority
"""
from src.domain import repos
from src.domain.models import (
    Base,
    IntegrationSyncLog,
    KBChunk,
    Message,
    MessageRole,
    Tenant,
    Ticket,
    TicketExternalRef,
    TicketPriority,
    TicketStatus,
    User,
)

__all__ = [
    "Base",
    "IntegrationSyncLog",
    "KBChunk",
    "Message",
    "MessageRole",
    "Tenant",
    "Ticket",
    "TicketExternalRef",
    "TicketPriority",
    "TicketStatus",
    "User",
    "repos",
]
