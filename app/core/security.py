from datetime import datetime, timedelta, timezone
from typing import Any

from jose import JWTError, jwt
import types

import bcrypt as _bcrypt

# Older bcrypt wheels (<4.0) don't expose __about__.__version__, but Passlib expects it.
if not hasattr(_bcrypt, "__about__") and hasattr(_bcrypt, "__version__"):
    _bcrypt.__about__ = types.SimpleNamespace(__version__=_bcrypt.__version__)

from passlib.hash import bcrypt_sha256

from app.core.config import get_settings
from app.core.exceptions import AuthenticationException

settings = get_settings()


def hash_password(password: str) -> str:
    return bcrypt_sha256.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt_sha256.verify(plain_password, hashed_password)


def create_token(subject: str, expires_delta: timedelta | None = None, token_type: str = "access") -> str:
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=15))
    payload: dict[str, Any] = {"sub": subject, "exp": expire, "type": token_type}
    return jwt.encode(payload, settings.secret_key, algorithm=settings.algorithm)


def decode_token(token: str, token_type: str = "access") -> dict[str, Any]:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
    except JWTError as exc:  # pragma: no cover - jose raises many subclasses
        raise AuthenticationException(detail="Invalid token") from exc

    if payload.get("type") != token_type:
        raise AuthenticationException(detail="Invalid token type")
    return payload
