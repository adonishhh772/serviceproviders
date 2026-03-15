from fastapi import HTTPException, status


class AppException(HTTPException):
    def __init__(self, *, status_code: int, detail: str, error_code: str | None = None) -> None:
        super().__init__(status_code=status_code, detail={"message": detail, "error_code": error_code})
        self.error_code = error_code


class AuthenticationException(AppException):
    def __init__(self, detail: str = "Could not validate credentials") -> None:
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail, error_code="auth_error")


class AuthorizationException(AppException):
    def __init__(self, detail: str = "Permission denied") -> None:
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, detail=detail, error_code="permission_denied")


class NotFoundException(AppException):
    def __init__(self, detail: str = "Resource not found") -> None:
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail, error_code="not_found")


class ConflictException(AppException):
    def __init__(self, detail: str = "Resource conflict") -> None:
        super().__init__(status_code=status.HTTP_409_CONFLICT, detail=detail, error_code="conflict")
