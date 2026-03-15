from fastapi import APIRouter

router = APIRouter()


@router.get("/healthz", tags=["ops"])
async def healthz() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/readyz", tags=["ops"])
async def readyz() -> dict[str, str]:
    return {"status": "ready"}


@router.get("/livez", tags=["ops"])
async def livez() -> dict[str, str]:
    return {"status": "alive"}
