from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user, get_rbac_service, get_user_service, permission_guard
from app.models.user import User
from app.schemas.user import UserProfile, UserRead
from app.services.user_service import UserService
from app.services.rbac_service import RBACService

router = APIRouter(prefix="/users", tags=["users"])

authorize_admin = permission_guard(["rbac.manage"])


@router.get("/", response_model=list[UserRead], dependencies=[Depends(authorize_admin)])
async def list_users(user_service: UserService = Depends(get_user_service)) -> list[UserRead]:
    users = await user_service.list_users()
    return [UserRead.model_validate(user) for user in users]


@router.get("/me", response_model=UserProfile)
async def read_profile(
    current_user: User = Depends(get_current_user), rbac_service: RBACService = Depends(get_rbac_service)
) -> UserProfile:
    roles = await rbac_service.list_user_roles(current_user.id)
    return UserProfile.model_validate({
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
        "updated_at": current_user.updated_at,
        "roles": roles,
    })
