export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export const mapPaginatedResponse = <T>(payload: PaginatedResponse<T>): PaginatedResult<T> => ({
  items: payload.items,
  total: payload.total,
  page: payload.page,
  pageSize: payload.page_size,
  totalPages: payload.total_pages,
});
