type Primitive = string | number | boolean;
type QueryValue = Primitive | Primitive[];

export const buildQueryString = (params: Record<string, QueryValue | null | undefined>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined) return;
    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item === null || item === undefined) return;
        search.append(key, String(item));
      });
      return;
    }
    search.append(key, String(value));
  });

  const query = search.toString();
  return query ? `?${query}` : '';
};
