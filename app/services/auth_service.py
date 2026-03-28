from datetime import timedelta
from uuid import UUID

from app.core.config import get_settings
from app.core.exceptions import AuthenticationException, ConflictException
from app.core.security import create_token, decode_token, hash_password, verify_password
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.auth import RegisterRequest
from app.services.audit_log_service import AuditLogService
from app.services.rbac_service import RBACService
from app.utils.enums import RoleEnum

settings = get_settings()


class AuthService:
    def __init__(self, user_repo: UserRepository, rbac_service: RBACService, audit_service: AuditLogService) -> None:
        self.user_repo = user_repo
        self.rbac_service = rbac_service
        self.audit_service = audit_service

    async def register_user(self, payload: RegisterRequest) -> User:
        existing = await self.user_repo.get_by_email(payload.email)
        if existing:
            raise ConflictException(detail="Email already registered")

        if payload.account_role:
            target_role = payload.account_role
        elif payload.provider_type:
            target_role = RoleEnum.BUSINESS
        else:
            target_role = RoleEnum.USER
        target_role_name = target_role.value

        hashed = hash_password(payload.password)
        user = await self.user_repo.create(
            email=payload.email,
            hashed_password=hashed,
            full_name=payload.full_name,
            phone=payload.phone,
        )
        # Lazily ensure default RBAC data exists so registration works even if seed script wasn't run yet.
        await self.rbac_service.ensure_role(target_role_name)
        await self.rbac_service.assign_role_to_user(user, target_role_name)
        await self.user_repo.session.commit()
        await self.user_repo.session.refresh(user)
        await self.audit_service.log_action(
            actor_user_id=user.id,
            action="auth.register",
            entity_type="user",
            entity_id=str(user.id),
            metadata={"email": user.email, "role": target_role.value},
            commit=True,
        )
        return user

    async def authenticate_user(self, email: str, password: str) -> User:
        user = await self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            raise AuthenticationException(detail="Invalid credentials")
        return user

    async def login(self, email: str, password: str) -> dict[str, str]:
        user = await self.authenticate_user(email, password)
        tokens = self._generate_tokens(user.id)
        await self.audit_service.log_action(
            actor_user_id=user.id,
            action="auth.login",
            entity_type="user",
            entity_id=str(user.id),
            metadata={"email": user.email},
            commit=True,
        )
        return tokens

    async def refresh(self, refresh_token: str) -> dict[str, str]:
        payload = decode_token(refresh_token, token_type="refresh")
        user_id = UUID(payload["sub"])
        _ = await self.user_repo.get(user_id)
        access_expires = timedelta(minutes=settings.access_token_expire_minutes)
        access = create_token(str(user_id), expires_delta=access_expires, token_type="access")
        return {"access_token": access, "refresh_token": refresh_token, "token_type": "bearer"}

    def _generate_tokens(self, user_id: UUID) -> dict[str, str]:
        access_expires = timedelta(minutes=settings.access_token_expire_minutes)
        refresh_expires = timedelta(minutes=settings.refresh_token_expire_minutes)
        access_token = create_token(str(user_id), expires_delta=access_expires, token_type="access")
        refresh_token = create_token(str(user_id), expires_delta=refresh_expires, token_type="refresh")
        return {"access_token": access_token, "refresh_token": refresh_token, "token_type": "bearer"}

    async def get_current_user(self, token: str) -> User:
        payload = decode_token(token, token_type="access")
        user_id = UUID(payload["sub"])
        return await self.user_repo.get(user_id)

    async def request_password_reset(self, email: str) -> None:
        user = await self.user_repo.get_by_email(email)
        await self.audit_service.log_action(
            actor_user_id=user.id if user else None,
            action="auth.password_reset.request",
            entity_type="user" if user else "unknown_user",
            entity_id=str(user.id) if user else None,
            metadata={"email": email, "user_exists": bool(user)},
            commit=True,
        )
