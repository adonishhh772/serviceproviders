from fastapi import APIRouter, Depends, status

from app.core.dependencies import get_auth_service, get_current_user, get_rbac_service
from app.models.user import User
from app.schemas.auth import LoginRequest, RefreshRequest, RegisterRequest, TokenPayload
from app.schemas.user import UserProfile, UserRead
from app.services.auth_service import AuthService
from app.services.rbac_service import RBACService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
async def register_user(payload: RegisterRequest, auth_service: AuthService = Depends(get_auth_service)) -> UserRead:
    user = await auth_service.register_user(payload)
    return UserRead.model_validate(user)


@router.post("/login", response_model=TokenPayload)
async def login(payload: LoginRequest, auth_service: AuthService = Depends(get_auth_service)) -> TokenPayload:
    tokens = await auth_service.login(payload.email, payload.password)
    return TokenPayload(**tokens)


@router.post("/refresh", response_model=TokenPayload)
async def refresh(payload: RefreshRequest, auth_service: AuthService = Depends(get_auth_service)) -> TokenPayload:
    tokens = await auth_service.refresh(payload.refresh_token)
    return TokenPayload(**tokens)


@router.get("/me", response_model=UserProfile)
async def get_me(
    current_user: User = Depends(get_current_user), rbac_service: RBACService = Depends(get_rbac_service)
) -> UserProfile:
    roles = await rbac_service.list_user_roles(current_user.id)
    profile = UserProfile.model_validate({
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
        "updated_at": current_user.updated_at,
        "roles": roles,
    })
    return profile
