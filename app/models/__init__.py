"""Ensure SQLAlchemy models are imported for mapper configuration."""

from app.models import audit_log  # noqa: F401
from app.models import job  # noqa: F401
from app.models import job_message  # noqa: F401
from app.models import notification  # noqa: F401
from app.models import permission  # noqa: F401
from app.models import provider  # noqa: F401
from app.models import quote  # noqa: F401
from app.models import role  # noqa: F401
from app.models import service  # noqa: F401
from app.models import user  # noqa: F401

__all__ = [
    "audit_log",
    "job",
    "job_message",
    "notification",
    "permission",
    "provider",
    "quote",
    "role",
    "service",
    "user",
]
