/** Barrel for the API layer. */
export { api, apiFetch, configureApiAuth, ApiError, NetworkError } from './client';
export type { RequestOptions } from './client';
export * as authApi from './auth';
export * as activitiesApi from './activities';
