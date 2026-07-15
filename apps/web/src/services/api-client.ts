import type { ApiErrorResponse, AuthUser, LoginResponse } from '@crm/types';

const API_BASE = '/api';

let accessToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

export class ApiClientError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly field?: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

async function parseResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = (body as ApiErrorResponse | null)?.error;
    if (res.status === 401 && onUnauthorized) onUnauthorized();
    throw new ApiClientError(
      err?.code ?? 'REQUEST_FAILED',
      err?.message ?? `Request failed (${res.status})`,
      res.status,
      err?.field,
    );
  }
  return (body as { data: T }).data;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && retry && !path.startsWith('/auth/login')) {
    try {
      const refreshed = await refreshSession();
      setAccessToken(refreshed.accessToken);
      return request<T>(path, options, false);
    } catch {
      if (onUnauthorized) onUnauthorized();
    }
  }

  return parseResponse<T>(res);
}

export async function refreshSession(): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  });
  return parseResponse<LoginResponse>(res);
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export async function loginRequest(email: string, password: string) {
  return api.post<LoginResponse>('/auth/login', { email, password });
}

export async function logoutRequest() {
  return api.post<{ success: boolean }>('/auth/logout');
}

export async function meRequest() {
  return api.get<AuthUser>('/auth/me');
}

export interface Paginated<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function getList<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
): Promise<Paginated<T>> {
  const qs = new URLSearchParams();
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') qs.set(k, String(v));
    }
  }
  const query = qs.toString();
  const url = query ? `${path}?${query}` : path;

  const headers = new Headers();
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  let res = await fetch(`${API_BASE}${url}`, { credentials: 'include', headers });

  if (res.status === 401) {
    try {
      const refreshed = await refreshSession();
      setAccessToken(refreshed.accessToken);
      headers.set('Authorization', `Bearer ${refreshed.accessToken}`);
      res = await fetch(`${API_BASE}${url}`, { credentials: 'include', headers });
    } catch {
      if (onUnauthorized) onUnauthorized();
    }
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = (body as ApiErrorResponse | null)?.error;
    throw new ApiClientError(
      err?.code ?? 'REQUEST_FAILED',
      err?.message ?? `Request failed (${res.status})`,
      res.status,
      err?.field,
    );
  }

  return {
    items: (body as { data: T[] }).data,
    meta: (body as { meta: Paginated<T>['meta'] }).meta,
  };
}
