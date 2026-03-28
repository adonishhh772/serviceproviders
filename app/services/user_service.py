from uuid import UUID

from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserUpdate
from app.core.security import hash_password


class UserService:
    def __init__(self, user_repo: UserRepository) -> None:
        self.user_repo = user_repo

    async def get_user(self, user_id: UUID) -> User:
        return await self.user_repo.get(user_id)

    async def list_users(self) -> list[User]:
        users = await self.user_repo.list()
        return list(users)

    async def update_user(self, user: User, payload: UserUpdate) -> User:
        if payload.full_name is not None:
            user.full_name = payload.full_name
        if payload.phone is not None:
            user.phone = payload.phone
        if payload.password:
            user.hashed_password = hash_password(payload.password)
        if payload.notification_preferences is not None:
            user.notification_preferences = payload.notification_preferences
        await self.user_repo.session.commit()
        await self.user_repo.session.refresh(user)
        return user
