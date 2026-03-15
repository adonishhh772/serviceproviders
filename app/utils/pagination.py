from math import ceil
from typing import Generic, Sequence, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class PaginatedResult(BaseModel, Generic[T]):
    items: Sequence[T]
    total: int
    page: int
    page_size: int
    total_pages: int


def paginate(items: Sequence[T], total: int, page: int, page_size: int) -> PaginatedResult[T]:
    total_pages = ceil(total / page_size) if page_size else 1
    return PaginatedResult(items=items, total=total, page=page, page_size=page_size, total_pages=total_pages)
