from uuid import UUID

from app.models.user import User
from app.repositories.user_repository import UserRepository


class UserService:
    def __init__(self, user_repo: UserRepository) -> None:
        self.user_repo = user_repo

    async def get_user(self, user_id: UUID) -> User:
        return await self.user_repo.get(user_id)

    async def list_users(self) -> list[User]:
        users = await self.user_repo.list()
        return list(users)
