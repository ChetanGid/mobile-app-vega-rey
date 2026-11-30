/** Shapes shared by every REST response from the Node API. */
export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

/** Error body the API returns on a non-2xx response. */
export type ApiErrorBody = {
  message?: string;
  code?: string;
  details?: unknown;
};
